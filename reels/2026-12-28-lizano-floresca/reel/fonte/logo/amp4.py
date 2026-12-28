# amplia 4x cada imagem de in/ -> up/ (Real-ESRGAN). python amp4.py i n
import torch,cv2,sys,os,glob
from torch import nn
import torch.nn.functional as Fn
torch.set_num_threads(2)
class N(nn.Module):
    def __init__(s):
        super().__init__();b=[nn.Conv2d(3,64,3,1,1),nn.PReLU(64)]
        for _ in range(32):b+=[nn.Conv2d(64,64,3,1,1),nn.PReLU(64)]
        s.body=nn.ModuleList(b+[nn.Conv2d(64,48,3,1,1)])
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return Fn.pixel_shuffle(o,4)+Fn.interpolate(x,scale_factor=4,mode='nearest')
n=N();sd=torch.load('../ltx/m/x4v3.pth',weights_only=True,map_location='cpu');n.load_state_dict(sd.get('params',sd));n.eval();os.makedirs('up',exist_ok=True)
for f in sorted(glob.glob('in/*.png'))[int(sys.argv[1])::int(sys.argv[2])]:
    i=cv2.imread(f);x=torch.from_numpy(i[...,::-1].copy()).permute(2,0,1)[None].float()/255
    with torch.no_grad():y=n(x)[0].clamp(0,1)
    y=(y.permute(1,2,0).numpy()[...,::-1]*255).round().astype('uint8');b=cv2.resize(i,(y.shape[1],y.shape[0]),interpolation=cv2.INTER_CUBIC)
    cv2.imwrite('up/'+os.path.basename(f),cv2.addWeighted(y,.7,b,.3,0))
