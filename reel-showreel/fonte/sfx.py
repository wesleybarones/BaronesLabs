import numpy as np,wave
sr=48000;N=32*sr;L=np.zeros(N);R=np.zeros(N)
rng=np.random.default_rng(7)
def add(t,sig,g=1.0,pan=0.0):
    i=int(t*sr);e=min(N,i+len(sig));s=sig[:e-i]*g
    L[i:e]+=s*(1-max(0,pan));R[i:e]+=s*(1+min(0,pan))
def env(n,a,d):
    tt=np.arange(n)/sr;return np.minimum(1,tt/max(a,1e-4))*np.exp(-tt/d)
def lp(x,a):  # one-pole lowpass, a in (0,1)
    y=np.zeros_like(x);acc=0
    for i in range(len(x)):acc+=a*(x[i]-acc);y[i]=acc
    return y
def noise(n):return rng.uniform(-1,1,n)
def whoosh(dur=.35,up=True):
    n=int(dur*sr);x=noise(n);tt=np.linspace(0,1,n)
    # sweep lowpass coefficient
    a=(0.02+0.25*(tt if up else 1-tt));y=np.zeros(n);acc=0
    for i in range(n):acc+=a[i]*(x[i]-acc);y[i]=acc
    y-=lp(y,0.01)
    sh=np.sin(np.pi*tt)**1.5;return y*sh*3
def tick(f=2400,d=.012):
    n=int(.05*sr);tt=np.arange(n)/sr;return np.sin(2*np.pi*f*tt)*np.exp(-tt/d)
def pop(f0=700,f1=1400,d=.06):
    n=int(.15*sr);tt=np.arange(n)/sr;f=f1+(f0-f1)*np.exp(-tt*40);return np.sin(2*np.pi*np.cumsum(f)/sr)*env(n,.002,d)
def ding(fs=(1318.5,1975.5),d=.5):
    n=int(1.2*sr);tt=np.arange(n)/sr;s=np.zeros(n)
    for k,f in enumerate(fs):
        o=int(k*.09*sr);seg=tt[:n-o];s[o:]+=(np.sin(2*np.pi*f*seg)+.3*np.sin(2*np.pi*2*f*seg))*np.exp(-seg/d)
    return s*env(n,.003,10)
def impact(d=1.2):
    n=int(d*sr);tt=np.arange(n)/sr;f=30+90*np.exp(-tt*9)
    sub=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-tt/.45)
    nz=noise(n);nz=nz-lp(nz,.05);nz*=np.exp(-tt/.25)
    return sub*1.0+nz*.35
def hit(d=.18):
    n=int(d*sr);tt=np.arange(n)/sr;f=60+140*np.exp(-tt*30)
    return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-tt/.07)+ (noise(n)-lp(noise(n),.2))*np.exp(-tt/.02)*.4
def shimmer(d=1.4):
    n=int(d*sr);tt=np.arange(n)/sr;s=np.zeros(n)
    for f in (880,1318.5,1760,2637):s+=np.sin(2*np.pi*f*tt+rng.uniform(0,6))
    return s/4*np.minimum(1,tt/.25)*np.exp(-tt/.5)
def riser(d):
    n=int(d*sr);tt=np.linspace(0,1,n);x=noise(n);a=0.01+0.35*tt**2;y=np.zeros(n);acc=0
    for i in range(n):acc+=a[i]*(x[i]-acc);y[i]=acc
    y-=lp(y,.005);f=200+1800*tt**2;tone=np.sin(2*np.pi*np.cumsum(f)/sr)*.15
    return (y*2+tone)*tt**1.6
def typek():
    n=int(.03*sr);tt=np.arange(n)/sr;x=noise(n);x=x-lp(x,.3);return x*np.exp(-tt/.006)
def toggle():
    return np.concatenate([tick(1800,.006),np.zeros(int(.03*sr)),tick(2600,.008)])

# loading bar (UI sounds only, nothing on cuts)
add(0.4,np.sin(2*np.pi*110*np.arange(int(1.2*sr))/sr)*env(int(1.2*sr),.3,.5),.12)
for k in range(1,10):
    t=.6+(k*10/99)*14.7;add(t,tick(3000),.12,pan=(k%2-.5)*.4)
n=int((15.3-11.0)*sr);tt=np.linspace(0,1,n);f=300+900*tt**2
add(11.0,np.sin(2*np.pi*np.cumsum(f)/sr)*tt**2*.5,.12)
add(15.3,ding((1568,2093),.35),.14)
# notification in dot-matrix scene
add(18.95,ding(),.18)
# sites scene chips
add(21.55,pop(),.25,.2);add(21.7,pop(800,1600),.25,-.2)
# diagram nodes + NO AR chips
for i in range(5):
    s0=22.2+i*.17;add(s0,pop(450+i*60,900+i*120),.25,pan=(i-2)*.2);add(s0+.4,tick(3200,.01),.12)
# serena toggles + booking
for i in (1,2,3):add(26.0+.8+i*.45+.06,toggle(),.22)
add(28.38,ding((1046.5,1568),.45),.22)
# final: typing, CTA, guarantee
F0=29.733
for k in range(30):add(F0+.45+k*(.55/30)+rng.uniform(0,.006),typek(),.10,pan=rng.uniform(-.2,.2))
add(F0+1.05,pop(600,1300,.08),.35);add(F0+1.25,ding((1568,2093),.35),.12)

m=np.stack([L,R],1);m/=np.abs(m).max();m*=10**(-3/20)
fo=int(.6*sr);m[-fo:]*=np.linspace(1,0,fo)[:,None]
w=wave.open('sfx.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((m*32767).astype(np.int16).tobytes());w.close()
