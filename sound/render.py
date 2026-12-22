"""Render the original score and effects. Run from the project root with NumPy, SciPy and FFmpeg."""
from pathlib import Path
import subprocess
import numpy as np
from scipy import signal

rng = np.random.default_rng(423)
rate = 32000
tau = 2 * np.pi
out = Path("public/audio")
out.mkdir(parents=True, exist_ok=True)

def timeline(seconds):
    return np.arange(round(seconds * rate)) / rate

def blank(seconds):
    return np.zeros((round(seconds * rate), 2))

def put(at, y, pan=0):
    start = round(at * rate) % len(track)
    stereo = y[:, None] * np.sqrt([1-pan,1+pan])
    size = min(len(y), len(track)-start)
    track[start:start+size] += stereo[:size]
    track[:len(y)-size] += stereo[size:]

def band(n, lo, hi):
    filtered = signal.sosfilt(signal.butter(2, [lo,hi], fs=rate, btype="band",output="sos"), rng.standard_normal(n))
    return filtered / np.std(filtered)

def write(name, rms, stereo=True):
    samples = track if stereo else track.mean(axis=1)
    samples = np.tanh(samples * rms / np.sqrt(np.mean(samples**2)))
    print(name, round(20*np.log10(np.max(np.abs(samples))),2), "dB peak",flush=True)
    subprocess.run(["ffmpeg","-loglevel","error","-y","-f","f32le","-ar",str(rate),"-ac","2" if stereo else "1","-i","-","-b:a","128k" if stereo else "80k",str(out/(name+".mp3"))],input=samples.astype("<f4").tobytes(),check=True)

def room(length, level):
    # A small timber room with early reflections and a diffuse tail.
    t = timeline(length)
    for i in range(2):
        ir = band(len(t),150,4800)*np.exp(-5*t/length)
        ir[:600] = 0
        ir /= np.linalg.norm(ir)
        wet = signal.fftconvolve(track[:,i],ir)
        track[:,i] += level * wet[:len(track)]
        track[:len(ir)-1,i] += level * wet[len(track):]

def note(at, key, voice, volume, pan, duration=1):
    f = 440 * 2**((key-69)/12)
    if voice == "bow":
        t = timeline(duration+.54)
        env = (1-np.exp(-t*5)) * np.clip((duration+.54-t)/.65,0,1)**2
        phase = tau*f*t+.048*np.sin(31*t)+.14*np.sin(5.3*t)
        y = sum(np.sin(i*phase+.02*i)*v for i,v in enumerate([0,1,.55,.22,.19,.12,.058,.04,.02]))
        y = (y+.021*band(len(t),600,3200))*env*(.91+.09*np.sin(7*t))
    else:
        glass = voice=="glass"
        t = timeline(4)
        env = (1-np.exp(-t*(160 if glass else 450))) * np.minimum(1,(4-t)*4)
        partials = [(1,1),(2.006,.22),(3.997,.1),(5.41,.05)] if glass else [(1,1),(2,.45),(3,.21),(4,.13),(5,.05),(6,.03)]
        y = np.zeros_like(t)
        for i,v in partials:
            phase = tau*i*f*t+.03*i*np.sin(21*t)
            y += v*np.sin(phase)*np.exp(-t*((1 if glass else 1.65)+i*.38))
        if not glass:
            y += .16*band(len(t),650,5000)*np.exp(-106*t)
        y *= env
    put(at,volume*y,pan)

# "The Ferryman's Key", 32 bars in 6/8. Each phrase rests over a different bass.
track = blank(80)
chords = {
 "d":(38,50,57,62,65,69), "B":(34,53,58,62,65,69),
 "F":(41,53,57,60,65,69), "C":(36,52,55,60,64,67),
 "g":(43,50,55,58,62,65), "a":(33,52,57,60,64,69),
 "A":(33,52,57,61,64,67), "E":(40,52,55,60,64,67)}
phrases = ["dBFCgdAd","FBgCaBgA","dCFEBgAd","BgFCgBad"]
# Eighth-note offsets and melody pitches, with space for resonances.
tune = [
 [(0,69),(3,74),(5,76)],[(0,77),(4,74)],[(0,72),(3,69)],[(2,67),(4,64)],
 [(0,65),(2,67),(3,70)],[(0,69),(3,65)],[(0,64),(3,61),(5,64)],[(0,62)],
 [(0,69),(2,72),(3,77)],[(1,74),(3,70)],[(0,67),(3,70),(5,74)],[(0,76),(4,72)],
 [(0,69),(3,64)],[(0,65),(3,62),(5,65)],[(0,67),(3,62)],[(0,64),(4,61)],
 [(0,62),(3,65)],[(0,67),(3,64)],[(0,69),(4,72)],[(0,67)],
 [(2,65),(3,70),(5,72)],[(0,74),(3,70)],[(0,69),(3,67),(4,64),(5,61)],[(0,62)],
 [(0,77),(3,74)],[(0,70),(2,67),(3,74)],[(0,72),(3,69)],[(0,67),(4,64)],
 [(0,65),(2,67),(3,70)],[(0,69),(3,65)],[(0,64),(3,60)],[(0,62)]]
for bar, name in enumerate("".join(phrases)):
    at = 2.5*bar
    chord = chords[name]
    note(at,chord[0],"bow",.23,-.12,2.19)
    if bar in range(8,24):
        note(at+.05,chord[2],"bow",.088,.3,2.08)
    arps = [(1,2,3,4,3,0),(1,0,2,4,3,2),(1,2,4,3,0,2),(1,0,3,2,0,0)]
    for i,k in enumerate(arps[bar%4]):
        if k and not (bar in [7,15,23,31] and i>2):
            note(at+2.5*i/6+rng.uniform(0,.02),chord[k],"lute",(.45 if not i else .24)*rng.uniform(.85,1.1),-.33)
    for i,pitch in tune[bar]:
        start = at+2.5*i/6+.019
        note(start,pitch,"lute",.51,.22)
        if i==0 or bar<8:
            note(start+.024,pitch+12,"glass",.108,.38)
        if bar>=16 and bar<24:
            note(start,pitch,"bow",.145,.12,.68)
room(2.8,.36)
write("key",.103)

# Canal water, gusts, distant ferry and gulls. Wrap wave tails across the loop.
track = blank(37)
t = timeline(37)
for j in range(2):
    for lo,hi,level in [(110,430,.34),(400,1250,.15),(1500,5800,.038)]:
        wind = .64+.18*np.sin(tau*t*5/37+j)+.12*np.cos(tau*t*11/37)
        track[:,j] += band(len(t),lo,hi)*wind*level
for i in range(84):
    at = rng.uniform(0,37)
    pan = rng.uniform(-.84,.84)
    t = timeline(rng.uniform(.6,2.7))
    wash = np.sin(np.pi*t/t[-1])**2
    put(at,(.19*band(len(t),250,810)+.048*band(len(t),1100,4300))*wash,pan)
    for _ in range(5):
        t = timeline(.09)
        phase = tau*rng.uniform(300,1250)*(t+2.3*t*t)
        put(at+rng.uniform(0,1),np.sin(phase)*np.exp(-55*t)*.145,pan)
def horn(at):
    t = timeline(3.2)
    wave = sum(np.sin(tau*f*t+.09*np.sin(15*t)) for f in [146.9,220.3,293.4])
    put(at,wave*np.sin(np.pi*t/3.2)**3*.13,-.25)
def gull(at,pan):
    for i in range(2):
        t = timeline(.54)
        f = 705+226*np.sin(t*7)+24*np.sin(32*t)+i*42
        phase=tau*np.cumsum(f)/rate
        put(at+.56*i,(np.sin(phase)+.26*np.sin(2*phase))*np.sin(np.pi*t/.54)**2*.102,pan)
horn(13)
gull(3.5,.48)
gull(26,-.62)
room(1.6,.23)
write("quay",.051)

# One mono effects bank, with two seconds per cue and room for tails.
track = blank(26)
def hit(at,f,decay,volume,ratios=(1,2.01,3.9)):
    t=timeline(min(1.5,8/decay))
    env=(1-np.exp(-1300*t))*np.exp(-decay*t)*np.minimum(1,(t[-1]-t)*35)
    y=sum(np.sin(tau*f*r*t)*np.exp(-i*decay*.3*t)/(1+i) for i,r in enumerate(ratios))
    put(at,env*y*volume)
def noise(at,duration,lo,hi,volume):
    t=timeline(duration)
    put(at,band(len(t),lo,hi)*np.sin(np.pi*t/duration)**2*volume)
def wood(at,level):
    hit(at,188,42,level,(1,1.56,2.72))
    noise(at,.054,520,4600,.21*level)
wood(.03,.44)
for i,f in enumerate([880,1320,1760]):
    hit(2.04+i*.086,f,7+i,.4,(1,1.997,2.72))
wood(4.04,.74)
wood(4.18,.45)
noise(4.08,.21,520,2900,.08)
for i,f in enumerate([659,880,1318]):
    hit(6.04+i*.12,f,4,.36,(1,2.01,2.71))
for i,f in enumerate([659,523,440]):
    hit(8.04+i*.16,f,4,.35)
wood(10.03,.36)
noise(10.03,.16,760,4200,.046)
for i in range(20):
    hit(12.03+rng.uniform(0,.44),rng.uniform(280,1340),rng.uniform(22,56),.13)
noise(12.025,.54,470,3700,.078)
gull(12.5,0)
# Industrial signatures for the five towns
for i in range(3):
    hit(14.04+i*.43,440,7,.37,(1,2.73,4.1))
    wood(14.04+i*.43,.44)
hit(16.04,587,3,.45,(1,1.99,3.04))
hit(16.4,880,4,.32)
for i in range(10):
    hit(18.08+rng.uniform(0,1),rng.uniform(540,1050),32,.25)
for i in range(4):
    wood(20.04+i*.32,.6)
    noise(20.12+i*.32,.2,400,1600,.053)
for i,f in enumerate([587,880,1174,1760]):
    hit(22.04+i*.18,f,4,.29)
noise(24.03,.18,750,5400,.07)
noise(24.14,.24,400,2600,.052)
wood(24.31,.24)
room(.48,.17)
write("events",.057,False)
