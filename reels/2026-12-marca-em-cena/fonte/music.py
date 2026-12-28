import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve
sr=48000;D=10.0;N=int(sr*D);o=np.zeros((N,2));v=np.zeros((N,2));rng=np.random.default_rng(3)
T=lambda d:np.arange(int(d*sr))/sr
def add(s,t,g,p=0,w=0):
    i=int(t*sr);n=min(len(s),N-i)
    for c,k in((0,1-p),(1,1+p)):
        o[i:i+n,c]+=s[:n]*g*k
        v[i:i+n,c]+=s[:n]*g*k*w
def boom(t,g):
    x=T(2.6);ph=2*np.pi*np.cumsum(41+70*np.exp(-x*16))/sr;add(np.tanh(np.sin(ph)*1.8)*np.exp(-x*1.7)*np.minimum(1,x/.004),t,g,0,.3)
    n=sosfilt(butter(2,[90,900],'band',fs=sr,output='sos'),rng.normal(0,1,len(x)))*np.exp(-x*9);add(n,t,g*.5,0,.6)
    for f in(82.4,123.5,164.8,246.9):add(np.sin(2*np.pi*f*x)*np.exp(-x*1.5)*np.minimum(1,x/.02),t,g*.13,0,.8)
def click(t,g,p=0,f=2600):
    x=T(.09);add((np.sin(2*np.pi*f*x)*np.exp(-x*85)+.5*rng.normal(0,1,len(x))*np.exp(-x*260)),t,g,p,.35)
def riser(a,b,g):
    x=T(b-a);n=sosfilt(butter(2,[500,5000],'band',fs=sr,output='sos'),rng.normal(0,1,len(x)));add(n*(x/(b-a))**2.6,a,g,0,.3);add(np.sin(2*np.pi*np.cumsum(82+82*(x/(b-a))**2)/sr)*(x/(b-a))**2,a,g*.9,0,.2)
boom(0,.95);boom(3.32,1);boom(6.3,1.05)
for i,t in enumerate([.6,.82,1.04,1.26,1.66,2.06,2.46,2.96,3.14,5.5,5.76,6]):
    click(t,.34,(-.4,.4)[i%2],1500);x=T(.16);add(np.sin(2*np.pi*(120*np.exp(-x*20)+60)*x)*np.exp(-x*24),t,.4)
for i in range(16):click(1.8+i*.095,.05+.007*i,(-.6,.6)[i%2],3400)
for i in range(22):click(3.68+i*.06,.05,(-.5,.5)[i%2],[4200,3800,4600][i%3])
riser(1.9,3.3,.16);riser(4.7,6.28,.2)
x=T(3.7);[add(np.sin(2*np.pi*f*x+.4*np.sin(2*np.pi*5*x)*.1)*np.minimum(1,x/.8)*np.minimum(1,(3.7-x)/1.4),6.3,.05,p,.7) for f,p in((329.6,-.3),(415.3,.3),(493.9,0),(659.3,.2))]
click(7.9,.2,0,2100)
x=T(2);ir=rng.normal(0,1,(len(x),2))*np.exp(-x*3)[:,None];ir/=np.sqrt((ir**2).sum(0));w=np.stack([fftconvolve(v[:,c],ir[:,c])[:N] for c in(0,1)],1)
o=np.tanh((o+w*.8)*1.1);o*=np.minimum(1,(D-np.arange(N)/sr)/.9)[:,None];o/=abs(o).max()*1.12
wavfile.write('m.wav',sr,(o*32767).astype(np.int16))
