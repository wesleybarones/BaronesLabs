# Trilha original "Floresça": kalimba, madeira, mata à noite, chuva e amanhecer. 100 bpm, ré maior, 24 s.
import numpy as np,os
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
sr=48000;D=24.0;N=int(sr*D);rng=np.random.default_rng(11);B=.6
L=np.zeros((N,2));M=np.zeros((N,2));V=np.zeros((N,2));duck=np.ones(N)
f=lambda m:440*2**((m-69)/12);T=lambda d:np.arange(int(d*sr))/sr;b=lambda n:n*B
flt=lambda s,c,k='low':sosfilt(butter(2,c,k,fs=sr,output='sos'),s,axis=0)
def add(o,s,t,g=1,p=0):
    i=int(max(0,t)*sr);s=s[:max(0,N-i)];o[i:i+len(s),0]+=s*g*np.sqrt((1-p)/2);o[i:i+len(s),1]+=s*g*np.sqrt((1+p)/2)
def kal(m,t,g=.12,p=0): # kalimba
    t+=rng.normal(0,.004);x=T(1.5);q=f(m);s=np.sin(2*np.pi*q*x)*np.exp(-x*3.6)+.35*np.sin(2*np.pi*q*2.01*x)*np.exp(-x*8)+.22*np.sin(2*np.pi*q*5.4*x)*np.exp(-x*26);s*=np.minimum(1,x/.002);add(L,s,t,g*rng.uniform(.9,1.05),p);add(V,s,t,g*.7,-p)
def pad(ch,t,d,g=.05,c=1500):
    x=T(d);e=np.minimum(1,x/.35)*np.minimum(1,(d-x)/.4)
    for m in ch:
        for k,dt in enumerate((-.06,.06)):
            q=f(m+dt);s=sum(np.sin(2*np.pi*q*h*x+rng.uniform(0,6))/h**1.5 for h in range(1,7));s=flt(s,c)*e;add(M,s,t,g,(-.7,.7)[k]);add(V,s,t,g*.5,(.5,-.5)[k])
def bass(m,t,d,g=.3):x=T(d);s=np.tanh(1.5*np.sin(2*np.pi*f(m)*x)+.2*np.sin(4*np.pi*f(m)*x))*np.minimum(1,x/.01)*np.minimum(1,(d-x)/.06)*np.exp(-x*.8);add(M,s,t,g)
def kick(t,g=.75):
    x=T(.4);s=np.sin(2*np.pi*(47*x+2.8*(1-np.exp(-28*x))))*np.exp(-x*8.5);add(L,s,t,g);i=int(t*sr);n=int(.28*sr);e=min(N,i+n);duck[i:e]=np.minimum(duck[i:e],(.45+.55*np.linspace(0,1,n)**.8)[:e-i])
def wood(t,g=.16,p=.3,q=820):x=T(.12);s=np.sin(2*np.pi*q*x)*np.exp(-x*55)+.5*np.sin(2*np.pi*q*2.7*x)*np.exp(-x*90);add(L,s,t,g,p);add(V,s,t,g*.8,-p)
def shk(t,g=.05,p=-.3):x=T(.11);s=flt(rng.normal(0,1,len(x)),5200,'high')*np.sin(np.pi*np.minimum(1,x/.09))**2*np.exp(-x*14);add(L,s,t-.015,g*2.2,p)
def clap(t,g=.2):x=T(.25);s=flt(flt(rng.normal(0,1,len(x)),900,'high'),5200)*np.exp(-x*24);add(L,s,t,g);add(V,s,t,g*.8)
def bell(m,t,g=.05,p=0):x=T(2);s=(np.sin(2*np.pi*f(m)*x)+.45*np.sin(2*np.pi*f(m)*2.76*x)*np.exp(-x*6))*np.exp(-x*3.6);add(L,s,t,g,p);add(V,s,t,g*1.5,-p)
def air(t0,t1,g,lo=500,hi=4000,peak=.8):
    x=T(t1-t0);u=x/(t1-t0);n=rng.normal(0,1,len(x));s=flt(n,lo)*(1-u)*2+flt(flt(n,lo,'high'),hi)*u;s*=np.where(u<peak,(u/peak)**2.2,((1-u)/(1-peak))**1.2);add(L,s,t0,g,-.2);add(V,s,t0,g*.6,.3)
# mata: grilos e vento
x=np.arange(N)/sr;night=1-np.clip((x-15)/3,0,1)*.9;env=np.interp(x,[0,.4,2.4,4.8,24],[.8,1,1,.45,.4])
for q,r,p in((4300,17,-.6),(4750,13.3,.7)):s=np.sin(2*np.pi*q*x)*(np.clip(np.sin(2*np.pi*r*x),0,1)**2)*(np.sin(2*np.pi*.83*x+p)>-.2)*night*env;s=flt(s,3000,'high');add(L,s,0,.013,p)
add(M,flt(rng.normal(0,1,N),420)*(1+.5*np.sin(x*1.1))*env,0,.10)
# folhas abrindo, fechando e abrindo
air(0,.9,.10,peak=.15);air(1.95,3.1,.26,peak=.4)
kick(0,.7);bass(38,0,2.2,.26);pad([50,57,62,66],0,2.6,.045,900);[bell(m,.1+i*.2,.04,(-.5,.5)[i%2]) for i,m in enumerate([86,81,85,90,88,93])]
for i,m in enumerate([74,None,69,None,71,None,66,69]):
    if m:kal(m,b(i*.5),.10,(-.3,.3)[i%2])
kick(2.4,.6);pad([47,54,59,62,66],2.4,2.5,.05,1300);bass(35,2.4,2.2,.24)
for i,m in enumerate([71,74,78,81,78,81,83,86]):kal(m,b(4+i*.5),.12,(-.4,.4)[i%2])
air(3.7,4.8,.10,700,6000,.95);[bell(m,2.75+i*.09,.025) for i,m in enumerate([78,83,86,90,95])]
# corpo: D  G  Bm  A | D/F# G(chuva)  Em  A | Bm G -> flor/voo
P={8:([62,66,69,73],38),10:([59,62,67,69],43),12:([62,66,69,71],47),14:([61,64,69,71],45),16:([62,66,69,73],42),18:([59,62,67,71],43),20:([62,66,69,71],47),22:([61,64,69,71],45),24:([59,64,67,71],40),26:([62,66,69,74],38),28:([59,62,67,71],43)}
pat=[0,2,1,3]
for n,(ch,r) in P.items():
    rainy=n in(20,22);t=b(n);pad([m-0 for m in ch],t,1.35,.05 if n<26 else .068,1700 if n<26 else 3200)
    bass(r,t,.5);bass(r,t+.45,.13,.22);bass(r+7 if r<42 else r,t+.75,.35,.26)
    for i in range(8):
        if rainy and i%2==0 and i:continue
        kal(ch[pat[i%4]]+12+(12 if i==7 else 0),t+i*B/4,(.125,.075,.095,.075)[i%4],(-.5,.5)[i%2])
    kick(t);kick(t+.9,.42)
    if n>=10:clap(t+B,.17 if n<26 else .24)
    for i in range(8):shk(t+i*.15,.05+.035*(i%4==2),(-.4,.3)[i%2])
    if n>=12:[wood(t+o,.12,p,q) for o,p,q in((.3,.5,820),(.75,-.4,660),(1.05,.4,980))]
    [bell(m,t+.42+i*.13,.02,(-.6,.6)[i%2]) for i,m in enumerate([ch[1]+24,ch[3]+24])]
    air(t-.12,t+.42,.05,900,7000,.3)
# chuva
i0,i1=int(11.9*sr),int(14.6*sr);n=i1-i0;R=np.stack([flt(flt(rng.normal(0,1,n),1500,'high'),7500) for _ in(0,1)],1);u=np.linspace(0,1,n);R*=(np.minimum(1,u/.12)*np.minimum(1,(1-u)/.25))[:,None];L[i0:i1]+=R*.032
for _ in range(38):kal(rng.choice([86,88,90,93,95,98]),rng.uniform(12,14.4),.022,rng.uniform(-.8,.8))
[bell(m,14.4+i*.12,.045,(-.5,.5)[i%2]) for i,m in enumerate([83,86,88,91,95])]
air(14.9,15.6,.16,600,8000,.96);kick(15.6,.9);[bell(m,15.62+i*.05,.04,(-.6,.6)[i%2]) for i,m in enumerate([86,90,93,98,102])]
for i in range(9):x0=T(.07);add(L,flt(rng.normal(0,1,len(x0)),1100)*np.sin(np.pi*x0/.07)**2,16.85+i*.085,.22*(1-i/14),np.sin(i)) # asas
# brinco verde: respiro e subida
t=18.;kick(t,.9);bass(35,t,1.1,.3);bass(33,19.2,1.1,.3);pad([59,62,66,69,73],t,1.3,.075,2600);pad([57,61,64,69,71],19.2,1.3,.08,3600)
for i,m in enumerate([74,78,81,85,86,85,81,78,73,76,81,83,85,88,90,93]):kal(m,t+i*.15,.085+.003*i,(-.5,.5)[i%2])
for q in(0,2,3):kick(b(30+q),.5)
for i in range(8):shk(19.2+i*.15,.05+i*.008)
air(19.2,20.4,.24,500,8000,.97)
# final
t=20.4;kick(t,.95);bass(38,t,3.2,.3);pad([50,57,62,66,69,76],t,3.5,.07,2800)
for i,m in enumerate([62,69,74,78,81,86,90]):kal(m,t+i*.075,.13,(-.5,.5)[i%2])
for i,m in enumerate([81,78,74,76,78]):kal(m,t+1.2+i*.3,.1,(-.3,.3)[i%2])
[bell(m,t+1+i*.1,.045,(-.6,.6)[i%2]) for i,m in enumerate([86,90,93,98])];kal(74,t+2.7,.12);kal(86,t+2.7,.08)
for t in(20.9,21.25,21.9,22.05,22.6): # passarinhos do amanhecer
    x0=T(.13);add(V,np.sin(2*np.pi*(3100*x0+900*np.sin(22*x0)/22*3))*np.sin(np.pi*x0/.13)**2,t,.05,.6);add(L,np.sin(2*np.pi*(3100*x0+900*np.sin(22*x0)/22*3))*np.sin(np.pi*x0/.13)**2,t,.012,.6)
x0=T(2.2);ir=rng.normal(0,1,(len(x0),2))*np.exp(-x0*2.8)[:,None];ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([flt(flt(fftconvolve(V[:,c],ir[:,c])[:N],280,'high'),7000) for c in(0,1)],1)
o=L+M*duck[:,None]+wet*.55;o=np.tanh(o*1.1);o*=np.minimum(1,(D-np.arange(N)/sr)/.6)[:,None];o/=abs(o).max()*1.12
wavfile.write(os.environ.get('OUT','.')+'/m.wav',sr,(o*32767).astype(np.int16))
