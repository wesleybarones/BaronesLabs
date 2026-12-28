import cv2,numpy as np,glob,os
U='/root/.claude/uploads/77af2ece-63a9-5d3a-88fb-f5b6af910fb9/'
N={'arvore':'5e22bbd4','folhas-vazadas':'753c0c74','colar-folhinhas':'19aac099','colar-ramos':'f7aabea1','quatro-folhas':'89f39818','colar-cristais':'390beba4','argola-cristais':'fb967c79','folhas-cravejadas':'2f18d51f','trevos':'56c40cd3','flor':'f8015b99','borboletas':'b1a950d3','esmeralda':'db16a038'}
os.makedirs('q',exist_ok=True);I={k:cv2.imread(U+v+'-image.jpg').astype(np.float32) for k,v in N.items()}
print({k:v.shape for k,v in I.items()})
rng=np.random.default_rng(3);sm=lambda t:t*t*(3-2*t);Y0,X0,X1=1305,170,1110
def clean(im):
    im=im[:1590].copy();H,W=im.shape[:2]
    # apaga a assinatura: interpola o fundo entre as laterais limpas
    l=cv2.GaussianBlur(im[:,X0-60:X0],(0,0),40).mean(1);r=cv2.GaussianBlur(im[:,X1:X1+60],(0,0),40).mean(1)
    t=np.linspace(0,1,W)[None,:,None];side=l[:,None]*(1-t)+r[:,None]*t
    top=cv2.GaussianBlur(np.repeat(im[Y0-14:Y0-2].mean(0)[None],3,0),(0,0),70)[1][None]
    f=np.clip((np.arange(H)[:,None,None]-Y0)/(H-Y0),0,1);fill=top*(1-sm(f))+side*sm(f)
    x=np.arange(W)[None,:,None];y=np.arange(H)[:,None,None]
    m=sm(np.clip((x-X0+40)/110,0,1))*sm(np.clip((X1+40-x)/110,0,1))*sm(np.clip((y-Y0)/40,0,1))
    return im*(1-m)+fill*m
def tall(im,top):
    H,W=im.shape[:2];T=2276;bot=T-H-top
    b=cv2.GaussianBlur(im[::-1][:bot],(0,0),14)*(np.linspace(1,.45,bot)[:,None,None]);o=[im,b]
    if top:o.insert(0,cv2.GaussianBlur(im[:top][::-1],(0,0),14)*np.linspace(.6,1,top)[:,None,None])
    o=np.vstack(o)
    for s in ([top] if top else [])+[top+H]: # suaviza emendas
        a=cv2.GaussianBlur(o[s-120:s+120],(0,0),18);w=sm(np.clip(1-abs(np.arange(-120,120))/60,0,1))[:,None,None];o[s-120:s+120]=o[s-120:s+120]*(1-w)+a*w
    return o
C={k:clean(v) for k,v in I.items()}
import sys
R='/home/user/BaronesLabs/reels/2026-12-28-lizano-floresca/'
G=np.stack([cv2.GaussianBlur(v,(0,0),1) for v in C.values()])
P=np.percentile(G,25,axis=0).astype(np.float32);B=cv2.GaussianBlur(P,(0,0),45)
m=np.zeros(P.shape[:2],np.float32);m[330:1290,190:1090]=1;m=cv2.GaussianBlur(m,(0,0),40)[...,None];P=cv2.GaussianBlur(P*(1-m)+B*m,(0,0),3)
def ext(im,top,bot):
    a=cv2.GaussianBlur(P[:top][::-1],(0,0),16)*np.linspace(.6,1,top)[:,None,None] if top else P[:0]
    b=cv2.GaussianBlur(P[::-1][:bot],(0,0),16)*np.linspace(1,.45,bot)[:,None,None]
    H=im.shape[0];o=np.vstack([a,im,b])
    for s in ([top] if top else [])+[top+H]:
        g=cv2.GaussianBlur(o[max(0,s-160):s+160],(0,0),30);n=g.shape[0];w=sm(np.clip(1-abs(np.arange(n)-n/2)/90,0,1))[:,None,None]
        o[max(0,s-160):s+160]=o[max(0,s-160):s+160]*(1-w)+g*w
    return o
# cena, peça, centro x, centro y, largura da peça (px na foto)
S=[(2,'arvore',642,900,400),(3,'folhas-vazadas',640,855,600),(4,'colar-folhinhas',650,800,740),(5,'colar-ramos',640,790,670),(6,'quatro-folhas',640,808,640),(7,'colar-cristais',636,770,610),(8,'argola-cristais',638,832,600),(9,'folhas-cravejadas',640,817,670),(10,'trevos',643,765,880),(11,'flor',640,795,790),(12,'borboletas',640,722,680),(13,'esmeralda',640,810,670)]
def frame(im,cx,cy,w,arv=False,ty=.44):
    z=min(1.32,1080*.80/w) if not arv else 1.3
    cw,ch=1080/z,1920/z;T=0 if arv else 700
    e=ext(im,T,1000)
    x=np.clip(cx-cw/2,0,1280-cw);y=max(0,cy+T-ch*(.62 if arv else ty))
    M=np.float32([[z,0,-x*z],[0,z,-y*z]]);o=cv2.warpAffine(e,M,(1080,1920),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    return np.clip(o+rng.normal(0,1.2,(1920,1080,1)),0,255).astype(np.uint8)
def save(n,o):cv2.imwrite(R+f'quadros/{n}.jpg',o,[1,95]);cv2.imwrite(R+f'pagina/img/{n}.jpg',cv2.resize(o,(480,853),interpolation=cv2.INTER_AREA),[1,86])
for n,k,cx,cy,w in S:
    a=k=='arvore'
    lo=cv2.GaussianBlur(C[k],(0,0),60);d=(np.median(C[k][:,:180],axis=(0,1))+1)/(np.median(P[:,:180],axis=(0,1))+1)
    save(f'cena-{n:02d}-inicio',frame(P*np.clip(d,.8,1.25),cx,cy,w,a));save(f'cena-{n:02d}-fim',frame(C[k],cx,cy,w,a))
def glow(o,x,y,r,g):
    Y,X=np.mgrid[:1920,:1080];q=np.exp(-((X-x)**2+(Y-y)**2)/(2*r*r))[...,None];return o+q*np.float32([90,190,255])*g
f=frame(P,640,800,650).astype(np.float32);cv2.imwrite('fundo.png',f)
s=f*.75
for r,g in [(8,1.6),(26,.8),(110,.32),(330,.13)]:s=glow(s,540,1010,r,g)
for i in range(70):s=glow(s,540+rng.normal(0,170),1010-abs(rng.normal(0,330)),rng.uniform(1.2,3.2),rng.uniform(.2,.8))
save('cena-01-inicio',np.clip(s,0,255).astype(np.uint8))
e=C['esmeralda'][440:1180,270:1010];cv2.imwrite(R+'quadros/ingrediente-brinco-esmeralda.jpg',np.clip(cv2.resize(e,(1080,1080),interpolation=cv2.INTER_CUBIC),0,255).astype(np.uint8),[1,95])
cv2.imwrite('ear.png',np.clip(C['esmeralda'][450:1170,632:990],0,255).astype(np.uint8))
