# Trilha original do filme: floresta, piano, cordas e sinos. Lá menor que amanhece em lá maior. Tempos vêm do roteiro de filme.html.
import numpy as np,os
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
R=[('semente',3.6),('arvore',3.2),('vazadas',2.4),('folhinhas',2.6),('ramos',2.4),('quatro',2.4),('cristais',3),('argola',2.6),('cravejadas',2.4),('trevos',2.8),('flor',2.8),('borboletas',3.2),('esmeralda',4.2),('fim',5)]
A={};t=0
for k,d in R:A[k]=t;t+=d
sr=48000;D=t;N=int(sr*D);rng=np.random.default_rng(5);L=np.zeros((N,2));V=np.zeros((N,2));M=np.zeros((N,2))
f=lambda m:440*2**((m-69)/12);T=lambda d:np.arange(int(d*sr))/sr;flt=lambda s,c,k='low':sosfilt(butter(2,c,k,fs=sr,output='sos'),s)
def add(o,s,t,g=1,p=0):
    i=int(max(0,t)*sr);s=s[:max(0,N-i)];o[i:i+len(s),0]+=s*g*np.sqrt((1-p)/2);o[i:i+len(s),1]+=s*g*np.sqrt((1+p)/2)
def piano(m,t,g=.12,p=0,d=3.2):
    x=T(d);q=f(m);s=sum(np.sin(2*np.pi*q*h*np.sqrt(1+.0004*h*h)*x+h)*np.exp(-x*(.95+.5*h+q/750))/h**1.4 for h in range(1,8));s=s*np.minimum(1,x/.004)*np.minimum(1,(d-x)/.2);add(L,s,t,g,p);add(V,s,t,g*.8,-p)
def sino(m,t,g=.04,p=0):
    x=T(2.4);s=(np.sin(2*np.pi*f(m)*x)+.3*np.sin(2*np.pi*f(m)*2.76*x)*np.exp(-x*5))*np.exp(-x*2.8)*np.minimum(1,x/.002);add(L,s,t,g*.7,p);add(V,s,t,g,-p)
def cordas(ch,t,d,g=.03,a=.8,c=1500,cr=0):
    x=T(d);e=np.minimum(1,x/a)*np.minimum(1,(d-x)/.7)*(1-cr+cr*(x/d)**1.6)
    for m in ch:
        for k,dt in enumerate((-.08,0,.08)):
            q=f(m+dt);s=sum(np.sin(2*np.pi*q*h*x+rng.uniform(0,6.28))/h*np.exp(-(q*h/c)**2) for h in range(1,1+int(min(22,c*2/q))))*e*(1+.09*np.sin(2*np.pi*5*x+k*2));p=(-.75,0,.75)[k];add(M,s,t,g,p);add(V,s,t,g*.8,-p)
def boom(t,g=1):
    x=T(2);s=np.sin(2*np.pi*(34*x+2.6*(1-np.exp(-14*x))))*np.exp(-x*2.4)*np.minimum(1,x/.004);add(L,s,t,.6*g);add(V,s*.3+flt(rng.normal(0,1,len(x)),300)*np.exp(-x*9),t,.4*g)
def vento(a,b,e,g,c=900):
    x=T(e-a);u=x+a;y=np.where(u<b,np.clip((u-a)/(b-a),0,1)**2.4,np.exp(-(u-b)*5))*np.minimum(1,(e-u)/.1);s=flt(flt(rng.normal(0,1,len(x)),250,'high'),c)*y;q=np.linspace(-.6,.6,len(x));i=int(a*sr);k=min(len(x),N-i);L[i:i+k,0]+=(s*g*np.sqrt((1-q)/2))[:k];L[i:i+k,1]+=(s*g*np.sqrt((1+q)/2))[:k];add(V,s,a,g*.4)
# floresta: ar, grilos, gotas e a chuva
x=np.arange(N)/sr
for c in(0,1):
    ar=flt(rng.normal(0,1,N),420)*(.5+.5*np.sin(x*.7+c))*.05;gr=np.sin(2*np.pi*(4350+c*130)*x)*(np.sin(2*np.pi*(17+c)*x)>.2)*np.clip(np.sin(2*np.pi*.55*x+c*2),0,1)*.0035*np.interp(x,[0,2,A['flor'],A['esmeralda']],[.6,1,.7,0])
    ch=(flt(rng.normal(0,1,N),1800,'high')*.05+flt(rng.normal(0,1,N),700)*.05)*np.interp(x,[A['cristais']-.5,A['cristais']+.3,A['cristais']+1.6,A['argola']+1.1],[0,1,.75,0]);L[:,c]+=ar+gr+ch
def pio(t,g=.02,p=.4): # pássaro ao amanhecer
    for i,(a,b) in enumerate(((2600,3300),(3300,2700),(3000,3700))):
        z=T(.11);q=np.linspace(a,b,len(z));add(L,np.sin(2*np.pi*np.cumsum(q)/sr)*np.sin(np.pi*z/.11)**2,t+i*.15,g*.5,p);add(V,np.sin(2*np.pi*np.cumsum(q)/sr)*np.sin(np.pi*z/.11)**2,t+i*.15,g,p)
for t0,p in((A['borboletas']+.3,.5),(A['borboletas']+2,-.5),(A['esmeralda']+.4,.3),(A['esmeralda']+2.6,-.4)):pio(t0,.03,p)
# harmonia por trecho
H=[('semente','arvore',(45,57,64,69),33),('arvore','vazadas',(45,57,60,64,69),33),('vazadas','folhinhas',(41,53,57,60,69),29),('folhinhas','ramos',(48,55,60,64,71),36),('ramos','quatro',(43,55,59,62,71),31),('quatro','cristais',(45,57,60,64,72),33),('cristais','argola',(50,57,62,65,69),38),('argola','cravejadas',(41,53,57,60,64),29),('cravejadas','trevos',(48,55,60,64,67),36),('trevos','flor',(43,55,59,62,67),31),('flor','borboletas',(50,57,62,66,69),38),('borboletas','esmeralda',(43,55,59,62,66,74),31),('esmeralda','fim',(45,57,61,64,69,76),33),('fim',None,(45,57,61,64,69,73,76),33)]
nt=len(H)
for i,(a,b,ch,bx) in enumerate(H):
    s=A[a];e=A[b] if b else D;l=.35+.65*(i/nt)
    cordas(ch,s-.25 if i else 0,e-s+.7,.020*l+.004,1.4 if i==0 else .5,900+900*l);z=T(e-s+.2);add(M,np.sin(2*np.pi*f(bx)*z)*np.minimum(1,z/.08)*np.minimum(1,(e-s+.2-z)/.3),s,.10*l+.02);piano(bx+12,s,.13*l+.04)
    if i==0:continue
    ar=[ch[1],ch[2],ch[3],ch[-1],ch[3]+0,ch[2]+12,ch[-1],ch[3]];st=.3 if i<4 else .2;n=int((e-s-.05)/st)
    if b:
        for j in range(n):piano(ar[j%8]+(12 if i%2 and j%4==3 else 0),s+j*st+rng.uniform(0,.008),(.05+.035*l)*(1.25 if j%4==0 else .85),(-.4,.1,.4,-.1)[j%4],2.4)
mel=[('arvore',.5,76),('arvore',1.6,72),('vazadas',.2,77),('vazadas',1.3,76),('folhinhas',.6,79),('folhinhas',1.7,83),('ramos',.3,83),('ramos',1.5,79),('quatro',.2,84),('quatro',1.4,81),('cristais',.5,81),('cristais',1.6,86),('argola',.7,84),('argola',1.6,81),('cravejadas',.2,79),('cravejadas',1.4,84),('trevos',.2,83),('trevos',1.6,86),('flor',.2,86),('flor',1.4,90),('borboletas',.3,86),('borboletas',1.4,83),('borboletas',2.2,90),('esmeralda',1.05,88),('esmeralda',2.1,93),('esmeralda',3.2,90)]
for k,o,m in mel:piano(m,A[k]+o,.10,.15,3.6);piano(m-12,A[k]+o,.05,-.15,3)
# sons presos ao que acontece na tela
boom(3.0,.5);sino(88,.5,.03);sino(93,1.4,.025,.4);sino(81,2.5,.03,-.3)
for i in range(12):sino((81,84,88,91,93,96)[i%6],A['folhinhas']+.55+((i*5)%12)*.09,.022,(-.5,.5)[i%2])
hs=lambda i,k=0:(np.sin(i*127.1+k*311.7)*43758.5453)%1
for i in range(30):sino((86,89,93,96,98,101)[i%6],A['cristais']+.45+hs(i)*.95,.013,hs(i,3)*1.6-.8)
for i in range(48):
    z=T(.18);add(L,np.sin(2*np.pi*(5200+hs(i)*2600)*z)*np.exp(-z*38),A['argola']+.8+i/48*.85,.011,hs(i,1)*1.6-.8)
for i in range(8):sino((78,81,86,90,93,98,102,105)[i],A['flor']+.5+i*.11,.022,i/4-1)
sino(93,A['cravejadas']+.6,.03,-.5);sino(96,A['cravejadas']+1.2,.03,.5)
for a,g in(('arvore',.6),('cristais',.5),('cravejadas',.4),('flor',.6),('borboletas',.5),('esmeralda',.45)):boom(A[a]+(1. if a=='esmeralda' else 0),g*(1.7 if a=='esmeralda' else 1))
for a in list(A)[2:-1]:vento(A[a]-.5,A[a]-.02,A[a]+.6,.13)
vento(A['esmeralda'],A['esmeralda']+1,A['esmeralda']+1.7,.25,1800);vento(A['fim']-1,A['fim'],A['fim']+.9,.22,1500)
q=A['fim'];boom(q,.5);boom(q+2.2,.9)
for i,m in enumerate((69,73,76,81,85)):piano(m,q+.1+i*.2,.09,(-.3,.3)[i%2],3.5)
for i,m in enumerate((57,64,69,73,76,81,88)):piano(m,q+2.2+i*.06,.1,(-.4,.4)[i%2],2.8)
sino(93,q+2.4,.05);sino(100,q+2.7,.03,.4)
x=T(3.2);ir=rng.normal(0,1,(len(x),2))*np.exp(-x*2)[:,None];ir/=np.sqrt((ir**2).sum(0));wet=np.stack([flt(flt(fftconvolve(V[:,c],ir[:,c])[:N],200,'high'),6000) for c in(0,1)],1)
o=L+M*1.35+wet*.75;o=np.tanh(o*1.1);u=np.arange(N)/sr;o*=(np.minimum(1,u/.4)*np.minimum(1,(D-u)/.9))[:,None];o/=abs(o).max()*1.12;wavfile.write(os.environ.get('OUT','.')+'/musica.wav',sr,(o*32767).astype(np.int16));print(D)
