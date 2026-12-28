# materiais da marca (couro azul-noite, cartão marfim) com a logo original gravada em dourado. Saída: cenas/*.jpg
import cv2,numpy as np,sys
from scipy.spatial import cKDTree
rg=np.random.default_rng(7);W,H=1080,1920
g=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
def ruido(h,w,s):
    n=cv2.resize(rg.normal(size=(int(h/s)+3,int(w/s)+3)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);return n
L=cv2.imread('up/logo.png').astype(np.float32);v=L[...,2]-L[...,0]*.6;M=np.clip((v-34)/46,0,1);M[:150*4]=0;M[620*4:]=0;M=M.astype(np.float32) # 3072
SIMB=M[150*4:465*4,225*4:545*4];TUDO=M[150*4:612*4,160*4:610*4];NOME=M[485*4:612*4,160*4:610*4]
def couro(h,w,cel=11):
    n=int(h*w/cel**2*1.0);p=rg.uniform([0,0],[h,w],(n,2));t=cKDTree(p);y,x=np.mgrid[:h,:w].astype(np.float32);j=3
    q=np.stack([y+ruido(h,w,14)*j,x+ruido(h,w,14)*j],-1).reshape(-1,2);d,_=t.query(q,k=2,workers=2);d=(d[:,1]-d[:,0]).reshape(h,w).astype(np.float32)
    return np.clip(d/(cel*.55),0,1)**.55+.10*ruido(h,w,3)
def luz(alt,forca,lx=-.55,ly=-.6,lz=.6):
    dx=cv2.Sobel(alt,cv2.CV_32F,1,0,ksize=3)*forca;dy=cv2.Sobel(alt,cv2.CV_32F,0,1,ksize=3)*forca;n=1/np.sqrt(dx*dx+dy*dy+1);N=(-dx*n,-dy*n,n);l=np.array([lx,ly,lz]);l=l/np.linalg.norm(l);dif=np.clip(N[0]*l[0]+N[1]*l[1]+N[2]*l[2],0,1);hv=l+[0,0,1];hv=hv/np.linalg.norm(hv);sp=np.clip(N[0]*hv[0]+N[1]*hv[1]+N[2]*hv[2],0,1);return dif,sp,N
def foil(N,h,w,fase=0.):
    y,x=np.mgrid[:h,:w].astype(np.float32);t=(x*.8+y*.6)/900+fase+N[0]*.9+N[1]*.7+ruido(h,w,120)*.05+ruido(h,w,2.2)*.018
    k=.5+.5*np.sin(t*5.2);k=k**1.4;c0,c1,c2=np.array([38,78,118.]),np.array([96,160,205.]),np.array([200,232,252.]);k=k[...,None]
    return np.where(k<.6,c0+(c1-c0)*k/.6,c1+(c2-c1)*(k-.6)/.4).astype(np.float32)
def pele(h,w,mask=None,cor=(56,37,25),cel=11,fase=0.,foco=(.3,.3),bs=2.2,br=1.):
    a=couro(h,w,cel);m=np.zeros((h,w),np.float32) if mask is None else mask;bord=g(m,bs);alt=a*(1-.93*g(m,1.2))*1.0-bord*3.2
    dif,sp,N=luz(g(alt,.7),1.05);y,x=np.mgrid[:h,:w].astype(np.float32);f=np.exp(-(((x/w-foco[0])/.62)**2+((y/h-foco[1])/.5)**2));I=np.array(cor,np.float32)*(.28+1.25*dif[...,None])*(.42+.95*f[...,None])+np.array([210,190,175.],np.float32)*(sp[...,None]**26)*(.03+.17*f[...,None])
    I*=(1+.05*ruido(h,w,90))[...,None];_,_,Nf=luz(-bord*3.2+.12*a,1.);F=foil(Nf,h,w,fase)*(.62+.5*f[...,None])*br;k=g(m,.7)[...,None];return I*(1-k)+F*k
def papel(h,w,mask,fase=.2):
    fib=ruido(h,w,1.4)*.10+ruido(h,w,5)*.08;b=g(mask,2);dif,sp,N=luz(fib-b*2.6,.55);I=np.array([214,230,240.],np.float32)*(.42+.72*dif[...,None]);y,x=np.mgrid[:h,:w].astype(np.float32);I*=(1.04-.30*(x/w*.5+y/h*.7))[...,None];F=foil(N,h,w,fase)*.86;k=g(mask,.7)[...,None];return I*(1-k)+F*k
def poe(m,h,w,cx,cy,larg,rot=0):
    s=larg/m.shape[1];mm=cv2.resize(m,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);
    A=cv2.getRotationMatrix2D((mm.shape[1]/2,mm.shape[0]/2),rot,1);A[0,2]+=cx-mm.shape[1]/2;A[1,2]+=cy-mm.shape[0]/2;return cv2.warpAffine(mm,A,(w,h),flags=cv2.INTER_CUBIC).clip(0,1)
def ret(h,w,cw,ch,r): # máscara de retângulo arredondado
    m=np.zeros((h,w),np.uint8);x0,y0=(w-cw)//2,(h-ch)//2;cv2.rectangle(m,(x0+r,y0),(x0+cw-r,y0+ch),255,-1);cv2.rectangle(m,(x0,y0+r),(x0+cw,y0+ch-r),255,-1)
    for a,b in((x0+r,y0+r),(x0+cw-r,y0+r),(x0+r,y0+ch-r),(x0+cw-r,y0+ch-r)):cv2.circle(m,(a,b),r,255,-1,cv2.LINE_AA)
    return m.astype(np.float32)/255
def cola(B,I,m,cx,cy,rot,somb=(26,34,30,.75),esc=1.):
    h,w=m.shape;A=cv2.getRotationMatrix2D((w/2,h/2),rot,esc);A[0,2]+=cx-w/2;A[1,2]+=cy-h/2;i=cv2.warpAffine(I.astype(np.float32),A,(W,H),flags=cv2.INTER_AREA if esc<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);k=cv2.warpAffine(m.astype(np.float32),A,(W,H),flags=cv2.INTER_LINEAR).clip(0,1)
    s=np.zeros((H,W),np.float32)
    for f,p in((1,.55),(.3,.45)):T=np.float32([[1,0,somb[0]*f],[0,1,somb[1]*f]]);s=np.maximum(s,g(cv2.warpAffine(k,T,(W,H)),max(2,somb[2]*f))*somb[3]*(1 if f<1 else .8))
    B=B*(1-s[...,None]);return B*(1-k[...,None])+i*k[...,None]
def salva(n,I):cv2.imwrite(f'cenas/{n}.png',np.clip(I+rg.normal(0,1.6,I.shape[:2])[...,None],0,255).astype(np.uint8))
def mesa(cor=(26,17,10),foco=(.35,.3)):
    a=ruido(H,W,2.0)*.35+ruido(H,W,1.2)*.3;dif,sp,_=luz(a,.5);y,x=np.mgrid[:H,:W].astype(np.float32);f=np.exp(-(((x/W-foco[0])/.7)**2+((y/H-foco[1])/.55)**2));return np.array(cor,np.float32)*(.35+1.0*dif[...,None])*(.45+1.1*f[...,None])
def costura(I,cw,ch,r,h,w,d=30,passo=19):
    x0,y0=(w-cw)//2+d,(h-ch)//2+d;x1,y1=x0+cw-2*d,y0+ch-2*d;P=[]
    P+=[((x,y0),(x+passo*.62,y0)) for x in np.arange(x0+r*.4,x1-r*.4,passo)]+[((x,y1),(x+passo*.62,y1)) for x in np.arange(x0+r*.4,x1-r*.4,passo)]+[((x0,y),(x0,y+passo*.62)) for y in np.arange(y0+r*.4,y1-r*.4,passo)]+[((x1,y),(x1,y+passo*.62)) for y in np.arange(y0+r*.4,y1-r*.4,passo)]
    sm=np.zeros((h,w),np.uint8);l=sm.copy()
    for a,b in P:
        a,b=[tuple(int(round(q*8)) for q in z) for z in(a,b)];cv2.line(sm,(a[0]+16,a[1]+20),(b[0]+16,b[1]+20),255,7,cv2.LINE_AA,3);cv2.line(l,a,b,255,4,cv2.LINE_AA,3)
    s=g(sm/255.,1.5)[...,None]*.75;l=(l/255.)[...,None].astype(np.float32);I=I*(1-s);return I*(1-l)+np.array([92,150,190.],np.float32)*l
def peca(alt):
    P=cv2.imread('up/peca.png').astype(np.float32);al=cv2.imread('../flow/f/p/esmeralda-l.png')[400:1320,60:560,1];al=cv2.resize(al,(P.shape[1],P.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
    q=np.zeros(al.shape,np.uint8);G=[(379,846),(396,846),(411,895),(430,964),(446,1026),(449,1095),(444,1151),(424,1220),(408,1242),(371,1259),(330,1264),(299,1251),(264,1226),(258,1086),(267,1032),(296,954),(333,895),(361,857)];cv2.fillPoly(q,[((np.array(G)-[60,400])*4).astype(np.int32)],1);q=cv2.erode(q,np.ones((19,19)))
    b=[g(P[...,i],3) for i in range(3)];cinza=((b[0]>b[1]-5)&(np.maximum(b[1],b[2])<125)&(b[2]<b[0]+14)).astype(np.uint8);cinza=cv2.morphologyEx(cinza,cv2.MORPH_OPEN,np.ones((13,13)));nn,ll,ss,_=cv2.connectedComponentsWithStats(cinza);cinza=(np.where(ss[:,4]>3500,1,0)*(np.arange(nn)>0))[ll].astype(np.uint8);cinza[:1520]=0;yy=np.arange(al.shape[0])[:,None];fora=(yy>1680)&(q==0)&(P[...,2]<120)&(np.abs(np.arange(al.shape[1])[None]-1180)<520)&(P[...,1]<P[...,0]+22)
    ped=np.zeros(al.shape,np.uint8);cv2.fillPoly(ped,[((np.array([(245,800),(262,782),(290,780),(309,800),(310,850),(303,900),(296,930),(262,930),(252,895),(243,850)])-[60,400])*4).astype(np.int32)],1)
    al0=al.copy();al*=1-np.maximum(cinza*(q==0),fora.astype(np.float32));al=np.where(ped>0,al0,al);bb=(al>.5).astype(np.uint8);cc,hh=cv2.findContours(bb,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    for i,x in enumerate(cc):
        if hh[0][i][3]>=0 and cv2.contourArea(x)<9000:z=np.zeros_like(bb);cv2.drawContours(z,[x],-1,1,-1);al=np.maximum(al,cv2.dilate(z,np.ones((5,5))).astype(np.float32))
    al[:,1926:]=0;al=np.clip((g(al,2.4)-.5)*2.4+.36,0,1);s=alt/P.shape[0];return cv2.resize(P,None,fx=s,fy=s,interpolation=cv2.INTER_AREA),cv2.resize(al,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    q=sys.argv[1]
    if q=='capa':
        h,w=2000,1000;cw,ch=800,1780;m=poe(TUDO,h,w,w/2,1465,520)
        for n,f in(('capa',0.),('capa2',.55)):
            rg=np.random.default_rng(7);I=costura(pele(h,w,m,fase=f+.12,foco=(.35,.25),cel=9,bs=1.3,br=1.55),cw,ch,34,h,w);k=ret(h,w,cw,ch,34);e=cv2.erode(k,np.ones((9,9)));I=I*(1-.45*(k-g(e,3)).clip(0,1))[...,None]
            B=mesa();B=cola(B,I,k,330,905,8);P,al=peca(1280);B=cola(B,P,al,905,1010,-7,(20,28,24,.8));salva(n,B)
    if q=='macro':
        m=poe(SIMB,H,W,560,1010,1500,-8);salva('couro_simb',pele(H,W,m,cel=20,fase=.3,foco=(.4,.35)))
        m=poe(NOME,H,W,560,1370,1900,-8);salva('papel_nome',papel(H,W,m))
    if q=='cartao':
        h,w=820,1300;cw,ch=1120,660;m=poe(TUDO,h,w,w/2,h/2,520);I=papel(h,w,poe(TUDO,h,w,w/2,h/2-30,450),.1);k=ret(h,w,cw,ch,10)
        B=pele(H,W,cel=15,foco=(.4,.4));B=cola(B,I,k,560,232,-11,(22,30,24,.8));I2=pele(h,w,m,cor=(66,45,31),cel=9,fase=.4);B=cola(B,I2,k,500,1400,-11,(22,30,24,.8));salva('cartoes',B)
        B=pele(H,W,cel=15,foco=(.5,.5));P,al=peca(1840);B=cola(B,P,al,300,960,6,(26,36,28,.85));P=P[:,::-1];al=al[:,::-1];B=cola(B,P,al,1010,1040,-8,(26,36,28,.85));salva('esm_couro',B)
