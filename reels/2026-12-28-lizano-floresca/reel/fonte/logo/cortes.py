import cv2,glob
U='/root/.claude/uploads/77af2ece-63a9-5d3a-88fb-f5b6af910fb9/'
# nome: foto, centro x, centro y (em 1280x1600), largura do recorte 9:16
C=dict(esm1=('db16',430,560,430),esm2=('db16',860,760,430),flor1=('f801',430,790,500),flor2=('f801',860,800,330),folha=('89f3',470,800,480),crav=('2f18',470,800,420),arv=('5e22',645,930,440),quatro=('753c',470,860,480),argo=('fb96',460,820,430),ramo=('f7aa',420,800,430),borb=('b1a9',640,1050,470),cris=('390b',900,850,440),tudo_esm=('db16',640,800,800))
for k,(f,x,y,w) in C.items():
    i=cv2.imread(glob.glob(U+f+'*')[0]);h=round(w*16/9);x0=max(0,min(1280-w,x-w//2));y0=max(0,min(1310-h,y-h//2)) if h<1300 else 0;cv2.imwrite(f'in/{k}.png',i[y0:y0+h,x0:x0+w])
cv2.imwrite('in/logo.png',cv2.imread('../liz/logo.jpg'))
i=cv2.imread('../flow/f/p/esmeralda.jpg');cv2.imwrite('in/peca.png',i[400:1320,60:560])
