# monta o vídeo: python monta.py            (tudo)  |  python monta.py still t1 t2 …
import cv2,numpy as np,subprocess,sys
W,H,F=1080,1920,30;P,N,D=6.2,17,11.6
rd=lambda n:cv2.resize(cv2.imread(n),(W,H),interpolation=cv2.INTER_AREA) if n[0]=='u' else cv2.imread(n)
A,A2=[cv2.imread(f'cenas/{n}.png').astype(np.float32) for n in('capa','capa2')]
def foto(n): # fotos: um pouco mais de luz e contraste para o corte rápido
    i=rd(f'up/{n}.png').astype(np.float32)/255;return (np.clip(i*1.16,0,1)**.94*255).astype(np.uint8)
y=np.linspace(0,1,H,dtype=np.float32)[:,None,None];cor=np.repeat(np.array([64,40,26],np.float32)*(1.1-.75*y),W,1);cor=(cor+np.random.default_rng(1).normal(0,1.2,(H,W,1))).clip(0,255).astype(np.uint8)
ce=lambda n:cv2.imread(f'cenas/{n}.png')
S=[foto('flor2'),ce('couro_simb'),foto('crav'),ce('cartoes'),ce('esm_couro'),cor,foto('arv'),foto('ramo'),ce('papel_nome'),foto('quatro'),foto('esm2'),foto('borb'),foto('cris'),foto('folha'),foto('argo'),foto('folhinhas'),foto('esm1')]
assert len(S)==N
C=500;X,Y=(W-C)//2,516;l=cv2.imread('../liz/logo.jpg');q=632;card=cv2.resize(l[74:74+q,68:68+q],(C,C),interpolation=cv2.INTER_AREA)
def sobre(I,p,x,y,o=1.):
    h,w=p.shape[:2];a=p[...,3:].astype(np.float32)/255*o;I[y:y+h,x:x+w]=(I[y:y+h,x:x+w]*(1-a)+p[...,:3]*a)
card=card.astype(np.float32);sobre(card,cv2.imread('ta.png',-1),26,C-62,.85);card=card.astype(np.uint8);TB=cv2.imread('tb.png',-1)
s=np.zeros((H,W),np.float32);s[Y+8:Y+C+16,X-2:X+C+2]=.62;s=1-cv2.GaussianBlur(s,(0,0),20)[...,None]
xx,yy=np.meshgrid(np.arange(W),np.arange(H));eixo=((xx*.8+yy*.6)/1900).astype(np.float32)
cor_l=np.array([215,234,243],np.float32);E=6
def linha(I,v,pos):
    a=int(np.floor(pos));fr=pos-a;lim=W if v else H
    for k in range(E+1):
        c=a+k;w=(1-fr) if k==0 else fr if k==E else 1
        if 0<=c<lim:
            z=I[:,c] if v else I[c];z[:]=(z*(1-w)+cor_l*w).astype(np.uint8)
def mov(t,a,b,de,para):
    k=np.clip((t-a)/(b-a),0,1);k=.72*k+.28*(1-(1-k)**3) ;return de+(para-de)*k
def abre(t): # luz passeando no dourado
    m=np.exp(-((eixo-(-.2+(t%D)/P*1.35))/.13)**2)[...,None];return A+(A2-A)*np.clip(m,0,1)*.9
def quadro(t):
    if t<P-1e-6:I=abre(t)
    elif t<P+.2*N-1e-6:I=S[int((t-P)/.2+1e-4)].astype(np.float32)
    else:
        k=np.clip((t-P-.2*N)/1.75,0,1);z=1+.42*(1-k)**3*(1);M=cv2.getRotationMatrix2D((330,1250),0,z);I=cv2.warpAffine(abre(0),M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    I=np.clip(I*s,0,255).astype(np.uint8);I[Y:Y+C,X:X+C]=card
    if t<P-1e-6:
        if t>=.05:linha(I,1,mov(t,.05,.9,-E,X-E))
        if t>=1.35:linha(I,1,mov(t,1.35,2.3,W,X+C))
        if t>=2.85:linha(I,0,mov(t,2.85,3.7,-E,Y-E))
        if t>=3.3:linha(I,0,mov(t,3.3,6.0,H,Y+C))
    u=t-P-.2*N
    if u>0:
        o=min(1,max(0,(u-.05)/.2))*min(1,max(0,(1.95-u)/.2))
        if o>0:sobre(I,TB,(W-460)//2,330,o)
    return I
if sys.argv[1:2]==['still']:
    r=[cv2.resize(quadro(float(t)),(324,576),interpolation=3) for t in sys.argv[2:]];c=6
    while len(r)%c:r.append(r[0]*0)
    cv2.imwrite('st.jpg',np.vstack([np.hstack(r[i:i+c]) for i in range(0,len(r),c)]),[1,90]);cv2.imwrite('st1.jpg',quadro(float(sys.argv[2])));sys.exit()
ff=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {F} -i - -i trilha.wav -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -af volume=-3.1dB -c:v libx264 -crf 18 -maxrate 14M -bufsize 20M -preset medium -profile:v high -level 4.1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -t {D} -movflags +faststart logo.mp4'.split(),stdin=subprocess.PIPE)
for n in range(round(D*F)):ff.stdin.write(quadro(n/F).tobytes())
ff.stdin.close();print(ff.wait())
