# áudio da referência a partir da gravação: começo da 2ª volta + resto da 1ª
import numpy as np,wave
w=wave.open('a48.wav');a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2)/32768;R=48000;P=int(round(9.6671875*R));t2=int(9.967*R);t1=t2-P;J=int(1.55*R);x=int(.03*R)
for s in(0,.1,.2,.4,.8,1.2):
    p=a[t1+int(s*R):t1+int((s+.1)*R)];q=a[t2+int(s*R):t2+int((s+.1)*R)];print(s,'diferença',round(float(np.sqrt(((p-q)**2).mean())/(np.sqrt((q**2).mean())+1e-9)),3))
o=a[t1:t1+P].copy();o[:J]=a[t2:t2+J];k=np.linspace(0,1,x)[:,None];o[J:J+x]=a[t2+J:t2+J+x]*(1-k)+a[t1+J:t1+J+x]*k
w=wave.open('ref.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((o*32767).astype('<i2').tobytes());print('pico',abs(o).max(),len(o)/R)
