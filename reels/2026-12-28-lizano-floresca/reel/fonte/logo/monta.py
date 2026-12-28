# monta o vídeo: python monta.py            (tudo)  |  python monta.py still t1 t2 …
import cv2,numpy as np,subprocess,sys
W,H,F=1080,1920,30;D=290/30;CT=[186,192,198,204,210,216,222,228,234,242,250,256,262,268,274];N=14
rd=lambda n:cv2.resize(cv2.imread(n),(W,H),interpolation=cv2.INTER_AREA) if n[0]=='u' else cv2.imread(n)
A,A2=[cv2.imread(f'cenas/{n}.png').astype(np.float32) for n in('capa','capa2')]
def foto(n): # fotos: um pouco mais de luz e contraste para o corte rápido
    i=rd(f'up/{n}.png').astype(np.float32)/255;return (np.clip(i*1.16,0,1)**.94*255).astype(np.uint8)
y=np.linspace(0,1,H,dtype=np.float32)[:,None,None];cor=np.repeat(np.array([64,40,26],np.float32)*(1.1-.75*y),W,1);cor=(cor+np.random.default_rng(1).normal(0,1.2,(H,W,1))).clip(0,255).astype(np.uint8)
ce=lambda n:cv2.imread(f'cenas/{n}.png')
S=[foto('flor2'),ce('couro_simb'),foto('crav'),ce('papel_nome'),cor,foto('arv'),ce('esm_couro'),foto('ramo'),foto('quatro'),foto('borb'),foto('cris'),foto('folha'),foto('argo'),foto('folhinhas')]
assert len(S)==N
C=474;X,Y=(W-C)//2,529;l=cv2.imread('../liz/logo.jpg');q=616;card=cv2.resize(l[74:74+q,77:77+q],(C,C),interpolation=cv2.INTER_AREA)
def sobre(I,p,x,y,o=1.):
    h,w=p.shape[:2];a=p[...,3:].astype(np.float32)/255*o;I[y:y+h,x:x+w]=(I[y:y+h,x:x+w]*(1-a)+p[...,:3]*a)
card=card.astype(np.float32);card=card.astype(np.uint8)
s=np.zeros((H,W),np.float32);s[Y+8:Y+C+16,X-2:X+C+2]=.62;s=1-cv2.GaussianBlur(s,(0,0),20)[...,None]
xx,yy=np.meshgrid(np.arange(W),np.arange(H));eixo=((xx*.8+yy*.6)/1900).astype(np.float32)
cor_l=np.array([252,253,255],np.float32);E=6
def linha(I,v,pos):
    a=int(np.floor(pos));fr=pos-a;lim=W if v else H
    for k in range(E+1):
        c=a+k;w=(1-fr) if k==0 else fr if k==E else 1
        if 0<=c<lim:
            z=I[:,c] if v else I[c];z[:]=(z*(1-w)+cor_l*w).astype(np.uint8)
def mov(t,a,b,de,para):return de+(para-de)*np.clip((t-a)/(b-a),0,1)
LIN=[(1,.02,.95,-E,X-E),(1,1.19,2.39,W,X+C),(0,2.90,3.75,-E,Y-E),(0,3.22,5.97,H,Y+C)] # medidas na referência
Z=cv2.warpAffine(A,cv2.getRotationMatrix2D((330,1300),0,1.25),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def quadro(t):
    n=int(round(t*F));I=A if n<CT[0] else Z if n>=CT[-1] else S[sum(n>=c for c in CT)-1].astype(np.float32)
    I=np.clip(I*s,0,255).astype(np.uint8);I[Y:Y+C,X:X+C]=card
    if n<CT[0]:
        for v,a,b,de,para in LIN:
            if t>=a:linha(I,v,mov(t,a,b,de,para))
    return I
if sys.argv[1:2]==['still']:
    r=[cv2.resize(quadro(float(t)),(324,576),interpolation=3) for t in sys.argv[2:]];c=6
    while len(r)%c:r.append(r[0]*0)
    cv2.imwrite('st.jpg',np.vstack([np.hstack(r[i:i+c]) for i in range(0,len(r),c)]),[1,90]);cv2.imwrite('st1.jpg',quadro(float(sys.argv[2])));sys.exit()
ff=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {F} -i - -i ref.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -af volume=0.2dB -c:v libx264 -crf 18 -maxrate 14M -bufsize 20M -preset medium -profile:v high -level 4.1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -t {D} -movflags +faststart logo.mp4'.split(),stdin=subprocess.PIPE)
for n in range(round(D*F)):ff.stdin.write(quadro(n/F).tobytes())
ff.stdin.close();print(ff.wait())
