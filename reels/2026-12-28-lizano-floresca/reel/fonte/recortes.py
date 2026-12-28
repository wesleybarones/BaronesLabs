# Gera, para cada peça, a foto 1080x1920 e um mapa: R=ordem de crescimento, G=recorte da joia, B=recorte suave. E pontos para poeira e brilhos.
import cv2,numpy as np,json,os,sys
from concurrent.futures import ThreadPoolExecutor
D=os.path.dirname(os.path.abspath(__file__))+'/';Q=D+'../../quadros/'
S=dict(arvore=2,vazadas=3,folhinhas=4,ramos=5,quatro=6,cristais=7,argola=8,cravejadas=9,trevos=10,flor=11,borboletas=12,esmeralda=13)
sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def one(it):
    k,n=it;f=cv2.imread(Q+f'cena-{n:02d}-fim.jpg').astype(np.float32);e=cv2.imread(Q+f'cena-{n:02d}-inicio.jpg').astype(np.float32)
    d=f-cv2.GaussianBlur(e,(0,0),20);w=(f[...,2]-f[...,0])*1.2;gr=f[...,1]-f[...,2]-28
    v=np.maximum(d.max(2)-34,w-12)
    if k=='esmeralda':v=np.maximum(v,gr*1.3)
    m=(v>14).astype(np.uint8)
    nn,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=8);keep=np.zeros(nn,bool);keep[1:]=st[1:,4]>60;m=keep[lab].astype(np.uint8)
    if k in('esmeralda','flor','quatro','trevos'):
        m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,((55,55) if k in('esmeralda','flor') else (9,9))))
    if k in('esmeralda','flor'):
        c,h=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
        for i,x in enumerate(c):
            if h[0][i][3]>=0 and cv2.contourArea(x)<(60000 if k=='esmeralda' else 2500) and f[...,1][m*0+cv2.drawContours(np.zeros_like(m),[x],-1,1,-1)>0].mean()>45:cv2.drawContours(m,[x],-1,1,-1)
    a=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.1)
    soft=np.clip(cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61))).astype(np.float32),(0,0),17),0,1)
    ys,xs=np.nonzero(m);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();cx,cy=(x0+x1)/2,(y0+y1)/2
    Y,X=np.mgrid[:1920,:1080].astype(np.float32);l=X<cx
    ang=np.abs(np.arctan2(X-cx,-(Y-cy)))/np.pi
    if k=='arvore':g=np.hypot(X-cx,Y-y1)
    elif k in('vazadas','esmeralda'):g=(Y-y0)+.25*np.abs(np.abs(X-cx)-(x1-x0)/4)
    elif k in('folhinhas','cristais','borboletas'):g=ang
    elif k=='ramos':g=(np.arctan2(X-cx,-(Y-cy))/(2*np.pi))%1
    elif k=='trevos':g=(np.arctan2(X-cx,-(Y-cy))/(2*np.pi))%1
    elif k=='argola':g=y1-Y
    elif k=='cravejadas':g=X+.35*Y
    elif k=='quatro':g=np.hypot(np.abs(X-cx)-(x1-x0)*.24,Y-(y0+(y1-y0)*.36))
    elif k=='flor':g=np.hypot(np.abs(X-cx)-(x1-x0)*.27,Y-cy)
    s=g[m>0];lo,hi=np.percentile(s,[.2,99.8]);g=np.clip((g-lo)/(hi-lo),0,1)
    rng=np.random.default_rng(n);no=cv2.GaussianBlur(rng.normal(0,1,g.shape).astype(np.float32),(0,0),14);g=np.clip(g*.92+.04+no/no.std()*.018,0,1)
    cv2.imwrite(D+f'p/{k}.jpg',f,[1,94]);cv2.imwrite(D+f'p/{k}-m.png',np.dstack([soft*255,a*255,g*255]).astype(np.uint8))
    i=rng.choice(len(xs),260);L=cv2.GaussianBlur(f.min(2),(0,0),1.5)*m;br=[]
    LL=L.copy()
    for _ in range(9):
        y,x=np.unravel_index(LL.argmax(),LL.shape);br.append([int(x),int(y),round(float(g[y,x]),3)]);cv2.circle(LL,(int(x),int(y)),70,0,-1)
    return k,dict(box=[int(x0),int(y0),int(x1),int(y1)],p=[[int(xs[j]),int(ys[j]),round(float(g[ys[j],xs[j]]),3)] for j in i],b=br),np.hstack([cv2.resize(f,(216,384)),cv2.cvtColor(cv2.resize((a*255).astype(np.uint8),(216,384)),8),])
with ThreadPoolExecutor(4) as ex:R=list(ex.map(one,S.items()))
json.dump({k:v for k,v,_ in R},open(D+'p/pontos.json','w'),separators=(',',':'))
if len(sys.argv)>1:cv2.imwrite(sys.argv[1],np.vstack([np.hstack([r[2] for r in R[:6]]),np.hstack([r[2] for r in R[6:]])]))
