# Trilha original: tons reais de telefone (DTMF) na discagem e batida elegante na vitrine. 80 bpm, 15 s.
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
sr=48000;D=15.0;N=int(sr*D);rng=np.random.default_rng(5);B=.75;DR=4.5;E=12.0
L=np.zeros((N,2));M=np.zeros((N,2));V=np.zeros((N,2));duck=np.ones(N)
f=lambda m:440*2**((m-69)/12);T=lambda d:np.arange(int(d*sr))/sr
flt=lambda s,c,k='low':sosfilt(butter(2,c,k,fs=sr,output='sos'),s)
def add(b,s,t,g=1,p=0):
    i=int(t*sr);s=s[:max(0,N-i)];b[i:i+len(s),0]+=s*g*np.sqrt((1-p)/2);b[i:i+len(s),1]+=s*g*np.sqrt((1+p)/2)
def dtmf(k,t,g=.13):
    lo,hi={1:(697,1209),2:(697,1336),3:(697,1477),4:(770,1209),5:(770,1336),6:(770,1477),7:(852,1209),8:(852,1336),9:(852,1477),0:(941,1336)}[k]
    x=T(.15);s=(np.sin(2*np.pi*lo*x)+np.sin(2*np.pi*hi*x))*np.minimum(1,x/.004)*np.minimum(1,(.15-x)/.05);add(L,s,t,g);add(V,s,t,g*.5)
    x=T(.05);add(L,flt(rng.normal(0,1,len(x)),3000)*np.exp(-x*120),t-.01,.35)
def kick(t,g=.85):
    x=T(.45);s=np.sin(2*np.pi*(46*x+3.6*(1-np.exp(-30*x))))*np.exp(-x*8);add(L,s,t,g);i=int(t*sr);n=int(.32*sr);e=min(N,i+n);duck[i:e]=np.minimum(duck[i:e],(.35+.65*np.linspace(0,1,n)**.8)[:e-i])
def hat(t,g=.1,o=.03,p=.2):x=T(.2);add(L,flt(rng.normal(0,1,len(x)),8500,'high')*np.exp(-x/o),t,g,p)
def clap(t,g=.26):
    x=T(.3);s=flt(flt(rng.normal(0,1,len(x)),1100,'high'),7000)*np.exp(-x*22);add(L,s,t,g);add(V,s,t,g*.7)
def ep(m,t,d,g,p=0): # piano elétrico
    x=T(d);fr=f(m);s=np.sin(2*np.pi*fr*x+1.6*np.exp(-x*5)*np.sin(2*np.pi*fr*x))+.18*np.sin(2*np.pi*fr*4*x)*np.exp(-x*9);s*=np.exp(-x*1.7)*np.minimum(1,x/.004)*np.minimum(1,(d-x)/.08);add(M,s,t,g,p);add(V,s,t,g*.6,-p)
def bell(m,t,g=.07,p=0):
    x=T(1.2);s=(np.sin(2*np.pi*f(m)*x)+.5*np.sin(2*np.pi*f(m)*2.76*x)*np.exp(-x*6))*np.exp(-x*5);add(L,s,t,g,p);add(V,s,t,g*1.3,-p)
def bass(m,t,d,g=.33):x=T(d);s=np.tanh(1.6*np.sin(2*np.pi*f(m)*x))*np.minimum(1,x/.008)*np.minimum(1,(d-x)/.05);add(M,s,t,g)
def rise(a,b,g):
    x=T(b-a);u=x/(b-a);n=rng.normal(0,1,len(x));s=(flt(n,900)*(1-u)+flt(n,2500,'high')*u)*u**2.4;add(L,s,a,g);add(V,s,a,g*.5)
for k,t in [(5,.375),(4,.75),(9,1.125),(2,1.5),(6,1.875),(6,2.25)]:dtmf(k,t)
for i,(k,t) in enumerate([(1,2.625),(3,2.8125),(7,3),(8,3.1875),(0,3.375)]):dtmf(k,t,.07);bell([76,79,83,86,88][i],t,.06,(-.4,.4)[i%2])
for i in range(10):hat(i*.375+.1875,.035)
for t in (0,1.5,3):kick(t,.35)
bell(88,3.75,.12);bell(95,3.8,.07);kick(3.75,.5);rise(3.8,DR,.5)
# Fmaj9 G6 Em7 Am9 Dm9 | Cmaj9
P=[([57,60,64,67],41),([59,62,64,67],43),([55,59,62,64],40),([55,60,64,71],45),([53,57,60,64],38)]
for j,(ch,r) in enumerate(P):
    a=DR+j*2*B
    for q,(o,g) in enumerate([(0,.1),(.5625,.06),(.9375,.075)]):
        for i,m in enumerate(ch):ep(m,a+o+i*.008,.95,g,(-.5,.5,-.2,.2)[i])
    bass(r,a,.5);bass(r,a+.5625,.16,.26);bass(r+12,a+.75,.2,.2);bass(r,a+1.125,.3,.28)
    ar=[ch[0]+24,ch[2]+12,ch[3]+12,ch[1]+24]
    for i in range(8):bell(ar[i%4]+(0 if i<4 else 0),a+i*.1875,.022,(-.6,.6)[i%2])
for i in range(10):
    t=DR+i*B;kick(t);hat(t+.375,.13,.05);[hat(t+q*.1875,.05+.02*(q==3),.02,(-.3,.4)[q%2]) for q in range(4)]
    if i%2:clap(t)
    if i%4==3:kick(t+.5625,.5)
    x=T(.22);n=flt(rng.normal(0,1,len(x)),2200,'high')*np.sin(np.pi*x/.22)**2;add(L,n,t-.1,.10,(-.5,.5)[i%2]) # passagem
rise(11.4,E,.3);kick(E,.95)
for i,m in enumerate([48,55,60,64,67,71,74]):ep(m,E+i*.03,2.95,.1,(-.5,.5)[i%2])
bass(36,E,2.2,.3);[bell(m,E+.55+i*.11,.06,(-.5,.5)[i%2]) for i,m in enumerate([83,86,88,91,95])];[bell(m,E+1.7+i*.09,.045) for i,m in enumerate([91,95,98])]
x=T(1.8);ir=rng.normal(0,1,(len(x),2))*np.exp(-x*3.4)[:,None];ir/=np.sqrt((ir**2).sum(0))
Wt=np.stack([flt(fftconvolve(V[:,c],ir[:,c])[:N],300,'high') for c in(0,1)],1)
o=L+M*duck[:,None]+Wt*.5;o=np.tanh(o*1.15);o*=np.minimum(1,(D-np.arange(N)/sr)/.5)[:,None];o/=abs(o).max()*1.12
wavfile.write('m.wav',sr,(o*32767).astype(np.int16))
