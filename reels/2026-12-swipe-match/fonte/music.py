import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
sr=48000;D=33.0;N=int(sr*D);rng=np.random.default_rng(7)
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

def piano(m,t,g=.2,p=0):
    x=T(2.2);s=sum(np.sin(2*np.pi*f(m)*k*x)*a*np.exp(-x*(1.6+k*1.1)) for k,a in((1,1),(2,.45),(3,.2),(4,.1)))*np.minimum(1,x/.006);add(M,s,t,g,p);add(V,s,t,g*.7,-p)

seq=[([57,60,64,69],45),([53,57,60,64],41),([60,64,67,72],36),([55,59,62,67],43)]
t=3.3;k=0
chord([57,60,64,69],0,3.3,500,.08)
while t<20.6:
    ch,r=seq[k%4];b=min(t+2.15,20.75);chord(ch,t,b,700,.07);x=T(b-t);add(M,np.sin(2*np.pi*f(r)*x)*np.minimum(1,x/.05)*np.minimum(1,(b-t-x)/.1),t,.2)
    for j in range(4):
        u=t+j*.5375
        if u<20.3:
            kick(u,.38);hat(u+.27,.07,.05)
    t=b;k+=1
chord([53,57,60,64],20.75,23.9,1100,.1);noise(22.4,23.9,.14)
t=23.9;k=2;boom(23.9,.5)
while t<32.4:
    ch,r=seq[k%4];b=min(t+2.05,33);chord(ch,t,b,2000,.1);x=T(b-t);add(M,np.sin(2*np.pi*f(r)*x)*np.minimum(1,x/.05)*np.minimum(1,(b-t-x)/.1),t,.24)
    for j in range(4):
        if t+j*.5125<32:kick(t+j*.5125,.42);hat(t+j*.5125+.256,.08,.05)
    for j in range(8):piano([ch[0]+12,ch[2]+12,ch[1]+12,ch[3]+12][j%4],t+j*.256,.12,(-.35,.35)[j%2])
    t=b;k+=1
for p in(6.62,10.3,14.9,19.72):boom(p,.35)
tick(27.98,96,.2);tick(28.06,91,.16);boom(28,.45)
x=T(2);ir=rng.normal(0,1,(len(x),2))*np.exp(-x*3)[:,None];ir/=np.sqrt((ir**2).sum(0))
W=np.stack([flt(fftconvolve(V[:,c],ir[:,c])[:N],250,'high') for c in(0,1)],1)
o=np.tanh((L+M*(.5+.5*duck)[:,None]+W*.6)*1.1);o*=np.minimum(1,(D-np.arange(N)/sr)/1)[:,None];o/=abs(o).max()*1.12
wavfile.write('m.wav',sr,(o*32767).astype(np.int16))
