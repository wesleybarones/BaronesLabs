import numpy as np, wave
SR=48000; DUR=30.2; N=int(SR*DUR)
L=np.zeros(N); R=np.zeros(N); rng=np.random.default_rng(7)
def place(sig, t, vol=1.0, pan=0.0):
    i=int(t*SR); s=sig[:max(0,min(len(sig),N-i))]*vol
    if isinstance(pan,np.ndarray): p=pan[:len(s)]
    else: p=pan
    L[i:i+len(s)]+=s*np.sqrt((1-p)/2); R[i:i+len(s)]+=s*np.sqrt((1+p)/2)
def env(n, a, d):  # attack/decay seconds
    t=np.arange(n)/SR; e=np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/d); return e
def lp(x, k):  # one-pole lowpass, k in 0..1 (smaller=darker)
    y=np.zeros_like(x); acc=0.0
    for i in range(len(x)): acc+=k*(x[i]-acc); y[i]=acc
    return y
def bp_noise(dur, f0, f1, q=0.15):
    n=int(dur*SR); x=rng.standard_normal(n)
    # sweep via time-varying resonant-ish filter: lowpass minus heavier lowpass
    fs=np.linspace(f0,f1,n); k1=np.clip(fs/SR*6.28,0.001,0.99); k2=k1*q
    y=np.zeros(n); a=b=0.0
    for i in range(n): a+=k1[i]*(x[i]-a); b+=k2[i]*(a-b); y[i]=a-b
    return y/ (np.abs(y).max()+1e-9)
def tone(dur, f, a=0.002, d=0.15, harm=((1,1),), glide=0.0):
    n=int(dur*SR); t=np.arange(n)/SR; fr=f*(1+glide*t/dur); ph=2*np.pi*np.cumsum(fr)/SR
    s=sum(g*np.sin(ph*h) for h,g in harm); return s*env(n,a,d)
def whoosh(t, dur, f0, f1, vol, pan0, pan1):
    s=bp_noise(dur,f0,f1); n=len(s); e=np.sin(np.linspace(0,np.pi,n))**1.6; place(s*e,t,vol,np.linspace(pan0,pan1,n))
def thud(t, f=55, vol=0.9, dur=0.5):
    n=int(dur*SR); tt=np.arange(n)/SR; ph=2*np.pi*np.cumsum(f*(1+2.5*np.exp(-tt*30)))/SR
    s=np.sin(ph)*np.exp(-tt*7)+0.35*rng.standard_normal(n)*np.exp(-tt*60); place(np.tanh(s*1.6),t,vol)
def click(t, vol=0.25, bright=0.6, pan=0.0):
    n=int(0.03*SR); s=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*220); s=s-lp(s,1-bright); place(s,t,vol,pan)
def chime(t, f, vol=0.3, d=0.5, pan=0.0):
    place(tone(d*3,f,0.002,d,((1,1),(2,0.35),(3.01,0.15))),t,vol,pan)
def bloop(t, f0, f1, vol=0.35, dur=0.18):
    n=int(dur*SR); tt=np.arange(n)/SR; fr=np.geomspace(f0,f1,n); s=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.sin(np.pi*tt/dur)**0.7; place(s,t,vol)

# 0.0 BOM: bag pops in, bright two-note chime on "bom"
bloop(0.27,300,700,0.25); chime(0.73,1046.5,0.28); chime(0.80,1568,0.18)
# 1.5 CELULAR: quick swipe L->R + phone lands
whoosh(1.32,0.32,600,2600,0.30,-0.7,0.6); click(1.62,0.22,0.3)
# 3.0 AMADOR: low riser, stamp thud, crack crunch
whoosh(3.05,0.55,200,900,0.18,0,0); thud(3.63,48,1.0)
for k in range(9): click(3.66+k*0.018+rng.random()*0.01,0.30*(1-k/10),0.9,rng.uniform(-0.6,0.6))
whoosh(3.70,0.45,3000,900,0.16,-0.3,0.3)
# 5.1 GOOGLE: short airy up-whoosh, keyboard typing, lens swish
whoosh(4.95,0.25,1500,5000,0.22,0,0)
for k in range(17): click(5.30+k*0.039+rng.random()*0.012,0.17+rng.random()*0.06,0.75,0.15)
whoosh(5.40,0.30,2500,1200,0.12,0.6,0.3)
# 6.85 EMPRESA: two card ticks, dashed slot, "?" error boop
click(6.95,0.25,0.5,-0.2); click(7.07,0.25,0.5,0.2); click(7.20,0.18,0.4)
place(tone(0.35,392,0.005,0.08,((1,1),(3,0.2))),7.50,0.22); place(tone(0.35,311,0.005,0.1,((1,1),(3,0.2))),7.62,0.22)
# 8.55 CONCORRENTE: swipe to the right, pin drop bloop, card pop
whoosh(8.38,0.34,500,2000,0.26,-0.5,0.8); bloop(9.02,900,260,0.35,0.16); bloop(8.88,400,900,0.18,0.12)
# 10.15 FECHA: rising tension, slam, bag flies off, "com ele" hit
whoosh(9.75,0.75,150,1200,0.22,0,0); thud(10.56,42,1.0,0.7)
place(np.tanh(rng.standard_normal(int(0.25*SR))*np.exp(-np.arange(int(0.25*SR))/SR*18)*0.6),10.56,0.25)
whoosh(11.10,0.55,900,2400,0.20,-0.9,0.9); thud(11.05,90,0.35,0.25)
# 12.6 SITE: reverse-cymbal riser into bright shimmer impact
n=int(0.8*SR); r=bp_noise(0.8,1200,8000,0.4)*np.linspace(0,1,n)**2.5; place(r,11.8,0.32)
thud(12.6,60,0.7,0.6); [chime(12.6+i*0.035,f,0.15,0.8,p) for i,(f,p) in enumerate([(1318.5,-0.5),(1975.5,0.5),(2637,0)])]
for i in range(3): bloop(12.72+i*0.07,500+i*150,1100+i*200,0.14,0.1)
# 15.05 TOQUE: low swipe, tap, message pop
whoosh(14.88,0.3,300,1400,0.24,0.6,-0.6); click(15.60,0.4,0.2); bloop(15.62,180,120,0.25,0.08)
chime(15.88,1760,0.18,0.12); chime(15.95,2349,0.14,0.12)
# 16.6 GOOGLE map: big pin drop + ripple
whoosh(16.45,0.25,2000,4500,0.18,0,0); bloop(16.95,1200,300,0.38,0.2); bloop(17.12,600,500,0.1,0.25)
# 18.25 ENCONTRA: swipe + sparkle arpeggio
whoosh(18.08,0.3,700,3000,0.22,-0.6,0.7)
for i,f in enumerate([1318.5,1568,1975.5,2637]): chime(18.62+i*0.05,f,0.10,0.25,-0.4+i*0.27)
# 19.75 CONFIA: five ascending star notes, then warm chord
for i,f in enumerate([523.25,659.25,783.99,1046.5,1318.5]): chime(19.75+(8+i*3.5)/30,f,0.20,0.3,-0.6+i*0.3)
for f in (261.6,329.6,392.0): place(tone(1.2,f,0.08,0.5,((1,1),(2,0.2))),20.55,0.07)
# 21.3 CHAMA: phone vibration buzz + three different notification sounds
n=int(0.9*SR); tt=np.arange(n)/SR; buzz=np.sin(2*np.pi*165*tt)*(0.5+0.5*np.sign(np.sin(2*np.pi*5*tt)))*np.sin(np.pi*tt/0.9); place(buzz,21.35,0.22)
chime(21.63,1174.7,0.2,0.15,-0.4); chime(21.70,1568,0.16,0.15,-0.4)
chime(21.90,987.8,0.2,0.15,0.4); chime(21.97,1318.5,0.16,0.15,0.4)
chime(22.17,1318.5,0.2,0.15,0); chime(22.24,1760,0.16,0.15,0)
# 23.05 SITE x5: descending stack ticks + comment typing + post click
for i in range(5): bloop(23.10+i*0.06,900-i*110,700-i*90,0.13,0.05)
for k in range(4): click(23.82+k*0.1,0.2,0.75,0.2)
click(24.4,0.3,0.4); bloop(24.42,500,1000,0.15,0.08)
# 24.9 O SEU: swipe, then soft page-flip each time the site changes
whoosh(24.72,0.32,400,1800,0.24,0.7,-0.5)
for k,t in enumerate([25.10,25.57,26.03,26.50,26.97]): whoosh(t,0.12,2500+k*300,4500,0.09,-0.3,0.3)
# 27.35 7: slot machine roll slowing down, lock ding, logo shimmer
ts=[]; t=27.92
for k in range(9): ts.append(t); t+=0.03+k*0.01
for i,t in enumerate(ts): click(t,0.22,0.55,0.0)
lock=ts[-1]+0.06; thud(lock,70,0.5,0.35); chime(lock,880,0.28,0.6); chime(lock+0.06,1318.5,0.2,0.6)
n=int(1.0*SR); sh=bp_noise(1.0,4000,9000,0.5)*np.sin(np.linspace(0,np.pi,n))**2; place(sh,29.0,0.10)
chime(29.05,2093,0.08,0.5)

m=np.stack([L,R],1); m/=max(1e-9,np.abs(m).max()/0.89)
with wave.open('/home/user/BaronesLabs/motion/remotion/public/vox/sfx.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m*32767).astype('<i2').tobytes())
print('ok', ts[-1])
