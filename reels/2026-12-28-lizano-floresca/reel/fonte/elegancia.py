# Trilha original "Elegância": piano grave, cordas em pulso e impactos. 120 bpm, ré menor que termina em ré maior, 23 s.
import numpy as np,os
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
sr=48000;D=23.0;N=int(sr*D);rng=np.random.default_rng(21)
L=np.zeros((N,2));M=np.zeros((N,2));V=np.zeros((N,2));duck=np.ones(N)
f=lambda m:440*2**((m-69)/12);T=lambda d:np.arange(int(d*sr))/sr
flt=lambda s,c,k='low':sosfilt(butter(2,c,k,fs=sr,output='sos'),s)
def add(o,s,t,g=1,p=0):
    i=int(max(0,t)*sr);s=s[:max(0,N-i)];o[i:i+len(s),0]+=s*g*np.sqrt((1-p)/2);o[i:i+len(s),1]+=s*g*np.sqrt((1+p)/2)
def piano(m,t,g=.12,p=0,d=2.6):
    x=T(d);q=f(m);s=0
    for h in range(1,9):s=s+np.sin(2*np.pi*q*h*np.sqrt(1+.0004*h*h)*x+h)*np.exp(-x*(1.1+.55*h+q/700))/h**1.25
    s=s*np.minimum(1,x/.003)*np.minimum(1,(d-x)/.2);s[:int(.02*sr)]+=flt(rng.normal(0,.12,int(.02*sr)),2200);add(L,s,t,g,p);add(V,s,t,g*.7,-p)
def saw(q,x,c):return sum(np.sin(2*np.pi*q*h*x+rng.uniform(0,6.28))/h*np.exp(-(q*h/c)**2) for h in range(1,1+int(min(26,c*2/q))))
def stac(m,t,g=.05,p=0): # cordas curtas
    x=T(.24)
    for dt in(-.07,.06):s=saw(f(m+dt),x,2600)*np.minimum(1,x/.012)*np.exp(-x*13);add(M,s,t+rng.uniform(0,.006),g,p+dt*4);add(V,s,t,g*.9,-p)
def cordas(ch,t,d,g=.03,a=.4,c=1900,cres=0):
    x=T(d);e=np.minimum(1,x/a)*np.minimum(1,(d-x)/.35)*(1-cres+cres*(x/d)**1.6)
    for m in ch:
        for k,dt in enumerate((-.08,.0,.08)):vib=1;s=saw(f(m+dt),x,c)*e*(1+.08*np.sin(2*np.pi*5.2*x+k*2));p=(-.75,0,.75)[k];add(M,s,t,g,p);add(V,s,t,g*.8,-p)
def boom(t,g=1.):
    x=T(1.5);s=np.sin(2*np.pi*(36*x+3.4*(1-np.exp(-16*x))))*np.exp(-x*3.4);n=flt(rng.normal(0,1,len(x)),500)*np.exp(-x*14)*1.1;add(L,s+n,t,.8*g);add(V,s*.25+n,t,.5*g);i=int(t*sr);k=int(.4*sr);e=min(N,i+k);duck[i:e]=np.minimum(duck[i:e],(.4+.6*np.linspace(0,1,k)**.7)[:e-i])
def kick(t,g=.55):x=T(.35);add(L,np.sin(2*np.pi*(46*x+2.6*(1-np.exp(-30*x))))*np.exp(-x*10),t,g)
def tick(t,g=.05,p=.3):x=T(.06);s=flt(rng.normal(0,1,len(x)),7000,'high')*np.exp(-x*90);add(L,s,t,g,p)
def cris(t,g=.05,b=86): # cristal na chegada de cada brinco
    for i,m in enumerate((b,b+7,b+12)):x=T(2.2);s=(np.sin(2*np.pi*f(m)*x)+.3*np.sin(2*np.pi*f(m)*2.76*x)*np.exp(-x*5))*np.exp(-x*3.2);add(L,s,t+i*.03,g/(1+i*.4),(-.5,.5,0)[i]);add(V,s,t,g,(.5,-.5,0)[i])
def whoosh(a,b,e,g): # sobe até b, some até e
    x=T(e-a);u=x+a;n=rng.normal(0,1,len(x));y=np.where(u<b,np.clip((u-a)/(b-a),0,1)**3,np.exp(-(u-b)*9));s=flt(n,700)*1.6+flt(flt(n,1200,'high'),5200)*.7*y;s=s*y*np.minimum(1,(e-u)/.05)
    pan=np.linspace(-.7,.7,len(x));i=int(a*sr);k=min(len(x),N-i);L[i:i+k,0]+=(s*g*np.sqrt((1-pan)/2))[:k];L[i:i+k,1]+=(s*g*np.sqrt((1+pan)/2))[:k];add(V,s,a,g*.4)
# abertura: um golpe por close
for i,(m,b) in enumerate([((62,69),38),((65,74),38),((64,73),37),((69,76),37),((65,74),34),((64,73),33)]):
    boom(i,.85 if i%2==0 else .5);piano(b,i,.2);piano(b-12,i,.12)
    for k,n in enumerate(m):piano(n,i+.0+k*.25,.11,(-.3,.3)[k]);
    piano(m[1]+12,i+.5,.05,.4);whoosh(i+.62,i+.98,i+1.1,.1)
    for q in range(4):tick(i+q*.25,.02)
cordas((50,57,62),0,2.1,.018,.8,900);cordas((49,57,64),2,2.1,.022,.3,1100);cordas((46,53,62),4,1.05,.028,.2,1400);cordas((45,52,61,64),5,.95,.034,.1,2200,.7)
whoosh(5,5.93,6.02,.3)
# corpo: Rém | Sib Fá | Solm Lá7 | Rém Sib | Fá Dó | Solm -> Lá
C={6:((62,65,69,74),38),8:((58,62,65,70),34),9.25:((60,65,69,72),41),10:((58,62,67,70),43),11.25:((61,64,67,73),45),12:((62,65,69,74),38),13.25:((62,65,70,74),34),14:((60,65,69,72),41),15.25:((60,64,67,72),36),16:((58,62,67,70),43),17.25:((61,64,69,73),33)}
ks=sorted(C)+[19];mel={6:[74,77,81],8:[82,81,77],9.25:[81,79,77],10:[79,82,86],11.25:[85,81],12:[86,81,77],13.25:[82,86],14:[84,81,79],15.25:[84,88],16:[86,82,79],17.25:[85,88,93]}
for a,b in zip(ks,ks[1:]):
    ch,r=C[a];lvl=.75+.25*(a-6)/11;x=T(b-a+.05);s=np.tanh(1.4*np.sin(2*np.pi*f(r)*x))*np.minimum(1,x/.01)*np.minimum(1,(b-a+.05-x)/.08)*np.exp(-x*.7);add(M,s,a,.24)
    cordas([m-12 for m in ch[:3]]+[ch[3]],a,b-a+.25,.022*lvl,.12,1500+700*lvl);piano(r,a,.17);[piano(m,a+i*.012,.055,(-.4,.4)[i%2]) for i,m in enumerate(ch)]
    for i,m in enumerate(mel[a]):piano(m,a+(.25 if a in(6,8,10,12,14,16) else .125)+i*.25,.085,(-.2,.3)[i%2])
    n=int(round((b-a)/.125));pt=[0,2,1,3,2,3,1,2]
    for i in range(n):stac(ch[pt[i%8]],a+i*.125,.05*lvl*(1.35 if i%4==0 else .8),(-.45,.45)[i%2])
boom(6,1.1);boom(7,.6)
for a in(8,10,12,14,16):boom(a,.75);boom(a+1.25,1.0);cris(a+1.25,.045 if a<16 else .08,{8:84,10:85,12:86,14:88,16:85}[a]);whoosh(a+.72,a+1.18,a+1.55,.3);whoosh(a-.32,a-.02,a+.25,.16)
cris(7,.04,86);whoosh(6.62,6.98,7.25,.22)
for i in range(int(12.5/.25)):
    t=6+i*.25;tick(t+.125,.035,(-.4,.4)[i%2]);
    if i%2==0:kick(t,.33 if t<12 else .45)
# último brinco: cresce e silencia
cordas((57,64,69,73,76,81),17.4,1.42,.03,.2,3400,.9);whoosh(17.6,18.72,18.86,.34)
i0,i1=int(18.84*sr),int(19.2*sr);g=np.ones(N);g[i0:i1]=.0;k=int(.04*sr);g[i0-k:i0]=np.linspace(1,0,k)
L*=g[:,None];M*=g[:,None]
# assinatura em ré maior
t=19.25;boom(t,1.15);piano(26,t,.2,0,3.6);piano(38,t,.2,0,3.6);cordas((50,57,62,66,69,74),t,3.7,.03,.25,2400)
for i,m in enumerate((62,66,69,74,78,81)):piano(m,t+i*.09,.1,(-.4,.4)[i%2],3.4)
for i,m in enumerate((86,85,81,78)):piano(m,t+1+i*.5,.075,.2)
cris(t+.25,.05,86);piano(74,t+3,.08)
x=T(2.8);ir=rng.normal(0,1,(len(x),2))*np.exp(-x*2.3)[:,None];ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([flt(flt(fftconvolve(V[:,c],ir[:,c])[:N],220,'high'),6500) for c in(0,1)],1);wet*=(.35+.65*g)[:,None]
o=L+M*duck[:,None]*1.5+wet*.6;o=np.tanh(o*1.05);o*=np.minimum(1,(D-np.arange(N)/sr)/.7)[:,None];o/=abs(o).max()*1.12
wavfile.write(os.environ.get('OUT','.')+'/m2.wav',sr,(o*32767).astype(np.int16))
