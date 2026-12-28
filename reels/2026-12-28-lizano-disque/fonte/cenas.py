import cv2,numpy as np
light={2:('brinco-gota','De0OZXspyL3',512),4:('brinco-coracao-cravejado','Del9o7NJn7Q',428),6:('brinco-laco','DemTXKzJKa-',428),8:('brinco-borboleta','De0PGV-pZ5e',428),0:('brinco-oval','DemekfuJMS-',428)}
for k,(a,b,y0) in light.items():
    v=cv2.imread(f'v/{a}.webp');p=cv2.imread(f'p/{b}.jpg').astype(np.float32);V=cv2.resize(v,(1080,1935),interpolation=cv2.INTER_LANCZOS4)
    t=p[200:880,200:880].astype(np.uint8);r=cv2.matchTemplate(V[y0-10+200:y0+10+880,190:890],t,cv2.TM_CCOEFF_NORMED);_,m,_,l=cv2.minMaxLoc(r);y=y0-10+l[1];x=l[0]-10
    V=V.astype(np.float32);g=cv2.GaussianBlur(V,(0,0),1.2);V=V+.35*(V-g)
    M=np.float32([[1,0,x],[0,1,y]]);P=cv2.warpAffine(p,M,(1080,1935),borderMode=cv2.BORDER_REPLICATE)
    yy=np.arange(1935)[:,None,None];w=np.clip(np.minimum(yy-y-6,y+1074-yy)/90,0,1);w=w*w*(3-2*w)
    dif=(P-V)[y+100:y+980].mean((0,1));o=np.clip(P*w+(V+dif)*(1-w),0,255)[7:1927]
    print(k,m,x,y,dif);cv2.imwrite(f'sc/{k}.jpg',o,[1,95])
# Floresça: (arquivo, escala, topo)
dark={1:('DhSr7MCJb5N',1.2,-0),3:('DhbLfvtJ53x',1.12,150),5:('DhX_HovJh7u',1.12,200),7:('DhSsUbgJNIy',1.12,250),9:('Dhc_CNcJBB7',1.12,250)}
for k,(b,s,top) in dark.items():
    p=cv2.imread(f'p/{b}.jpg')[:, :1070]
    p=cv2.resize(p,None,fx=s,fy=s,interpolation=cv2.INTER_LANCZOS4);h,w=p.shape[:2];x=(w-1080)//2;p=p[:,x:x+1080].astype(np.float32)
    cut=int((1130 if False else 1)*{1:865,3:890,5:890,7:855,9:865}[k]*s)
    o=np.zeros((1920,1080,3),np.float32)
    a=p[:cut]
    # estende: cor da linha de borda bem desfocada, com queda suave
    def ext(row,n,to,pw):
        r=cv2.GaussianBlur(np.repeat(row[None],3,0),(0,0),60)[1];t=np.linspace(0,1,n)[:,None,None]**pw
        return r[None]*(1-t)+np.float32(to)*t
    bg=np.zeros_like(o);e=top+cut
    bot=ext(a[-30:].mean(0),1920-e+120,(14,20,6),.9);bg[e-120:]=bot
    if top>0:
        tp=ext(a[4:30].mean(0),top+90,(30,14,8),.9)[::-1];bg[:top+90]=tp
    o[:]=bg;yy=np.arange(1920)[:,None,None].astype(np.float32)
    m=np.clip((e-yy)/110,0,1)
    if top>0:m=np.minimum(m,np.clip((yy-top-3)/70,0,1))
    m=m*m*(3-2*m);full=np.zeros_like(o);full[top:e]=a;o=full*m+bg*(1-m)
    o+=np.random.default_rng(1).normal(0,1.3,(1920,1080,1));cv2.imwrite(f'sc/{k}.jpg',np.clip(o,0,255),[1,95])
o=np.hstack([cv2.resize(cv2.imread(f'sc/{k}.jpg'),(270,480),interpolation=3) for k in range(5)]);q=np.hstack([cv2.resize(cv2.imread(f'sc/{k}.jpg'),(270,480),interpolation=3) for k in range(5,10)]);cv2.imwrite('l.jpg',np.vstack([o,q]))
