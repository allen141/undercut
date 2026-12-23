import { type State, weather, duration } from "./market.ts";
import { paintPort, view, type PortFrame } from "./waterfront.ts";

// Draw only the narrow band of sky and water. The rest of the game stays
// in its existing layers, including the animated shoppers and HUD.
export function harbour(state: () => State) {
  const host = document.getElementById("sky") as HTMLButtonElement;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext?.("2d", { alpha: false });
  if (!ctx) {
    host.disabled = true;
    return null;
  }
  const portrait = matchMedia("(max-aspect-ratio:1/1)");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let art: HTMLImageElement | undefined,
    port = -1,
    stamp = "",
    time = 0,
    dt = 0,
    dirty = true,
    paused = false;
  let tap: PortFrame["tap"],
    order: PortFrame["order"],
    sale: number | undefined;
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);
  function size() {
    const scale = Math.min(
      window.devicePixelRatio || 1,
      2,
      1940 / Math.max(1, host.clientWidth),
    );
    canvas.width = Math.max(1, Math.round(host.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(host.clientHeight * scale));
    dirty = true;
  }
  size();
  if (typeof ResizeObserver !== "undefined")
    new ResizeObserver(size).observe(host);
  else window.addEventListener("resize", size);
  function change(s: State) {
    const town = s.town;
    stamp = town + "-" + s.day;
    time = dt = 0;
    tap = order = undefined;
    sale = undefined;
    dirty = true;

    if (port === town) return;
    port = town;
    art = undefined;
    canvas.hidden = true;
    const plate = new Image();
    plate.onload = () => {
      if (port !== town) return;
      art = plate;
      dirty = true;
      canvas.hidden = false;
    };
    plate.src = "/art/port" + town + ".webp";
  }
  function frame(
    delta: number,
    speed: number,
    enabled: boolean,
    menu: boolean,
  ) {
    const s = state();
    if (stamp !== s.town + "-" + s.day) change(s);
    const stop =
      !enabled || reduce.matches || !speed || menu || s.phase === "closed";
    if (stop !== paused) {
      paused = stop;
      host.disabled = stop;
      document.getElementById("air")?.classList.toggle("still", stop);
      dirty = true;
    }
    if (!art || !ctx) return;
    if (!stop) {
      // Accelerate gently so that the fastest shop clock doesn't turn the
      // walking figures, weather and machinery into a blur.
      time += delta * Math.sqrt(speed);
      dt += delta;
    }
    if (!dirty && (stop || dt < 1 / 30 - 1e-6)) return;
    dt = dt < 1 / 30 ? 0 : dt % (1 / 30);
    dirty = false;
    paintPort(
      ctx,
      art,
      {
        time,
        portrait: portrait.matches,
        town: s.town,
        weather: weather(s.day, s.town, s.local),
        daylight: s.elapsed / duration,
        tap,
        order,
        sale,
      },
      canvas.width,
      canvas.height,
    );
  }
  host.addEventListener("click", (e) => {
    if (paused) return;
    const rect = host.getBoundingClientRect();
    const v = view(canvas.width, canvas.height, portrait.matches, port);
    const fx = e.detail ? (e.clientX - rect.left) / rect.width : 0.66;
    const fy = e.detail ? (e.clientY - rect.top) / rect.height : 0.66;
    tap = {
      x: v.left + v.span * fx,
      y: (canvas.height * fy) / v.yScale - v.pad,
      at: time,
    };
    dirty = true;
  });
  return {
    frame,
    delivery(id: number, qty: number) {
      const icon = new Image();
      const parcel: PortFrame["order"] = { at: time, qty };
      icon.onload = () => (parcel.icon = icon);
      icon.src = "/art/ware" + id + ".webp";
      order = parcel;
    },
    sold() {
      sale = time;
    },
  };
}
