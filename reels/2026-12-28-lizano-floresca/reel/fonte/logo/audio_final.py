# música da referência + pausa encurtada (0,9 s de silêncio) + boom final em mi, no tempo forte
import numpy as np,wave
from scipy.signal import butter,sosfilt,fftconvolve
R=48000;a=np.frombuffer(wave.open('ref.wav').readframes(10**8),np.int16).reshape(-1,2)/32768;rg=np.random.default_rng(4)
c0,c1,x=int(5.12*R),int(6.02*R),int(.04*R);k=np.linspace(0,1,x)[:,None];a=np.concatenate([a[:c0-x],a[c0-x:c0]*(1-k)+a[c1-x:c1]*k,a[c1:]])
N=round(389/30*R);B=8.561;b=int(B*R);o=np.zeros((N,2));fim=int(8.556*R);m=a[:fim].copy();m[-240:]*=np.linspace(1,0,240)[:,None];o[:fim]=m
T=lambda d:np.arange(int(d*R))/R;F=lambda y,t,c:sosfilt(butter(2,c,t,fs=R,output='sos'),y,axis=0)
def add(t,s,v):
    i=int(t*R);s=s if s.ndim==2 else np.stack([s,s],1);s=s[:N-i];o[i:i+len(s)]+=s*v
t=T(.62);add(B-.62,F(rg.normal(size=(len(t),2)),'bandpass',[500,7000])*((t/.62)**3.2)[:,None],.10) # puxada
s=np.zeros((N-b,2));t=np.arange(N-b)/R
fr=41.2+75*np.exp(-t*16);sub=np.sin(2*np.pi*np.cumsum(fr)/R);s+=(np.tanh(sub*1.9)*np.exp(-t*1.55)*np.minimum(1,t*500))[:,None]*.72 # grave
s+=(F(np.tanh(np.sin(2*np.pi*np.cumsum(fr*2)/R)*3),'lowpass',420)*np.exp(-t*4))[:,None]*.30 # corpo que aparece no celular
s+=F(rg.normal(size=(len(t),2)),'lowpass',1500)*np.exp(-t*8)[:,None]*.42+F(rg.normal(size=(len(t),2)),'bandpass',[1800,8000])*np.exp(-t*22)[:,None]*.30
for q,(n,v) in enumerate(((64,.07),(71,.06),(76,.06),(79,.035),(83,.035),(88,.03))): # brilho em mi menor, o tom da música
    f=440*2**((n-69)/12);y=sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*(1.1+.8*h))/h**1.6 for h in(1,2.003,3.01));p=(q%2*2-1)*.35;s+=np.stack([y*(1-p),y*(1+p)],1)*v*np.minimum(1,t*300)[:,None]
ti=T(3.4);ir=F(rg.normal(size=(len(ti),2)),'lowpass',5200)*np.exp(-ti*1.75)[:,None];ir=F(ir,'highpass',130);ir/=np.sqrt((ir**2).sum(0))
seco=s.copy();seco[:0]=0;mt=np.zeros_like(s);u=a[fim-int(.45*R):fim]*np.linspace(0,1,int(.45*R))[:,None]**2;mt[:len(u)]=0
w=np.stack([fftconvolve(F(seco[:,i],'highpass',150),ir[:,i])[:len(s)] for i in(0,1)],1);s+=w*.55
e=np.stack([fftconvolve(u[:,i],ir[:,i])[len(u):len(u)+len(s)] for i in(0,1)],1);s[:len(e)]+=e*.5 # a música ecoa dentro do boom
s*=np.minimum(1,(t[-1]-t)/1.1)[:,None]**1.5;o[b:]+=np.tanh(s*1.05)*.80
pk=abs(o).max();o*=min(1,.84/pk);w=wave.open('refF.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((o*32767).astype('<i2').tobytes())
g=o.mean(1);print('pico antes',round(pk,2),[round(float(np.sqrt((g[int(i*R*.2):int((i+1)*R*.2)]**2).mean())),3) for i in range(24,64)])
