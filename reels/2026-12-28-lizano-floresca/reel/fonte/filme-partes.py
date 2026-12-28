# separa cada joia em pedaços reais (folha, pedra, pétala, borboleta). Saída: <peça>-l.png (rótulo no R) e partes.json (âncora e centro)
import cv2,numpy as np,json,sys
D='/home/user/BaronesLabs/reels/2026-12-28-lizano-floresca/reel/fonte/p/';O=sys.argv[1]
Y,X=np.mgrid[:1920,:1080].astype(np.float32);J={}
el=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def ld(k):f=cv2.imread(D+k+'.jpg');m=cv2.imread(D+k+'-m.png');return f,m[...,1]>40
def fill(k,a):
    if k!='esmeralda':return a
    b=a.astype(np.uint8);c,h=cv2.findContours(b,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    for i,x in enumerate(c):
        if h[0][i][3]>=0 and x[:,0,1].min()>860:cv2.drawContours(b,[x],-1,1,-1)
    return b>0
GOTAS=[[(379,846),(396,846),(411,895),(430,964),(446,1026),(449,1095),(444,1151),(424,1220),(408,1242),(371,1259),(330,1264),(299,1251),(264,1226),(258,1086),(267,1032),(296,954),(333,895),(361,857)],[(696,864),(711,867),(742,907),(780,957),(805,1014),(833,1095),(817,1251),(796,1271),(749,1287),(711,1281),(677,1257),(658,1236),(639,1176),(635,1095),(642,1014),(671,914)]]
def limpa(k,f,a): # tira o fundo escuro que ficou preso entre as folhas e pétalas
    f=f.astype(np.float32);b,g,r=cv2.split(f);dl=cv2.dilate(a.astype(np.uint8),el(9))
    v=np.maximum(r-(48 if k=='flor' else 52),np.maximum(g-b*.98,0)*2.2+g-70);v=np.maximum(v,(r-g)*3-24 if k=='flor' else v)
    K=((v>0)&(dl>0)).astype(np.uint8);K=cv2.morphologyEx(K,cv2.MORPH_CLOSE,el(7 if k=='flor' else 5))
    c,h=cv2.findContours(K,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    for i,x in enumerate(c):
        if h[0][i][3]>=0 and cv2.contourArea(x)<(260 if k=='flor' else 150):cv2.drawContours(K,[x],-1,1,-1)
        if h[0][i][3]<0 and cv2.contourArea(x)<40:cv2.drawContours(K,[x],-1,0,-1)
    if k=='esmeralda': # gotas: contorno convexo da pedra
        for q in GOTAS:cv2.fillPoly(K,[np.array(q,np.int32)],1)
    return np.clip(cv2.GaussianBlur(K.astype(np.float32),(0,0),1.0)*255,0,255).astype(np.uint8)
def save(k,L,an,extra={}):
    f,a=ld(k);a=fill(k,a);L=np.where(cv2.dilate(a.astype(np.uint8),el(9))>0 if k=='esmeralda' else a,L,0).astype(np.uint8);P=[]
    for i,(ax,ay) in enumerate(an,1):
        y,x=np.nonzero(L==i)
        if len(x)<30:P.append(None);continue
        P.append(dict(b=[int(x.min())-2,int(y.min())-2,int(x.max()-x.min())+5,int(y.max()-y.min())+5],a=[round(float(ax)),round(float(ay))],c=[round(float(x.mean())),round(float(y.mean()))]))
    J[k]=dict(p=P,**extra);m=cv2.imread(D+k+'-m.png')[...,1];m=limpa(k,f,a) if k in('esmeralda','flor') else m;cv2.imwrite(O+f'/{k}-l.png',np.dstack([L*0,m,L]))
    c=np.random.default_rng(2).integers(70,255,(256,3));c[0]=0;return cv2.resize((c[L]*.6+f*.4).astype(np.uint8),(260,462))
V=[]
# folhinhas
c=np.array([(50,320),(55,358),(72,395),(98,427),(134,449),(178,463),(225,462),(268,443),(301,423),(324,390),(343,348),(347,313)])*2.7
L=np.zeros((1920,1080));[L.__setitem__(np.hypot(X-x,Y-y)<36,i) for i,(x,y) in enumerate(c,1)];V.append(save('folhinhas',L,c-[0,22]))
# ramos: 48 setores
f,a=ld('ramos');y,x=np.nonzero(a);cx,cy=(x.min()+x.max())/2,(y.min()+y.max())/2;n=48;t=((np.arctan2(X-cx,-(Y-cy))/(2*np.pi))%1*n).astype(int)+1;V.append(save('ramos',t,[(X[a&(t==i)].mean(),Y[a&(t==i)].mean()) for i in range(1,n+1)]))
def sect(k,hubs,angs,split,rc=0,ylim=None):
    L=np.zeros((1920,1080),int);an=[];j=0
    for h,(hx,hy) in enumerate(hubs):
        side=(X<split) if h==0 else (X>=split);A=np.degrees(np.arctan2(Y-hy,X-hx));A=A if h==0 or angs[1] is not None else 180-A
        q=angs[h] if angs[1] is not None else angs[0];d=np.stack([np.abs((A-z+180)%360-180) for z in q]);w=d.argmin(0);R=np.hypot(X-hx,Y-hy)
        for i in range(len(q)):
            m=side&(w==i)&(R>=rc)
            if ylim:m&=Y<ylim
            j+=1;L[m]=j;an.append((hx,hy))
        if rc:j+=1;L[side&(R<rc)]=j;an.append((hx,hy))
        if ylim:j+=1;L[side&(Y>=ylim)]=j;an.append((hx,ylim))
    return save(k,L,an)
V.append(sect('quatro',[(353,705),(722,705)],[[-95,200,125,68],None],538))
q=[13+45*i for i in range(8)];V.append(sect('flor',[(320,853),(765,853)],[q,q],541,74))
V.append(sect('esmeralda',[(378,800),(702,800)],[[-150,-118,-88,-55,-20,180],None],543,0,838))
# cristais e pedras da argola
f,a=ld('cristais');b=a.astype(np.uint8);c=cv2.morphologyEx(b,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(13,13)));n,l,s,ce=cv2.connectedComponentsWithStats(c);L=np.zeros_like(l);an=[]
for i in range(1,n):
    if s[i,4]>=120 and not(ce[i][1]<470 and 380<ce[i][0]<570):an.append(ce[i]);L[l==i]=len(an)
for _ in range(6):L=np.where((L==0)&a,cv2.dilate(L.astype(np.float32),np.ones((3,3))).astype(int),L)
V.append(save('cristais',L,an))
f,a=ld('argola');L=np.zeros((1920,1080),int);an=[]
for cx,cy in((319,918),(763,922)):
    m=a&(np.hypot(X-cx,Y-cy)<156)&(Y>cy-90);p=np.stack([X[m],Y[m]],1);_,lb,ce=cv2.kmeans(p,24,None,(3,60,.1),4,cv2.KMEANS_PP_CENTERS);L[m]=lb.ravel()+1+len(an);an+=list(ce)
V.append(save('argola',L,an))
L=np.zeros((1920,1080),int);an=[]
for i,(x,y,r) in enumerate(((111,449,46),(200,493,52),(287,449,46)),1):L[(np.hypot(X-x*2.7,Y-y*2.7)<r*2.7)&(L==0)]=i
for x0,x1,y0,y1 in((150,243,1080,1198),(324,420,1268,1340),(380,440,1318,1345),(440,466,1335,1353),(640,700,1318,1345),(612,640,1335,1353),(690,757,1268,1335),(838,930,1080,1197)):L[y0:y1,x0:x1]=0 # corrente fica parada
V.append(save('borboletas',L,[(108*2.7,453*2.7),(200*2.7,497*2.7),(291*2.7,453*2.7)]))
json.dump(J,open(O+'/partes.json','w'),separators=(',',':'));cv2.imwrite(O+'/a.jpg',np.hstack(V));print({k:len(v['p']) for k,v in J.items()})
