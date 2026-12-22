import type { DailyResult, State } from './index.js';
import { GOODS, TOWNS, type GoodId, type Town } from './catalog.js';
import { seededRandom } from './random.js';
import type { WorldArticle } from './world-news.js';

const events = [
  {
    id: 'dry-fields', townId: 'meadow', relatedGood: 'grain',
    headline: 'Dry fields in Meadow',
    body: 'Meadow grain stock −50%, demand +50%.', action: 'Sell more grain than you buy here to end it early.',
    effects: [
      { type: 'townSupply', townId: 'meadow', goodId: 'grain', percent: -50 },
      { type: 'townDemand', townId: 'meadow', goodId: 'grain', percent: 50 },
    ],
  },
  {
    id: 'tea-fleet', townId: 'harbor', relatedGood: 'tea',
    headline: 'Tea fleet docks in Harbor',
    body: 'Harbor tea stock +50%, tea prices −20% everywhere.', action: 'Buy 2 more units than you sell in Harbor.',
    effects: [
      { type: 'townSupply', townId: 'harbor', goodId: 'tea', percent: 50 },
      { type: 'globalPrice', goodId: 'tea', percent: -20 },
    ],
  },
  {
    id: 'forge-fair', townId: 'forge', relatedGood: 'cloth',
    headline: 'Forge prepares for the fair',
    body: 'Forge cloth demand +40%.', action: 'Sell more cloth than you buy here to supply the fair.',
    effects: [{ type: 'townDemand', townId: 'forge', goodId: 'cloth', percent: 40 }],
  },
  {
    id: 'blocked-pass', townId: 'forge', relatedGood: 'iron',
    headline: 'Rockfall blocks the pass',
    body: 'Forge iron stock −50%, iron prices +25% everywhere.', action: 'Sell more iron than you buy here to help.',
    effects: [
      { type: 'townSupply', townId: 'forge', goodId: 'iron', percent: -50 },
      { type: 'globalPrice', goodId: 'iron', percent: 25 },
    ],
  },
] satisfies (Pick<WorldArticle, 'id' | 'townId' | 'relatedGood' | 'headline' | 'body' | 'effects'> & { action: string })[];

// Start events on even days, leaving the next day for recovery. Keep this draw independent of vendor and customer rolls.
export function marketEvent(seed: number, day: number): WorldArticle | undefined {
  if (day % 2 !== 0) return undefined;
  const draw = seededRandom(seed ^ Math.imul(day, 0x85ebca6b))();
  const { action, ...event } = events[Math.floor(draw * events.length)];
  return {
    ...event, body: event.body + ' ' + action, finalDayBody: event.body + ' Conditions ease at closing.',
    effects: event.effects.map(effect => ({ ...effect })),
    id: `${event.id}-${day}`, occurredOn: day, expiresOn: day + 1,
    category: 'world', source: 'The Wandering Gazette',
  };
}

export function marketMultiplier(event: WorldArticle | null | undefined, type: 'globalPrice' | 'townSupply' | 'townDemand',
  goodId: GoodId, townId?: string) {
  const effect = event?.effects.find(item => item.type === type && item.goodId === goodId
    && (item.type === 'globalPrice' || item.townId === townId));
  return effect && 'percent' in effect ? 1 + effect.percent / 100 : 1;
}

export function marketTown(town: Town, event?: WorldArticle, pressure: Pressure = {}): Town {
  const demand = { ...town.demand };
  for (const { id } of GOODS) {
    demand[id] *= marketMultiplier(event, 'townDemand', id, town.id) * (1 + (pressure[id] ?? 0) / 100);
  }
  return { ...town, demand };
}

type Pressure = Partial<Record<GoodId, number>>;
const MAX_PRESSURE = 30;
const DAILY_RETENTION = 0.6;
const POINTS_PER_UNIT = 6;
export type Market = {
  pressure: Record<string, Pressure>;
  dispatch?: WorldArticle;
  recovery?: string;
};

export function marketForDay(seed: number, day: number, history: readonly DailyResult[] = []): Market {
  // Saves with incomplete histories may have gaps in the day sequence.
  const indexed = history[day - 2];
  const previous = indexed?.day === day - 1 ? indexed : history.find(row => row.day === day - 1);
  return previous?.nextMarket ?? { pressure: {}, dispatch: marketEvent(seed, day) };
}

// Positive pressure means less local stock. Unvisited towns recover at the same rate.
export function nextMarket(state: State, townId: string, dispatch?: WorldArticle): Market {
  const current = marketForDay(state.seed, state.day, state.history);
  const net: Pressure = {};
  for (const entry of state.journal ?? []) {
    if (entry.day === state.day && entry.type === 'stockBought') {
      net[entry.goodId] = (net[entry.goodId] ?? 0) + entry.quantity;
    }
  }
  for (const sale of state.customerResults) {
    if (sale.price !== null) net[sale.goodId] = (net[sale.goodId] ?? 0) - 1;
  }

  const pressure: Market['pressure'] = {};
  for (const town of TOWNS) {
    for (const good of GOODS) {
      const prior = current.pressure[town.id]?.[good.id] ?? 0;
      const trade = town.id === townId ? net[good.id] ?? 0 : 0;
      const adjusted = Math.trunc(prior * DAILY_RETENTION) + trade * POINTS_PER_UNIT;
      const value = Math.max(-MAX_PRESSURE, Math.min(MAX_PRESSURE, adjusted));
      if (value) (pressure[town.id] ??= {})[good.id] = value;
    }
  }

  const tomorrow: Market = { pressure, dispatch: marketEvent(state.seed, state.day + 1) };
  if (dispatch?.relatedGood && dispatch.expiresOn > state.day) {
    const good = dispatch.relatedGood;
    const surplus = marketMultiplier(dispatch, 'townSupply', good, dispatch.townId) > 1;
    const flow = townId === dispatch.townId ? net[good] ?? 0 : 0;
    const resolved = surplus ? flow >= 2 : flow <= -1;
    if (resolved) {
      tomorrow.recovery = surplus ? 'Your purchases cleared the ' + good + ' surplus.'
        : 'Your deliveries met the need for ' + good + '.';
    } else {
      const name = GOODS.find(item => item.id === good)!.name;
      tomorrow.dispatch = { ...dispatch, headline: name + ' market · Final day',
        body: dispatch.finalDayBody ?? dispatch.body };
    }
  }
  return tomorrow;
}
