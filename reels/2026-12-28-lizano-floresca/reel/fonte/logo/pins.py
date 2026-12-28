import numpy as np,wave,sys
from scipy.signal import butter,sosfilt
R=48000
def pins(f):
    w=wave.open(f);a=(np.frombuffer(w.readframes(10**8),np.int16).reshape(-1,w.getnchannels())/32768).mean(1);r={}
    h=sosfilt(butter(2,[700,6000],'bandpass',fs=R,output='sos'),a);e=np.sqrt(np.convolve(h**2,np.ones(240)/240)[:len(h)])
    for n,t in(('esquerda',1.0),('direita',2.32),('cima',2.66),('baixo',3.75)):
        i=int((t-.12)*R);s=e[i:i+int(.24*R)];b=np.median(s[:int(.05*R)]);k=s.argmax();z=s[:k+1];j=np.nonzero(z<=b+.2*(s[k]-b))[0][-1];r[n]=round((i+j)/R,3)
        print(n,'fundo',round(b,4),'pico',round(s[k],4),'em',round((i+k)/R,3),'início',r[n])
    return r
if __name__=='__main__':pins(sys.argv[1])
