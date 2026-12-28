# Som das plaquinhas girando (sem musica): um clique por giro, a partir dos tempos do proprio painel.
import json,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sr=48000;N=29*sr;rng=np.random.default_rng(4);o=np.zeros((N,2));x=np.arange(int(.045*sr))/sr
K=[]
for i in range(16):
    n=sosfilt(butter(2,[900+90*i,5200+120*i],'band',fs=sr,output='sos'),rng.normal(0,1,len(x)))*np.exp(-x*(130+5*i))
    K.append(n/abs(n).max()+.45*np.sin(2*np.pi*(210+14*i)*x)*np.exp(-x*110))
for t,p in json.load(open('ev.json')):
    if t<0:continue
    i=int(t*sr);k=K[rng.integers(16)]*rng.uniform(.5,1);k=k[:max(0,N-i)];o[i:i+len(k),0]+=k*(1-.6*p);o[i:i+len(k),1]+=k*(.4+.6*p)
def ar(t,d,a):
    y=np.arange(int(d*sr))/sr;w=sosfilt(butter(2,[300,2600],'band',fs=sr,output='sos'),rng.normal(0,1,len(y)))*np.sin(np.pi*y/d)**2;i=int(t*sr);o[i:i+len(y)]+=(w/abs(w).max()*a)[:,None]
o=np.tanh(o*.35);ar(24,.8,.35)
y=np.arange(int(.3*sr))/sr;i=int(24.7*sr);o[i:i+len(y)]+=(np.sin(2*np.pi*70*y)*np.exp(-y*18)*.5)[:,None]
o*=.6/abs(o).max();wavfile.write('s.wav',sr,(o*32767).astype(np.int16))
