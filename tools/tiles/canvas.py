import math, random, sys
from PIL import Image, ImageDraw
theme = sys.argv[1]; LIGHT = theme == 'light'
import os
OUT = os.environ.get('OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'sky')); os.makedirs(OUT, exist_ok=True)
T = 16; W, H = int(os.environ.get('W', 480)), 164   # W tiles wide: 480 tiles = 7680px covers screens up to ~5000px wide
# region origins (tiles). Home/blog are centred with >=160 tiles of sky either side so ultra-wide screens never see the edge.
O = {'home': (180, 4), 'work': (300, 4), 'proj': (140, 56), 'blog': (180, 146)}
B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
if LIGHT:
    SKY=['#3B7CA6','#5C9CBB','#86BFCF','#B5DCDD','#D9EEE6']
    TEAL=['#3B7CA6','#3E9A9C','#5FBDA6','#9EDDBF','#D3F0D9']
    VIO=['#4F6FB0','#7A78C0','#A683C4','#D09CCB','#F0C8DA']
    AMB=['#6E94B4','#C0907A','#E09A55','#F2C26B','#FFE9A8']
    STAR=['#FFF7E0']*7+['#FFFFFF','#F6DE9E','#F6DE9E']
    GROUT='#DCEBE4'
    RAMP=['#4A2E3A','#6B2F2F','#A33A2A','#C8643B','#D99A2B','#E9B949','#F6DE9E','#FFF1C9']
    GL=['#9EC3CC','#E0C49A','#E3B86A','#D99A2B']
else:
    SKY=['#0A0F28','#0E1530','#141E40','#1E2D5C','#243670']
    TEAL=['#141E40','#12485A','#1F7A82','#3E8F7A','#7FCDB8']
    VIO=['#2A2150','#3E2766','#55306F','#7A3F86','#B070A8']
    AMB=['#1E2D5C','#5A2A3A','#8E2A1F','#C8643B','#E9B949']
    STAR=['#F3E6C8']*6+['#E9B949','#3E8F7A','#FFF7E0']
    GROUT='#15111A'
    RAMP=['#251E2C','#3A1620','#8E2A1F','#C8643B','#D99A2B','#E9B949','#F3E6C8','#FFF7E0']
    GL=['#251E2C','#3A1620','#8E2A1F','#C8643B']
def vn(seed,sc):
    rnd=random.Random(seed); g={}
    def r(i,j):
        if (i,j) not in g: g[(i,j)]=rnd.random()
        return g[(i,j)]
    def f(x,y):
        x/=sc;y/=sc;i,j=math.floor(x),math.floor(y);fx,fy=x-i,y-j
        sx,sy=fx*fx*(3-2*fx),fy*fy*(3-2*fy)
        a=r(i,j)+(r(i+1,j)-r(i,j))*sx; b=r(i,j+1)+(r(i+1,j+1)-r(i,j+1))*sx
        return a+(b-a)*sy
    return f
S=17 if LIGHT else 4
nA=[vn(S+i,s) for i,s in enumerate((34,17,8,4))]
nH=vn(S+9,80); nD=vn(S+10,6)
def fbm(X,Y):
    return (0.5*nA[0](X,Y)+0.27*nA[1](X,Y)+0.15*nA[2](X,Y)+0.08*nA[3](X,Y))
def sstep(a,b,x):
    t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)
def dith(v,ramp,x,y):
    v=max(0,min(1,v))*(len(ramp)-1); i=int(v); fr=v-i; th=(B[y%4][x%4]+.5)/16
    return ramp[min(i+(1 if fr>th else 0),len(ramp)-1)]
# planet (home region), local coords
CX,CY,R=63.5,21.5,11.5; TILT=0.24; RI,RO=1.32*R,2.15*R; MX,MY,MR=83,36,2.2
L=(-0.62,-0.5,0.6); ln=math.sqrt(sum(c*c for c in L)); L=[c/ln for c in L]
def textmask(x,y): return math.hypot((x-29)/50,(y-24)/38) if LIGHT else math.hypot((x-16)/26,(y-24)/17)
def ring(x,y):
    dx,dy=x-CX,(y-CY)/TILT; d=math.hypot(dx,dy)
    if not(RI<=d<=RO): return None
    t=(d-RI)/(RO-RI); b=0.75*(0.82+0.18*math.cos(2.6*d))*(1-abs(t-0.45)*1.2)
    if 0.58<t<0.66: b*=0.15
    b*=1.25 if dx<0 else 0.85
    return max(0,b)
def planet(x,y,sx):
    X,Y=x+.5,y+.5; bx=x+sx
    dx,dy=X-CX,Y-CY; d=math.hypot(dx,dy); rb=ring(X,Y); front=rb is not None and Y>CY
    if d<R and not front:
        nx,ny=dx/R,dy/R; nz=math.sqrt(max(0,1-nx*nx-ny*ny)); lam=max(0,nx*L[0]+ny*L[1]+nz*L[2])
        band=0.8+0.2*math.cos(ny*9.5+0.6*math.sin(nx*4)); v=(0.06+1.0*lam**1.1)*band
        r2=ring(X,Y-1); r3=ring(X,Y-2)
        if (r2 is not None and r2>0.04 and Y-1>CY) or (r3 is not None and r3>0.04 and Y-2>CY): v*=0.35
        if d>R-1 and lam<0.15: v=0.17
        return dith(v,RAMP,bx,y),'p'
    if rb is not None and rb>0.04 and (front or d>=R): return dith(rb,RAMP[1:],bx,y),'r'
    md=math.hypot(X-MX,Y-MY)
    if md<MR:
        nx,ny=(X-MX)/MR,(Y-MY)/MR; nz=math.sqrt(max(0,1-nx*nx-ny*ny)); lam=max(0,nx*L[0]+ny*L[1]+nz*L[2])
        return dith(0.15+0.75*lam,RAMP[2:],bx,y),'p'
    if d<R+5:
        g=0.32*(1-(d-R)/5)**2
        if g>0.06: return dith(g,GL,bx,y),'g'
    return None
HX,HY=30,9
def comet(x,y,sx):
    X,Y=x+.5,y+.5; bx=x+sx; dx,dy=X-HX,Y-HY; d=math.hypot(dx,dy)
    if d<1.6: return dith(1-0.2*d/1.6,RAMP[5:],bx,y),'p'
    ux,uy=1/math.hypot(1,.22),-.22/math.hypot(1,.22); along=dx*ux+dy*uy; perp=abs(-dx*uy+dy*ux)
    if along>0:
        w=1.2+along*0.09
        if perp<w and along<62:
            v=(1-along/62)**1.3*(1-perp/w)**0.8
            if v>0.05: return dith(v*1.05,(RAMP[:7] if not LIGHT else ['#9EC3CC']+RAMP[2:7]),bx,y),'g'
    if d<4:
        g=0.5*(1-d/4)**2
        if g>0.06: return dith(g,GL+[RAMP[4]],bx,y),'g'
    return None
def sky(x,y,sx):
    X,Y=x+.5,y+.5; bx=x+sx
    band=max(0,1-abs((Y-(78+(X-W/2)*0.13))/16))
    n=fbm(X,Y); dens=sstep(0.44,0.78,n)*(0.55+0.45*nD(X,Y))
    dens=min(1,dens+0.55*band*sstep(0.25,0.7,fbm(X*1.6+50,Y*1.6)))
    hx,hy=bx,y
    h=nH(X,Y)+(B[hy%4][hx%4]+.5)/16*0.16-0.08+ (0.18*band)
    ramp=TEAL if h<0.40 else (VIO if h<0.62 else AMB)
    ox,oy=O['home']; kind='s'
    lx,ly=x-ox,y-oy
    in_home=0<=lx<90 and 0<=ly<44
    tm=textmask(lx,ly)
    b0=(0.12+0.5*(0.55*nA[1](X,Y)+0.45*nA[2](X,Y))) if not LIGHT else (0.05+0.5*(0.55*nA[1](X,Y)+0.45*nA[2](X,Y)))
    base=b0
    lim=1.7 if LIGHT else 1.0
    if tm<lim:  # calm, readable haze behind the home text, feathered out gently
        k=sstep(0.35,lim,tm) if LIGHT else sstep(0.2,1.0,tm)
        dens*=k
        base=(b0+(1.0-b0)*(1-k)) if LIGHT else 0.15*k
    if dens>0.14:
        return dith(0.1+0.9*(dens-0.14)/0.86,ramp,bx,y),'n'
    return dith(base,SKY,bx,y),'s'
def cell(x,y,sx):
    hx,hy=O['home']; lx,ly=x-hx,y-hy
    if 0<=lx<90 and 0<=ly<44:
        r=planet(lx,ly,sx)
        if r: return r
    bx,by=O['blog']; lx,ly=x-bx,y-by
    if 0<=lx<90 and 0<=ly<16:
        r=comet(lx,ly,sx)
        if r: return r
    return sky(x,y,sx)
A=[[cell(x,y,0) for x in range(W)] for y in range(H)]
Bp=[[cell(x,y,1) for x in range(W)] for y in range(H)]
# base PNG
im=Image.new('RGB',(W*T,H*T),GROUT); d=ImageDraw.Draw(im)
for y in range(H):
    for x in range(W):
        d.rectangle((x*T+2,y*T+2,x*T+T-1,y*T+T-1),fill=A[y][x][0])
im=im.convert('P',palette=Image.ADAPTIVE,colors=128)
tag='L' if LIGHT else 'D'
im.save(f'{OUT}/{tag}-space.png',optimize=True)
hd=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W*T} {H*T}" width="{W*T}" height="{H*T}" shape-rendering="crispEdges">'
rng=random.Random(5)
sh=[f'<rect x="{x*T+2}" y="{y*T+2}" width="14" height="14" fill="{Bp[y][x][0]}"/>' for y in range(H) for x in range(W) if Bp[y][x][0]!=A[y][x][0] and (A[y][x][1] in 'prg' or (A[y][x][1]=='n' and rng.random()<0.2))]
NSH,NST=4,3
def split(items,n,name):
    # each group blinks on its own clock, so the sky shimmers instead of flipping all at once
    gs=[[] for _ in range(n)]
    for it in items: gs[rng.randrange(n)].append(it)
    for i,g in enumerate(gs): open(f'{OUT}/{tag}-{name}{i}.svg','w').write(hd+''.join(g)+'</svg>')
split(sh,NSH,'shim')
hx,hy=O['home']; bx,by=O['blog']
st=[]
for y in range(H):
    for x in range(W):
        if A[y][x][1] in 'sn':
            lx,ly=x-hx,y-hy
            if textmask(lx,ly)<(1.7 if LIGHT else 1.05): continue
            p=0.030 if A[y][x][1]=='s' else 0.012
            if rng.random()<p: st.append((x,y,rng.choice(STAR)))
cr=[]
for _ in range(70):
    cx,cy=rng.randrange(3,W-3),rng.randrange(3,H-3)
    lx,ly=cx-hx,cy-hy
    if textmask(lx,ly)<(1.7 if LIGHT else 1.3): continue
    if A[cy][cx][1] not in 'sn': continue
    c0='#FFFFFF' if LIGHT else '#FFF7E0'
    cr.append((cx,cy,c0))
    for ddx,ddy in [(1,0),(-1,0),(0,1),(0,-1)]: cr.append((cx+ddx,cy+ddy,'#F3E6C8' if not LIGHT else '#E9F5EE'))
split([f'<rect x="{x*T+2}" y="{y*T+2}" width="14" height="14" fill="{c}"/>' for x,y,c in st+cr],NST,'stars')
print(theme,len(sh),len(st),len(cr))
