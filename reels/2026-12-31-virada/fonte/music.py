import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
sr=48000;D=23.5;N=int(sr*D);rng=np.random.default_rng(7)
L=np.zeros((N,2));V=np.zeros((N,2));duck=np.ones(N)
f=lambda m:440*2**((m-69)/12)
flt=lambda s,c,k='low':sosfilt(butter(2,c,k,fs=sr,output='sos'),s)
def add(b,s,t,g=1,p=0):
    i=int(t*sr);s=s[:max(0,N-i)];b[i:i+len(s),0]+=s*g*np.sqrt((1-p)/2);b[i:i+len(s),1]+=s*g*np.sqrt((1+p)/2)
T=lambda d:np.arange(int(d*sr))/sr
def saw(fr,d,det=(0,)):
    t=T(d);return sum(2*((t*fr*2**(c/1200)+rng.random())%1)-1 for c in det)/len(det)
def kick(t,g=.9):
    x=T(.4);s=np.sin(2*np.pi*(48*x+ 110/28*(1-np.exp(-28*x))))*np.exp(-x*9);s[:200]+=rng.normal(0,.15,200);add(L,s,t,g)
    i=int(t*sr);n=int(.3*sr);e=min(N,i+n);duck[i:e]=np.minimum(duck[i:e],(.25+.75*np.linspace(0,1,n)**.8)[:e-i])
def hat(t,g=.12,o=.04):x=T(.2);add(L,flt(rng.normal(0,1,len(x)),8000,'high')*np.exp(-x/o),t,g,.25)
def clap(t,g=.35):
    x=T(.3);s=flt(rng.normal(0,1,len(x)),1200,'high')*np.exp(-x*20);add(L,s,t,g);add(V,s,t,g*.5)
def pluck(m,t,g=.16,p=0):x=T(.5);s=flt(saw(f(m),.5,(-6,6)),2600)*np.exp(-x*9);add(M,s,t,g,p);add(V,s,t,g*.6,-p)
def tick(t,m=88,g=.13):x=T(.5);s=(np.sin(2*np.pi*f(m)*x)+.4*np.sin(4*np.pi*f(m)*x))*np.exp(-x*14);add(L,s,t,g);add(V,s,t,g)
def noise(t0,t1,g,up=True):
    d=t1-t0;x=T(d);n=rng.normal(0,1,len(x));e=(x/d)**2.5 if up else np.exp(-x*5/d);a=flt(n,900);b=flt(n,1500,'high');k=x/d if up else 1-x/d;add(L,(a*(1-k)+b*k)*e,t0,g);add(V,b*e,t0,g*.4)
def boom(t,g=.9):
    x=T(2.2);add(L,np.sin(2*np.pi*(38*x+6*(1-np.exp(-9*x))))*np.exp(-x*2.2),t,g);noise(t,t+1.6,.22,False);add(V,flt(rng.normal(0,1,9600),5000)*np.exp(-np.arange(9600)/2400),t,.5)
M=np.zeros((N,2))
def chord(ms,a,b,cut,g):
    d=b-a+.15;x=T(d);e=np.minimum(1,x/.03)*np.minimum(1,(d-x)/.15)
    for i,m in enumerate(ms):
        s=flt(saw(f(m),d,(-11,-3,4,12)),cut)*e;add(M,s,a,g,(-.6,.6,-.25,.25)[i%4]);add(V,s,a,g*.35)
def bass(m,t,d=.24,g=.34):x=T(d);s=flt(saw(f(m),d),420)+.7*np.sin(2*np.pi*f(m)*x);add(M,s*np.minimum(1,x/.005)*np.minimum(1,(d-x)/.03),t,g)
# harmony: Am -> F -> C/G lift
Am=[57,60,64,69];F=[53,57,60,65];Cc=[55,60,64,67];G=[55,59,62,67];C2=[60,64,67,72]
S=[(0,2,Am,45,700,.10),(2,4.5,Am,45,900,.09),(4.5,7,F,41,1500,.10),(7,9,Cc,36,2300,.11),(9,10.5,G,43,800,.09),(10.5,12,F,41,2600,.10),
(12,13.5,F,41,4200,.13),(13.5,15,G,43,4200,.13),(15,16.5,Am,45,4600,.13),(16.5,18.5,F,41,1600,.11),(18.5,20,G,43,3800,.12),(20,23.1,C2,36,3400,.12)]
for a,b,ch,r,cut,g in S:
    chord(ch,a,b,cut,g)
    t=a
    while t<b-1e-6:
        k=round(t*4)
        if t>=2 and not 9<=t<10.5 and t<20.5:
            if (4.5<=t<9 or 12<=t<16.5 or 18.5<=t<20) : bass(r if k%2==0 else r+12,t)
            seq=ch+[ch[1]+12,ch[2]+12];pluck(seq[(k*3)%6]+12,t,.10 if t<4.5 else .15,(-.5,.5)[k%2])
        t+=.25
for i in range(41):
    t=i*.5
    if t<2:
        if i in(0,1):kick(t,.8)
    elif t<4.5: kick(t,.6) if i%2==0 else None
    elif t<9 or 12<=t<16.5 or 18.5<=t<20.5: kick(t); hat(t+.25,.16,.06); (clap(t) if i%2 else None)
    if 12<=t<16.5:hat(t+.125,.07);hat(t+.375,.07)
tick(.1,81);tick(3,84);tick(3.25,88)
for i in range(8):tick(4.75+i*.25,76+[0,3,5,8,12,15,17,20][i],.07)
for i in range(6):tick(7.25+i*.25,[84,88,91,96,91,96][i],.1)
noise(1.3,2,.16);noise(8.5,9,.14);noise(9.2,10.5,.42);noise(11.6,12,.2);noise(13.2,13.5,.1);noise(14.7,15,.1);noise(16.1,16.5,.18);noise(17.6,18.5,.28)
boom(0,.5);boom(2,.45);boom(9,.45);boom(10.5,1);boom(12,.6);boom(16.5,.5);boom(18.5,.7);boom(20,.7);tick(19.5,96,.2);tick(20.5,91,.14);tick(21,96,.12)
x=T(2.0);ir=rng.normal(0,1,(len(x),2))*np.exp(-x*3)[:,None];ir/=np.sqrt((ir**2).sum(0))
W=np.stack([fftconvolve(V[:,c],ir[:,c])[:N] for c in(0,1)],1);W=np.stack([flt(W[:,c],250,'high') for c in(0,1)],1)
o=L+M*duck[:,None]+W*.55
o=np.tanh(o*1.1);o*=np.minimum(1,(D-np.arange(N)/sr)/1.2)[:,None];o/=abs(o).max()*1.12
wavfile.write('m.wav',sr,(o*32767).astype(np.int16))
