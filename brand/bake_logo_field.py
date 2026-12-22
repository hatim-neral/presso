# Bakes the PRESSO logo into shader textures:
#  logo-field.png  R = outside distance, G = inside distance, B = antialiased alpha,
#                  A = liquid-logo style Poisson "bevel" (0 deep inside -> 1 at edge/outside)
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
from scipy.sparse import lil_matrix, csr_matrix, diags
from scipy.sparse.linalg import spsolve

src, outdir = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
a = np.asarray(im).astype(np.float32)
r,g,b = a[...,0],a[...,1],a[...,2]
bg = np.array([a[5,5,0],a[5,5,1],a[5,5,2]])
red = np.array([216,38,30],np.float32)
# project onto bg->red axis for an antialiased coverage value
d = (a - bg) @ (red-bg) / np.dot(red-bg, red-bg)
cov = np.clip(d,0,1)
ys,xs = np.where(cov>0.5)
y0,y1,x0,x1 = ys.min(),ys.max(),xs.min(),xs.max()
print('bg',bg,'bbox',x0,x1,y0,y1, 'aspect',(x1-x0)/(y1-y0))
cov = cov[y0:y1+1, x0:x1+1]

W,H = 3072,1536          # texture size (2:1)
LW = 2100                # logo width in texture px
lh = int(round(LW * cov.shape[0]/cov.shape[1]))
covimg = Image.fromarray((cov*255).astype(np.uint8)).resize((LW,lh), Image.LANCZOS)
alpha = np.zeros((H,W),np.float32)
ox,oy = (W-LW)//2, (H-lh)//2
alpha[oy:oy+lh, ox:ox+LW] = np.asarray(covimg)/255.0
mask = alpha>0.5
dout = ndimage.distance_transform_edt(~mask)
din  = ndimage.distance_transform_edt(mask)
DOUT = LW*0.55   # normalisation for outside distance
DIN  = 90.0      # normalisation for inside distance
R = np.clip(dout/DOUT,0,1); G = np.clip(din/DIN,0,1)

# Poisson bevel (liquid-logo parseLogoImage method), solved directly at 1/4 res
s=4
sm = np.asarray(Image.fromarray((alpha*255).astype(np.uint8)).resize((W//s,H//s), Image.BILINEAR))/255.0>0.5
h,w = sm.shape
interior = sm & ndimage.binary_erosion(sm)
idx = -np.ones(sm.shape,int); n = interior.sum(); idx[interior]=np.arange(n)
A = lil_matrix((n,n)); rhs = np.full(n, 0.01)
yy,xx = np.where(interior)
for k,(y,x) in enumerate(zip(yy,xx)):
    A[k,k]=4
    for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
        j = idx[y+dy,x+dx]
        if j>=0: A[k,j]=-1
u = spsolve(csr_matrix(A), rhs)
U = np.zeros(sm.shape); U[interior]=u; U/=U.max()
U = np.asarray(Image.fromarray((U*65535).astype(np.uint16)).resize((W,H), Image.BICUBIC)).astype(np.float32)/65535
U = np.clip(U,0,1)**2.0
bevel = np.where(mask, 1-U, 1.0)
rgba = np.stack([R,G,alpha,bevel],-1)
Image.fromarray((rgba*255+0.5).astype(np.uint8),'RGBA').save(outdir+'/logo-field.png', optimize=True)
# crisp transparent wordmark for DOM use (red on transparent)
wm = np.zeros((lh,LW,4),np.uint8); wm[...,0]=216; wm[...,1]=38; wm[...,2]=30; wm[...,3]=np.asarray(covimg)
Image.fromarray(wm,'RGBA').save(outdir+'/presso-wordmark.png', optimize=True)
json.dump({'texW':W,'texH':H,'logoW':LW,'logoH':lh,'doutNorm':DOUT,'dinNorm':DIN}, open(outdir+'/logo-field.json','w'))
print('done', lh)
