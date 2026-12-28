# Monta a abertura: tres "passou" recortados da propria narracao + impactos, e atrasa voz e trilha.
import numpy as np
from scipy.io import wavfile
sr,v=wavfile.read('voz.wav');v=v if v.ndim==2 else np.stack([v,v],1);v=v/32768
_,m=wavfile.read('m.wav');m=m/32768
OFF=1.95;n=int(OFF*sr);H=np.zeros((n,2));B=np.zeros((n,2))
for k,(a,b) in enumerate([(6.79,7.30),(10.37,10.92),(14.95,15.55)]):
    c=v[int(a*sr):int(b*sr)].copy();f=int(.012*sr);c[:f]*=np.linspace(0,1,f)[:,None];c[-4*f:]*=np.linspace(1,0,4*f)[:,None]
    i=int(k*.6*sr);c=c[:n-i];H[i:i+len(c)]+=c
    x=np.arange(int(.5*sr))/sr;g=np.sin(2*np.pi*(46*x+9*(1-np.exp(-x*22))))*np.exp(-x*8)*(.6+.1*k)*np.minimum(1,x/.003);g=g[:n-i];B[i:i+len(g)]+=g[:,None]
w=lambda p,a:wavfile.write(p,sr,(np.clip(a,-1,1)*32767).astype(np.int16))
w('voz2.wav',np.vstack([H,v]));w('m2.wav',np.vstack([B,m]))
