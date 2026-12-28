import numpy as np,wave
from scipy.signal import butter,sosfilt
R=48000;D=11.6;n=int(R*D);o=np.zeros((n,2));rg=np.random.default_rng(3)
def add(t,s,v=1,p=0):
    i=int(t*R);s=s[:max(0,n-i)];o[i:i+len(s),0]+=s*v*np.cos((p+1)*np.pi/4)*1.41;o[i:i+len(s),1]+=s*v*np.sin((p+1)*np.pi/4)*1.41
T=lambda d:np.arange(int(R*d))/R
f=lambda m:440*2**((m-69)/12)
def filt(x,k,c):return sosfilt(butter(2,c,k,fs=R,output='sos'),x)
def pluck(m,d=1.6):t=T(d);return sum(np.sin(2*np.pi*f(m)*k*t)*np.exp(-t*(3+k*2.2))/k**1.3 for k in(1,2,3,4))*np.minimum(1,t*400)
def tick():t=T(.05);return filt(rg.normal(size=len(t)),'bandpass',[2500,7000])*np.exp(-t*110)+.5*np.sin(2*np.pi*1900*t)*np.exp(-t*130)
def desliza(d):t=T(d);e=np.sin(np.pi*np.minimum(1,t/d))**1.5;return filt(rg.normal(size=len(t)),'bandpass',[700,3200])*e
def kick():t=T(.32);return np.sin(2*np.pi*(48*t+ 95*(1-np.exp(-t*38))/38))*np.exp(-t*9)
def hat(d=.05):t=T(d);return filt(rg.normal(size=len(t)),'highpass',7500)*np.exp(-t*(3/d))
def clap():t=T(.2);return filt(rg.normal(size=len(t)),'bandpass',[1100,4200])*(np.exp(-t*26)+.6*np.exp(-np.abs(t-.012)*300))
def baixo(m,d=.34):t=T(d);x=np.sign(np.sin(2*np.pi*f(m)*t))*.4+np.sin(2*np.pi*f(m)*t);return filt(x,'lowpass',420)*np.minimum(1,t*200)*np.minimum(1,(d-t)*60)
# linhas: (início, encaixe)
L=[(0.05,.9),(1.35,2.3),(2.85,3.7),(3.3,6.0)]
for (a,b),m,p in zip(L,(57,60,64,69),(-.5,.5,0,0)):
    add(a,desliza(b-a),.045,p);add(b,tick(),.5,p*.6);add(b,pluck(m+12),.22,p);add(b,pluck(m),.2,-p)
t=T(6.2);pad=sum(np.sin(2*np.pi*f(m)*t*(1+q))*.25 for m in(45,52,57,60,64) for q in(-.0012,.0012));add(0,filt(pad,'lowpass',900)*np.minimum(1,t/1.2)*np.minimum(1,(6.2-t)*14)*(1+t/8),.075)
t=T(1.0);add(5.15,filt(rg.normal(size=len(t)),'bandpass',[900,6000])*(t/1.0)**3,.16)
P=6.2;ac=[(45,(57,60,64,69)),(41,(57,60,65,69)),(48,(55,60,64,67)),(43,(55,59,62,67))]
for i in range(17):
    s=P+i*.2;b,c=ac[(i//4)%4];add(s,tick(),.16)
    if i%2==0:add(s,kick(),.62)
    else:add(s,hat(.07),.16,.3);add(s,baixo(b),.26)
    if i%4==2:add(s,clap(),.24)
    add(s,hat(),.07,-.4);add(s,pluck(c[(i*3)%4]+12,.5),.2,(-1)**i*.45)
    if i%4==0:
        for m in c:add(s,pluck(m,.8),.09)
add(P,pluck(33,1.2),.25);s=P+3.4;add(s,kick(),.6)
for k,m in enumerate((45,57,60,64,69,76)):add(s+k*.05,pluck(m,2.),.17,(k-2.5)/5)
x=o.copy()
for k,(d,v) in enumerate(((.061,.22),(.113,.17),(.187,.13),(.291,.09),(.42,.06))): # sala
    q=int(d*R);x[q:]+=filt(o[:-q,::-1 if k%2 else 1].T,'lowpass',4500).T*v
t=np.arange(n)/R;x*=np.minimum(1,(D-t)/.35)[:,None];x=np.tanh(x*1.5);x*=.8/abs(x).max()
w=wave.open('trilha.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((x*32767).astype('<i2').tobytes())
