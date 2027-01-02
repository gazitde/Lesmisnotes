import sys; sys.path.insert(0,'/home/user/work/art'); sys.path.insert(0,'/home/user/work/games/door/art')
import cast, kit
from guests import *
def fringe(h,col,n=34,r=.05,seed=3,lo=1.25,hi=1.95,ph0=.95):
    rr=random.Random(seed); M=mat(col,.5,bump=.3,scale=26,sheen=.35)
    for L in range(2):
        for i in range(n):
            ph=ph0+(2*math.pi-2*ph0)*(i+rr.random()*.7)/n
            if ph>math.pi: ph-=2*math.pi
            pts=[h.surf(lo+(hi-lo)*k/5+.05*L,ph+.05*math.sin(k+i),.03+.03*L) for k in range(6)]
            h.add(tube(pts,[r*.5,r,r*1.15,r*1.1,r*.8,r*.25],M,res=3))
def cap_(h,col,s=1,frill=True,z=.26):
    W=linen(col); P=[ell((0,.10,z),(.50*s,.50*s,.38*s)),ell((0,.40,.05),(.30*s,.22*s,.28*s))]
    if frill:
        for a in range(19):
            t=-2.0+4.0*a/18; P.append(ell((.50*s*math.sin(t),.06-.46*s*math.cos(t),z-.02+.16*math.cos(t)),(.085,.075,.07)))
    h.add(sculpt(P,W,.018,2))
def bonnet(h,col,rib):
    W=wool(col); h.add(sculpt([ell((0,.16,.20),(.52,.46,.46))],W,.02,2)); h.add(lathe_at([(.50,.0),(.60,.20),(.66,.34),(.62,.34),(.52,.1)],(0,.02,.16),(1.15,0,0),W,1,1)); 
def chefcap(h,s=1):
    W=linen('#f4eee0'); b=lathe([(.46*s,0),(.47*s,.12),(.46*s,.22)],1,1.06,m=W,seg=60); b.matrix_world=Matrix.Translation((0,.06,.30)); h.add(b); h.add(sculpt([ell((.03,.08,.66),(.58*s,.56*s,.20)),ell((.20,-.1,.72),(.3,.3,.15)),ell((-.22,.15,.72),(.3,.3,.15))],W,.02,2))
def apron(C='#efe7d6',z1=1.72,r=.60):
    P=smoothprof([(r+.10,.42),(r+.05,1.0),(r-.02,1.48),(r-.04,z1)]);V=[];F=[];sg=30
    for r_,z in P:
        for s in range(sg+1): a=-math.pi/2+(-.85+1.7*s/sg); V.append((r_*1.02*math.cos(a),r_*.88*math.sin(a),z))
    for i in range(len(P)-1):
        for s in range(sg): F.append((i*(sg+1)+s,i*(sg+1)+s+1,(i+1)*(sg+1)+s+1,(i+1)*(sg+1)+s))
    mesh('ap',V,F,linen(C)).modifiers.new('s','SOLIDIFY').thickness=.03
def woman(C,S,Sd,sk,w=.86,sleeve=None,hold=False,wide=1.0):
    boots(.2,mat('#2f2420',.5)); skirt(linen(C) if C[0]=='#' else C,w=w); lathe([(.34*wide,1.74),(.42*wide,2.0),(.47*wide,2.22),(.38*wide,2.42),(.18,2.52)],1,.78,m=linen(C))
    if S: shell([(.70*wide,1.72),(.66*wide,1.95),(.60*wide,2.2),(.42,2.42),(.22,2.52)],1.02,.90,lambda z:.34-.10*(z-1.7),wool(S),fold=.03,folds=8,edge=wool(Sd))
    A=wool(sleeve or S or C); W=linen('#efe7d6')
    if hold: arm((-.45*wide,0,2.24),(-.66*wide,-.22,1.74),(-.18,-.66,1.70),A,(.16,.14,.11),W,sk,.088,'grip'); arm((.45*wide,0,2.24),(.66*wide,-.22,1.74),(.20,-.66,1.66),A,(.16,.14,.11),W,sk,.088,'grip')
    else: arm((-.45*wide,0,2.24),(-.66*wide,-.22,1.76),(-.10,-.64,1.72),A,(.16,.14,.11),W,sk,.088); arm((.45*wide,0,2.24),(.66*wide,-.22,1.76),(.10,-.66,1.68),A,(.16,.14,.11),W,sk,.088)
def blush(h,c='#d9706a',s=1):
    for k in(-1,1): h.add(ell((k*.24,-h.d*.80,-.10),(.085*s,.05,.065*s),mat(c,.7,bump=0)))
def moust(h,col,w=1):
    M=mat(col,.55,bump=.3,scale=26); y=-h.d*.8-.075
    for k in(-1,1):
        for j in range(3): h.add(tube([(.012*k,y-.02,-.175-.018*j),(k*.10*w,y-.005,-.20-.02*j),(k*(.22-.02*j)*w,y+.10,-.22-.03*j)],[.030,.040,.010],M,res=3))
def hand_stick(x,y,top,col='#5a3b22',r=.04): tube([(x,y,.03),(x+.02,y,top*.5),(x-.01,y,top)],r,mat(col,.7,bump=.6,scale=14)); ell((x-.01,y,top),(r*1.7,r*1.7,r*1.5),mat(col,.7,bump=.6,scale=14))
def valjean2():
    keep=cast.candlestick; cast.candlestick=lambda *a,**k:hand_stick(-.66,-.90,2.25,r=.05)
    try: d=cast.valjean()
    finally: cast.candlestick=keep
    return d
def cosette2():
    sk='#eec2a4'; C=linen('#7d7260'); D=linen('#5f5646')
    for k in(-1,1): tube([(k*.14,.0,.6),(k*.15,0,.3),(k*.15,0,.12)],.075,mat(sk,.55,.25,bump=.05,scale=90)); box((k*.16,-.06,.06),(.18,.36,.12),mat('#8a6a45',.8,bump=.4),bev=.05)
    lathe([(.52,.38),(.47,.7),(.36,1.1),(.28,1.42)],1,.9,m=C,fold=.08,folds=6,foldfrom=1.3); lathe([(.28,1.38),(.31,1.6),(.33,1.76),(.24,1.9),(.13,1.98)],1,.78,m=C); box((.16,-.44,.72),(.20,.03,.20),linen('#9a5a44'),(.13,.2,.3),.01)
    arm((-.32,0,1.74),(-.50,-.10,1.36),(-.16,-.46,1.10),C,(.115,.10,.085),None,sk,.075,'grip'); arm((.32,0,1.74),(.50,-.10,1.36),(.16,-.46,1.10),C,(.115,.10,.085),None,sk,.075,'grip')
    W=mat('#7a5230',.7,bump=.5,scale=12); I=mat('#3a3d40',.4,metal=1); lathe([(.27,0),(.33,.62),(.30,.62),(.25,.05),(0,.05)],loc=(0,-.66,.14),m=W,seg=40)
    for z in(.14,.48): lathe([(.275+.1*z,z-.03),(.30+.095*z,z),(.28+.1*z,z+.03)],loc=(0,-.66,.14),m=I,seg=40,cap=False)
    tube([(-.32,-.66,.76),(-.20,-.64,1.06),(0,-.62,1.12),(.20,-.64,1.06),(.32,-.66,.76)],.022,I); ell((0,-.66,.70),(.28,.28,.02),mat('#2f4a5a',.05,bump=.1,coat=1))
    h=Head((0,-.02,2.42),.42,.43,.48,sk,jaw=.80,nose=(.045,.08,.07),rot=(.14,-.05,.10),neck=.10); h.eyes(x=.165,z=.02,r=.062,brow='#6b4126',tilt=.34,browr=.02,browz=.155); h.mouth(.07,-.235,-.008,'#b4605a',.015)
    h.hair('#7a4a2a',48,front=.9,frontlen=.85,t1=1.75,r=.055,hang=.42,wave=.9,flick=.8,jit=.25,seed=14); h.place(); return dict(small=1)
def joly():
    sk='#f0cfb8'; coatman('#6f8763','#4f6446','#d9c9a0','#8a8068',.95,tie='#e9e4da'); armsm('#6f8763','#4f6446',sk,((-.74,-.18,1.66),(-.52,-.62,1.98)),DOWN,.96)
    S=wool('#b98a3f'); tube([(-.32,-.1,2.62),(-.16,-.36,2.54),(.10,-.40,2.52),(.32,-.14,2.62),(.14,.24,2.68),(-.18,.24,2.68),(-.34,-.06,2.64),(-.1,-.38,2.60)],.12,S); tube([(.12,-.42,2.5),(.20,-.54,2.1),(.16,-.56,1.66)],[.09,.11,.10],S)
    lathe_at([(0,0),(.15,.0),(.17,.03),(.15,.05),(0,.04)],(-.52,-.74,2.28),(1.5,0,0),mat('#c9a154',.3,metal=1,bump=0)); ell((-.52,-.80,2.28),(.14,.012,.14),mat('#dfe8ee',.06,metal=1,bump=0)); tube([(-.52,-.74,1.9),(-.52,-.74,2.12)],.025,gold())
    h=Head((0,-.02,3.10),.40,.43,.52,sk,jaw=.80,nose=(.06,.12,.09),rot=(.06,.10,-.10),neck=.15); h.eyes(r=.05,brow='#8a5a30',tilt=.30,browr=.026); h.mouth(.08,-.26,-.01,'#b0564f',.014); h.add(ell((0,-.60,-.07),(.05,.03,.045),mat('#d9736a',.6,bump=0)))
    h.hair('#a5703c',50,front=1.0,frontlen=.9,t1=1.66,r=.06,wave=.5,sweep=-.5,seed=81); h.place(); return {}
def feuilly():
    sk='#dba683'; coatman('#4f6f92','#3a5573','#c9bb98','#6b6250',1.0,tail=.95,tie='#8f3b2a',boot=mat('#4a3626',.7,bump=.4)); armsm('#4f6f92','#3a5573',sk,DOWNL,((.80,-.16,1.66),(.50,-.62,1.90)),1.0,None,'grip')
    c=Vector((.50,-.78,1.86)); cols=['#d9534a','#f0e2c0','#4f8a8a']
    for i in range(13): a=-1.0+2.0*i/12; box(c+Vector((.34*math.sin(a),-.004*i,.34*math.cos(a))),(.10,.008,.62),mat(cols[i%3],.6,bump=.05),(0,a,0),.003)
    h=Head((0,-.02,3.08),.42,.44,.52,sk,jaw=.86,nose=(.07,.12,.10),rot=(.03,-.06,.14),neck=.17); h.eyes(r=.05,brow='#5f4426',tilt=.06,browr=.03); h.mouth(.11,-.26,.035,'#9a5044',.015)
    h.hair('#7a5a34',46,front=1.15,frontlen=.6,t1=1.62,r=.055,sweep=.3,seed=82); K=wool('#5a4a36'); h.add(sculpt([ell((.02,.08,.44),(.56,.56,.24),rot=(-.05,.06,0)),ell((0,-.46,.36),(.32,.18,.04),rot=(.22,0,0))],K,.018,3)); h.place(); return {}
def bossuet():
    sk='#e6b090'; coatman('#7a5f86','#584263','#c9a55a','#7d745f',1.02,tail=.6,tie='#4f7f6f'); armsm('#7a5f86','#584263',sk,((-.90,-.10,1.80),(-.74,-.44,2.10)),((.90,-.10,1.80),(.74,-.44,2.10)),1.02,None,None)
    box((.30,-.56,1.25),(.18,.03,.20),linen('#c08b3f'),(.0,0,.3),.01)
    h=Head((0,-.03,3.06),.45,.46,.52,sk,jaw=.90,nose=(.08,.13,.11),rot=(-.02,.12,.10),neck=.18); h.eyes(r=.052,brow='#4a3020',tilt=.26,browr=.032,browz=.15); h.mouth(.17,-.245,.08,'#8c332e',.02)
    fringe(h,'#5a3a24',30,.055); h.place(); return {}
def prouvaire():
    sk='#efc8ac'; coatman('#8a6a8c','#654a68','#e0d2b0','#9a8f78',.92,tail=.5,tie='#d98a9a'); armsm('#8a6a8c','#654a68',sk,((-.72,-.18,1.64),(-.30,-.64,1.72)),((.72,-.18,1.64),(.30,-.64,1.66)),.92,'grip','grip')
    T=mat('#b5653a',.8,bump=.2); lathe([(0,0),(.13,0),(.19,.26),(.21,.26),(.21,.32),(0,.30)],loc=(0,-.84,1.54),m=T,seg=40); L=mat('#4f7a45',.6)
    for i in range(7):
        a=i*2.4; x,y=.17*math.cos(a),.10*math.sin(a); tube([(0,-.84,1.84),(x*.5,-.84+y*.5,2.0),(x,-.84+y,2.14+.03*(i%3))],.014,L); ell((x,-.86+y,2.18+.03*(i%3)),(.065,.05,.06),mat(['#e9e4f4','#d98ac0','#8f9fe0'][i%3],.5,bump=.05))
    h=Head((0,-.02,3.04),.39,.42,.51,sk,jaw=.76,nose=(.052,.10,.085),rot=(.12,.08,.14),neck=.135); h.eyes(x=.15,r=.054,brow='#a8702f',tilt=.28,browr=.022); h.mouth(.075,-.255,.02,'#b4605a',.014); blush(h)
    h.hair('#c2843f',54,front=.9,frontlen=.9,t1=1.8,r=.058,hang=.36,wave=.7,seed=84); h.place(); return {}
def bahorel():
    sk='#d9a07e'; coatman('#2f3a58','#1e2740','#c4202f','#5b5247',1.14,tail=.6,tie='#efe4c8'); armsm('#2f3a58','#1e2740',sk,((-1.0,-.05,1.74),(-.60,-.48,1.52)),((1.0,-.05,1.74),(.60,-.48,1.52)),1.12,'grip','grip')
    buttons([(0,-.47,1.5+.2*i) for i in range(4)])
    h=Head((0,-.03,3.12),.47,.47,.53,sk,jaw=.96,nose=(.09,.13,.12),rot=(-.03,-.08,-.14),neck=.22); h.eyes(r=.048,brow='#1f1712',tilt=-.22,browr=.040); h.mouth(.16,-.26,.05,'#8c332e',.018)
    h.hair('#2a1c14',52,front=1.05,frontlen=.8,t1=1.7,r=.07,wave=1.1,flick=1.6,jit=.3,seed=85); brim_hat(h,.44,.62,.50,mat('#3a3f4a',.5,sheen=.5,bump=.15),mat('#c4202f',.5),z=.38,tilt=.20,curl=.05,taper=.95); h.place(); return {}
def combeferre():
    sk='#e2b08e'; coatman('#5f5a3f','#454029','#d2c6a4','#6b6658',.98,tie='#efe7d6'); armsm('#5f5a3f','#454029',sk,((-.74,-.18,1.62),(-.24,-.68,1.72)),((.76,-.14,1.66),(.56,-.46,2.02)),.98,'grip',None)
    box((-.20,-.84,1.84),(.52,.06,.40),mat('#31566b',.5,bump=.2),(-.5,0,.06)); box((-.20,-.86,1.865),(.48,.05,.36),linen('#f4ead2'),(-.5,0,.06),.005)
    h=Head((0,-.02,3.08),.41,.44,.54,sk,jaw=.82,nose=(.062,.125,.11),rot=(.06,-.05,.08),neck=.16); h.eyes(r=.048,brow='#4a3222',tilt=.10,browr=.028); h.mouth(.11,-.27,.03,'#a0524a',.014)
    h.hair('#5f4128',50,front=1.2,frontlen=.5,t1=1.64,r=.056,sweep=.55,wave=.25,seed=86); h.place(); return {}
def tholomyes():
    sk='#dfa98b'; coatman('#2f7480','#1f525c','#e0ae3a','#cbbd9c',1.04,tail=.6,tie='#d6485a',boot=mat('#1c1718',.25,coat=.6)); armsm('#2f7480','#1f525c',sk,((-.90,-.10,1.86),(-.84,-.36,2.34)),((.90,0,1.66),(.52,-.44,1.50)),1.04,None,'grip')
    h=Head((0,-.03,3.08),.44,.46,.53,sk,jaw=.88,nose=(.08,.14,.12),rot=(-.05,.08,.16),neck=.18); h.eyes(r=.044,brow='#3a2a1f',tilt=-.08,browr=.030,lid=.35); h.mouth(.17,-.25,.07,'#8c332e',.018)
    fringe(h,'#4a3222',36,.06,lo=1.0,hi=1.9,ph0=.8,seed=9); M=mat('#4a3222',.55,bump=.3,scale=26)
    for k in(-1,1): h.add(tube([h.surf(1.5,k*1.45,.02),h.surf(1.85,k*1.35,.03),h.surf(2.1,k*1.15,.02)],[.05,.07,.03],M,res=4))
    h.place(); return {}
def babet():
    sk='#d8ab8e'; coatman('#5d6650','#434b38','#a98a4f','#4f4a40',.78,tail=.5,tie='#8f6f9a'); armsm('#5d6650','#434b38',sk,((-.68,-.16,1.66),(-.50,-.60,2.0)),((.70,.02,1.56),(.60,-.06,1.02)),.84,'grip')
    M=mat('#9a9d98',.3,metal=1); tube([(-.50,-.72,1.86),(-.52,-.74,2.2),(-.46,-.74,2.42)],.022,M); tube([(-.46,-.72,1.86),(-.46,-.74,2.2),(-.52,-.74,2.42)],.022,M); ell((-.49,-.75,2.47),(.05,.04,.06),mat('#f6f1e6',.4,bump=0))
    h=Head((0,-.02,3.14),.33,.40,.56,sk,jaw=.70,nose=(.05,.17,.12),rot=(.03,.06,-.18),neck=.10); h.eyes(x=.13,r=.040,brow='#4a3a2c',tilt=-.20,browr=.022,lid=.3); h.mouth(.11,-.29,.05,'#96504a',.013)
    h.hair('#6a5a44',36,front=1.3,frontlen=.45,t1=1.8,r=.042,hang=.2,wave=.5,seed=88); brim_hat(h,.34,.52,.60,mat('#4a4038',.6,sheen=.4,bump=.25),mat('#8f6f9a',.5),z=.36,tilt=.10,curl=.04,taper=1.05); h.place(); return {}
def cravatte():
    sk='#b98260'; coatman('#4f3424','#35231a','#7a6a48','#4a4236',1.08,tail=.7,tie='#b3263a',boot=mat('#2a1c14',.6,bump=.4)); armsm('#4f3424','#35231a',sk,DOWNL,((.94,-.05,1.70),(.60,-.50,1.44)),1.08,None,'grip')
    shell([(.96,1.5),(.90,1.8),(.80,2.15),(.56,2.5),(.34,2.68)],1.02,.88,lambda z:.42+.3*max(0,2.1-z),wool('#6b4a34'),fold=.04,folds=7,edge=wool('#4a3020')); lathe([(.50,1.20),(.51,1.42)],1,.78,m=mat('#b3263a',.6,sheen=.4),cap=False)
    h=Head((0,-.03,3.10),.44,.46,.53,sk,jaw=.9,nose=(.08,.15,.12),rot=(.03,0,-.12),neck=.18); h.eyes(r=.045,brow='#14100f',tilt=-.22,browr=.038,lid=.2)
    h.hair('#1c1411',44,front=1.05,frontlen=.8,t1=1.75,r=.062,hang=.24,wave=.9,seed=89); h.beard('#1c1411',46,1.75,.06); brim_hat(h,.44,.84,.46,wool('#3a2a20'),mat('#b3263a',.5),z=.34,tilt=.08,curl=.07,taper=.72); h.place(); return {}
def claquesous():
    sk='#c9a48c'; coatman('#1d2029','#0f1116','#2a2d38','#22252e',1.0,tail=.45,tie='#22262f'); armsm('#1d2029','#0f1116','#14161a',DOWNL,DOWN,1.0)
    shell([(1.0,.45),(.90,1.1),(.84,1.7),(.76,2.2),(.54,2.55),(.34,2.72)],1.02,.90,lambda z:.16+.10*max(0,1.6-z),wool('#262a35'),fold=.05,folds=8,edge=wool('#14161c')); shell([(.36,2.6),(.42,2.82),(.46,3.06)],1,1,lambda z:.40,wool('#262a35'),loc=(0,.03,0),thick=.06)
    h=Head((0,-.02,3.10),.40,.44,.53,sk,jaw=.8,nose=(.06,.12,.10),rot=(.10,0,.10),neck=.15); K=mat('#0c0d11',.45,sheen=.4,bump=.1)
    h.add(sculpt([ell((0,-.06,.05),(.435,.455,.17)),ell((0,-.50,-.04),(.10,.14,.12))],K,.014,2))
    for k in(-1,1): h.add(ell((k*.16,-.475,.055),(.075,.03,.045),mat('#efe7d6',.3,bump=0))); h.add(ell((k*.16,-.50,.055),(.032,.02,.036),mat('#14100f',.1,bump=0)))
    h.hair('#15100f',36,front=1.3,frontlen=.4,t1=1.7,r=.05,seed=90); brim_hat(h,.42,.72,.46,mat('#15181f',.5,sheen=.6,bump=.15),None,z=.30,tilt=.20,curl=.02); h.place(); return {}
def boulatruelle():
    sk='#cf8f6c'; coatman('#7d6a42','#5c4d2f','#8f5a3a','#6b6250',1.06,tail=.7,tie='#a83c2c',boot=mat('#4a3626',.7,bump=.4)); armsm('#7d6a42','#5c4d2f',sk,((-.86,-.14,1.62),(-.66,-.58,1.70)),DOWN,1.05)
    tube([(-.66,-.72,.05),(-.66,-.72,2.95)],.036,mat('#7a4f2b',.6,bump=.3)); I=mat('#5f656a',.4,metal=1); tube([(-1.16,-.72,2.72),(-.9,-.72,2.90),(-.66,-.72,2.94),(-.42,-.72,2.90),(-.16,-.72,2.72)],[.012,.05,.07,.05,.012],I)
    h=Head((0,-.03,3.02),.46,.46,.50,sk,jaw=.94,nose=(.10,.14,.12),rot=(.06,.08,-.12),neck=.20); h.eyes(r=.044,brow='#6a5a48',tilt=.16,browr=.036,lid=.45); blush(h,'#c2553f',1.1)
    h.hair('#6a5a48',40,front=1.15,frontlen=.6,t1=1.72,r=.058,wave=.9,flick=1,jit=.3,seed=91); h.beard('#7a6a56',40,1.7,.0); h.add(sculpt([ell((0,.08,.40),(.55,.55,.26),rot=(-.1,-.12,0)),ell((-.18,.1,.62),(.22,.22,.18))],wool('#5a4a5a'),.02,3)); h.place(); return {}
def scaufflaire():
    sk='#e0a487'; coatman('#6a4327','#4a2e1a','#b08a3a','#8a7a5c',1.18,tail=.55,tie='#3f6d5a',boot=mat('#2a1c14',.35,coat=.4)); armsm('#6a4327','#4a2e1a',sk,((-.98,-.10,1.66),(-.70,-.60,1.60)),((.98,-.02,1.66),(.56,-.46,1.48)),1.15,'grip','grip')
    tube([(-.70,-.76,1.2),(-.72,-.76,2.2),(-.84,-.74,3.1),(-1.10,-.72,3.3),(-1.24,-.72,2.9)],[.03,.024,.014,.008,.005],mat('#2a1a12',.5))
    h=Head((0,-.03,3.10),.48,.47,.52,sk,jaw=.98,nose=(.09,.12,.11),rot=(.02,-.05,.12),neck=.22); h.eyes(r=.044,brow='#b08a4a',tilt=-.06,browr=.034,lid=.3); h.mouth(.13,-.26,.03,'#8d4a3e')
    h.hair('#b98f4c',40,front=1.3,frontlen=.45,t1=1.75,r=.055,seed=92); M=mat('#b98f4c',.55,bump=.3,scale=26)
    for k in(-1,1):
        for j in range(5): h.add(tube([h.surf(1.5,k*(1.35-.06*j),.03),h.surf(1.85,k*(1.25-.07*j),.05),h.surf(2.15,k*(1.1-.08*j),.02)],[.045,.06,.02],M,res=3))
    brim_hat(h,.46,.76,.38,wool('#4a3a2a'),mat('#b08a3a',.5),z=.34,tilt=.02,curl=.03); h.place(); return {}
def labarre():
    sk='#e2a88a'; coatman('#b9a888','#8f7f60','#a3423a','#6b6250',1.20,tail=.8,tie='#efe7d6'); armsm('#b9a888','#8f7f60',sk,((-1.0,-.10,1.70),(-.66,-.60,1.82)),((1.0,0,1.66),(.56,-.46,1.46)),1.16,'grip','grip'); apron('#f1eadb',1.66,.68)
    tube([(-.66,-.74,1.4),(-.66,-.76,2.2)],.022,mat('#7a4f2b',.6)); ell((-.66,-.78,2.36),(.13,.05,.17),mat('#b98a5a',.6,bump=.2))
    h=Head((0,-.03,3.10),.49,.47,.51,sk,jaw=1.0,nose=(.085,.12,.11),rot=(.02,.06,.10),neck=.23); h.eyes(r=.044,brow='#4a3222',tilt=.02,browr=.036,lid=.3); h.mouth(.15,-.25,.05,'#8d4a3e',.016); blush(h,'#d9816a',1.1)
    h.hair('#4a3222',40,front=1.3,frontlen=.4,t1=1.72,r=.052,seed=93); chefcap(h,1.02); h.place(); return {}
def hucheloup():
    sk='#d99c7a'; coatman('#5a6672','#414b55','#cdbf9f','#5b5247',1.14,tail=.9,tie='#8f2b3a'); armsm('#5a6672','#414b55',sk,((-.96,-.10,1.70),(-.56,-.56,1.62)),((.96,-.06,1.74),(.70,-.52,2.0)),1.12,'grip','grip'); apron('#e4d8bd',1.66,.66)
    M=mat('#9a9d98',.3,metal=1); tube([(.70,-.66,1.7),(.70,-.68,2.5)],.03,mat('#7a4f2b',.6)); lathe([(0,0),(.16,.04),(.20,.16),(.18,.16),(.14,.06),(0,.03)],loc=(.70,-.76,2.48),m=M,seg=40)
    h=Head((0,-.03,3.08),.47,.47,.53,sk,jaw=.94,nose=(.09,.15,.13),rot=(.04,-.04,-.10),neck=.21); h.eyes(r=.042,brow='#5f5a52',tilt=-.34,browr=.052,lid=.35); h.mouth(.12,-.29,-.035,'#8d4a3e'); h.hair('#8a8378',42,front=1.15,frontlen=.5,t1=1.72,r=.06,wave=.5,flick=.5,seed=94); 
    K=wool('#8f2b3a'); h.add(sculpt([ell((0,.10,.38),(.50,.50,.24)),ell((.30,.20,.50),(.24,.22,.14),rot=(0,.5,0))],K,.02,3)); h.place(); return {}
def gribier():
    sk='#d9b79c'; coatman('#33363c','#1f2126','#6a665c','#3a3d42',.84,tail=.45,tie='#8a8a86',boot=mat('#3a2c22',.7,bump=.4)); armsm('#33363c','#1f2126',sk,((-.72,-.14,1.62),(-.60,-.58,1.70)),((.74,.04,1.56),(.62,-.06,1.02)),.88)
    tube([(-.60,-.72,.05),(-.60,-.72,2.5)],.032,mat('#7a4f2b',.6,bump=.3)); box((-.60,-.72,.28),(.32,.05,.46),mat('#6f757a',.4,metal=1),bev=.03)
    h=Head((0,-.02,3.20),.36,.42,.57,sk,jaw=.72,nose=(.055,.15,.13),rot=(.06,.03,-.10),neck=.12); h.eyes(x=.14,r=.042,brow='#3a342e',tilt=.20,browr=.024,lid=.45); h.mouth(.08,-.30,-.01,'#96504a',.012)
    h.hair('#4f463c',38,front=1.3,frontlen=.45,t1=1.85,r=.045,hang=.12,seed=95); brim_hat(h,.37,.56,.52,mat('#22252b',.6,sheen=.4,bump=.25),mat('#4a4d55',.5),z=.37,tilt=.04,curl=.03,taper=1.0); h.place(); return {}
def barber():
    sk='#ecc4a8'; coatman('#d9d2c2','#b3aa96','#6f9aa8','#8a8f96',.94,tail=.7,tie='#6f9aa8',boot=mat('#1c1718',.25,coat=.6)); armsm('#d9d2c2','#b3aa96',sk,((-.76,-.16,1.66),(-.52,-.62,2.02)),((.76,-.16,1.64),(.44,-.60,1.66)),.95,'grip','grip')
    M=mat('#dfe4e8',.2,metal=1,bump=.02); tube([(-.58,-.74,1.96),(-.48,-.76,2.44)],[.02,.012],M); tube([(-.46,-.74,1.96),(-.56,-.76,2.44)],[.02,.012],M); box((.44,-.76,1.78),(.40,.03,.16),mat('#7a4f2b',.5,bump=.1),(0,.3,0),.01)
    h=Head((0,-.02,3.06),.41,.44,.52,sk,jaw=.84,nose=(.055,.13,.09),rot=(-.03,.08,.16),neck=.15); h.eyes(r=.044,brow='#7a5a3a',tilt=.12,browr=.022,browz=.15,lid=.25); h.mouth(.10,-.26,.03,'#b0564f',.014)
    P=mat('#eee6d4',.65,sheen=.4,bump=.2); h.hair('#eee6d4',44,front=1.2,frontlen=.45,t1=1.7,r=.055,seed=96,wave=.3)
    for k in(-1,1): h.add(tube([(k*.40,-.10,-.06),(k*.54,-.06,-.06)],.085,P))
    h.place(); return {}
def pontmercy():
    sk='#d3a184'; coatman('#6f7480','#50545f','#a8a294','#7d7868',1.0,tail=.5,tie='#3a3d45'); armsm('#6f7480','#50545f',sk,((-.76,-.18,1.62),(-.28,-.68,1.76)),((.76,-.18,1.62),(.20,-.70,1.70)),1.0,'grip','grip')
    G=mat('#4f7a45',.6)
    for i,c in enumerate(['#d6485a','#e0a33a','#8f5aa8','#d6485a','#f0e2c0']):
        x=-.34+.17*i; z=2.34+.06*(i%2); tube([(-.04,-.84,1.6),(x*.5,-.86,2.0),(x,-.86,z)],.015,G); [ell((x+.035*math.cos(a),-.87+.03*math.sin(a),z+.07),(.045,.045,.10),mat(c,.5,bump=.05)) for a in(0,2.1,4.2)]
        ell((x*.6+.05,-.86,1.98),(.03,.015,.16),G,rot=(0,.3*(i-2),0))
    h=Head((0,-.03,3.10),.42,.45,.54,sk,jaw=.84,nose=(.065,.13,.11),rot=(.08,.04,.10),neck=.16); h.eyes(r=.046,brow='#e4dfd4',tilt=.22,browr=.030,lid=.25); h.mouth(.09,-.28,.015,'#96504a',.014)
    h.hair('#e9e5dc',42,front=1.25,frontlen=.5,t1=1.72,r=.052,sweep=.3,seed=97); S=mat('#a85a4a',.6,bump=.1); h.add(tube([h.surf(.72,.35,.045),h.surf(1.05,.52,.022),h.surf(1.45,.66,.016),h.surf(1.8,.72,.0)],[.008,.022,.022,.008],S)); h.place(); return {}
def napoleon():
    sk='#e6bd9f'; coatman('#8d8c84','#6b6a63','#efe9da','#efe9da',1.10,tail=.40,tie='#22262f',boot=mat('#101114',.2,coat=.8)); armsm('#8d8c84','#6b6a63',sk,((-.90,.02,1.60),(-.72,.10,1.04)),((.92,-.10,1.66),(.16,-.50,1.86)),1.08,None,'grip')
    h=Head((0,-.03,3.06),.46,.46,.52,sk,jaw=.94,nose=(.06,.14,.11),rot=(.10,0,.12),neck=.20); h.eyes(r=.044,brow='#2a201a',tilt=-.14,browr=.026,lid=.25); h.mouth(.085,-.27,-.005,'#a0524a',.014)
    h.hair('#3a2a1f',40,front=.9,frontlen=.85,t1=1.6,r=.05,sweep=.5,seed=98); K=mat('#15181f',.5,sheen=.5,bump=.15); V=[];F=[];n=40
    for y_,zt in((-.10,0),(.34,0)):
        for i in range(n+1): u=-1+2*i/n; V.append((u*.92,y_+.10*(1-abs(u))*(-1 if y_<0 else 1),.30+.10*abs(u)**2)); V.append((u*.90,y_+.14*(1 if y_<0 else -1)*(1),.34+.10*abs(u)**2+.56*max(0,(1-u*u))**.75))
    m_=2*(n+1)
    for b in(0,m_):
        for i in range(n): a=b+2*i; F.append((a,a+2,a+3,a+1))
    for i in range(n): F.append((2*i+1,2*i+3,m_+2*i+3,m_+2*i+1)); F.append((2*i,m_+2*i,m_+2*i+2,2*i+2))
    o=mesh('bic',V,F,K); o.modifiers.new('s','SOLIDIFY').thickness=.05; h.add(o)
    for c,r_,y_ in(('#2f4f8f',.10,-.05),('#efe8da',.07,-.075),('#b3263a',.04,-.10)): h.add(ell((.42,-.06+y_,.62),(r_,.03,r_),mat(c,.5,bump=0)))
    h.place(); return {}
def baptistine():
    sk='#eccfba'; woman('#8f8aa0','#c9c4d0','#a8a2b4',sk,w=.74,wide=.90)
    h=Head((0,-.02,3.06),.37,.42,.53,sk,jaw=.76,nose=(.05,.10,.095),rot=(.08,.05,-.12),neck=.12); h.eyes(x=.145,r=.046,brow='#c9c3b8',tilt=.24,browr=.020,lid=.3); h.mouth(.09,-.265,.03,'#b4605a',.013); h.hair('#dcd7cb',42,front=.9,frontlen=.8,t1=1.6,r=.05,seed=101); cap_(h,'#f6f1e6',.90); h.place(); return {}
def toussaint():
    sk='#d9a383'; woman('#7a5036','#4f6a86','#3a5069',sk,w=.94,wide=1.12); apron('#8fa3b5',1.66,.80)
    h=Head((0,-.03,2.92),.45,.46,.49,sk,jaw=.94,nose=(.08,.11,.095),rot=(.04,-.05,.10),neck=.18); h.eyes(r=.046,brow='#8a8378',tilt=.20,browr=.030,lid=.25); h.mouth(.10,-.24,-.01,'#a0524a',.015); h.hair('#a39c8f',36,front=1.0,frontlen=.7,t1=1.6,r=.05,seed=102)
    W=linen('#efe7d6'); h.add(sculpt([ell((0,.10,.28),(.52,.50,.36)),ell((-.44,.02,.20),(.22,.20,.20),rot=(0,.4,0)),ell((.44,.02,.20),(.22,.20,.20),rot=(0,-.4,0)),ell((0,-.32,.34),(.42,.12,.08))],W,.02,2)); h.place(); return {}
def favourite():
    sk='#f0c6aa'; woman('#e0b54a','#8fb0c4','#6f8fa3',sk,w=.92,wide=.96)
    h=Head((0,-.02,3.02),.39,.42,.49,sk,jaw=.78,nose=(.048,.085,.075),rot=(-.04,.10,.20),neck=.13); h.eyes(x=.155,r=.052,brow='#4a2a1c',tilt=-.02,browr=.022,browz=.15,lid=.25); h.mouth(.11,-.245,.045,'#c23f48',.019); blush(h,'#e08a86')
    h.hair('#5a2f1f',54,front=.9,frontlen=.8,t1=1.75,r=.058,hang=.34,wave=1.1,seed=103); brim_hat(h,.40,.74,.34,mat('#e9dfc4',.8,bump=.5,scale=26),mat('#c23b5a',.5),z=.34,tilt=.24,curl=.10,taper=.9); 
    for i in range(3): h.add(ell((.34+.10*i,-.20+.06*i,.52+.03*i),(.10,.09,.09),mat(['#d6485a','#f0e2c0','#d98ac0'][i],.5,bump=.1)))
    h.place(); return {}
def nun(sk,cheek=False,old=False,smile=.03):
    B=wool('#2c2c34'); W=linen('#f4efe3'); boots(.2,mat('#1c1718',.4)); skirt(B,w=.92); bodice(B,1.06); shell([(.60,1.90),(.54,2.16),(.40,2.42),(.22,2.56)],1,.9,lambda z:.01,W,fold=.01,folds=8)
    arm((-.47,0,2.2),(-.70,-.2,1.74),(-.12,-.64,1.78),B,(.18,.18,.18),W,sk,.085); arm((.47,0,2.2),(.70,-.2,1.74),(.10,-.64,1.72),B,(.18,.18,.18),W,sk,.085)
    tube([(.0,-.40,1.70),(.12,-.50,1.3),(.10,-.62,.95)],.018,mat('#5a3b22',.5)); box((.10,-.64,.86),(.045,.03,.22),mat('#7a5230',.5)); box((.10,-.64,.90),(.14,.03,.045),mat('#7a5230',.5))
    h=Head((0,-.02,2.98),.41 if cheek else .37,.43,.49,sk,jaw=.90 if cheek else .74,nose=(.06,.10,.085),rot=(.06,.06,.12 if cheek else -.10),neck=.13,ear=False); h.eyes(x=.15,r=.046,brow='#a58a68' if not old else '#e4dfd4',tilt=.14 if cheek else .30,browr=.022,lid=.25 if cheek else .5); h.mouth(.13 if cheek else .08,-.245,smile,'#b4605a',.015)
    if cheek: blush(h,'#dd7a6a',1.15)
    h.add(sculpt([ell((0,.10,.10),(.48,.46,.54)),ell((0,.18,-.25),(.44,.34,.34))],W,.02,3)); V=sculpt([ell((0,.16,.22),(.56,.50,.50)),ell((0,.30,-.40),(.58,.34,.70)),ell((-.42,.16,-.50),(.20,.24,.55)),ell((.42,.16,-.50),(.20,.24,.55))],wool('#1c1c23'),.022,3); h.add(V); return h
def innocente(): h=nun('#edbf9f',True,smile=.07); h.place(); return {}
def centenarian():
    sk='#e4c3aa'; h=nun(sk,False,True,.01); W=mat('#b98f74',.8,bump=0)
    for k in(-1,1):
        for j in range(3): a,b=h.surf(1.35+.12*j,k*(.62+.03*j),.0),h.surf(1.42+.12*j,k*(.82+.02*j),.0); h.add(tube([a,(a+b)/2+Vector((0,-.012,0)),b],[.003,.008,.003],W,res=3))
    h.place(); return dict(scale=.90)
def azelma():
    C=linen('#7d8a68');D=wool('#8a6a9a');sk='#dfae8a';S=linen('#d2c3a4')
    for k in(-1,1): tube([(k*.16,.0,.7),(k*.16,0,.4),(k*.16,0,.1)],.08,mat(sk,.55,.25,bump=.05,scale=90)); sculpt([ell((k*.17,-.09,.06),(.085,.18,.06)),ell((k*.16,.02,.1),(.075,.085,.085))],mat(sk,.55,.25,bump=.05,scale=90),.014,2)
    lathe([(.58,.46),(.52,.78),(.41,1.2),(.31,1.62),(.28,1.76)],1,.9,m=C,fold=.07,folds=7,foldfrom=1.6); box((-.20,-.50,.90),(.22,.03,.22),linen('#c08b3f'),(.13,-.2,.3),.01); lathe([(.28,1.7),(.33,1.95),(.38,2.16),(.30,2.34),(.16,2.44)],1,.76,m=S)
    shell([(.56,1.70),(.54,1.90),(.50,2.12),(.38,2.32),(.21,2.44)],1.02,.90,lambda z:.34-.12*(z-1.7),D,fold=.05,folds=7,edge=wool('#a98ab8'),phase=2)
    arm((-.40,0,2.14),(-.60,-.22,1.74),(-.34,-.62,1.98),D,(.13,.11,.09),None,sk,.085,'grip'); sculpt([ell((-.33,-.72,2.02),(.125,.13,.14)),ell((-.35,-.62,1.92),(.11,.11,.10))],linen('#f4efe3'),.014,2); arm((.40,0,2.14),(.60,-.05,1.64),(.50,-.30,1.22),D,(.13,.11,.09),None,sk,.085)
    h=Head((0,-.02,2.88),.40,.42,.49,sk,jaw=.78,nose=(.05,.095,.08),rot=(.10,.05,-.16),neck=.115); h.eyes(x=.155,r=.054,brow='#5a3a24',tilt=.28,browr=.024,lid=.1); h.mouth(.07,-.245,-.012,'#a8544c',.015); h.hair('#8a5a34',50,front=.9,frontlen=.9,t1=1.75,r=.056,hang=.48,wave=.9,flick=.8,jit=.2,seed=106); h.place(); return dict(scale=.92)
def plutarque():
    sk='#dcae90'; woman('#77668c','#b9a7c0','#94829e',sk,w=.90,wide=1.06,hold=True); box((0,-.84,1.90),(.62,.05,.44),mat('#3f6d5a',.5,bump=.2),(-.45,0,0)); box((0,-.865,1.92),(.58,.05,.40),linen('#f4ead2'),(-.45,0,0),.005); box((0,-.90,1.925),(.012,.05,.40),mat('#b3a486',.8),(-.45,0,0),.002)
    h=Head((0,-.03,2.94),.43,.45,.50,sk,jaw=.90,nose=(.07,.11,.09),rot=(.10,0,.08),neck=.17); h.eyes(r=.046,brow='#a39c8f',tilt=.16,browr=.028,lid=.3); h.mouth(.11,-.25,.035,'#a0524a',.014); M=mat('#a39c8f',.7,bump=.2)
    for k in(-1,1): h.add(tube([(.012*k,-.50,-.185),(k*.07,-.485,-.20),(k*.13,-.44,-.215)],[.010,.016,.005],M,res=3))
    h.hair('#c9c3b8',40,front=.95,frontlen=.75,t1=1.6,r=.05,seed=107); cap_(h,'#f6f1e6',1.02); h.place(); return {}
def victurnien():
    sk='#dfb89c'; woman('#3a3640','#57505f','#3a3640',sk,w=.84,wide=1.0); box((.12,-.60,1.30),(.05,.03,.24),mat('#c9a154',.3,metal=1)); box((.12,-.60,1.34),(.15,.03,.05),mat('#c9a154',.3,metal=1)); tube([(-.2,-.44,2.2),(0,-.58,1.8),(.12,-.60,1.42)],.012,mat('#2a1a12',.5))
    h=Head((0,-.02,3.04),.40,.44,.52,sk,jaw=.84,nose=(.055,.15,.10),rot=(-.04,.06,.16),neck=.14); h.eyes(r=.042,brow='#5f5a52',tilt=-.24,browr=.028,lid=.45); h.mouth(.08,-.27,-.02,'#96504a',.012); h.hair('#8a8378',42,front=.95,frontlen=.8,t1=1.6,r=.045,seed=108); bonnet(h,'#2f2c36','#57505f'); h.place(); return {}
def bougon():
    sk='#d39a78'; woman('#86643f','#a5573f','#7d3f2e',sk,w=.94,wide=1.14); apron('#c9b995',1.66,.80); tube([(-.78,-.62,.25),(-.72,-.66,1.6),(-.66,-.70,2.9)],.034,mat('#7a4f2b',.6,bump=.3)); 
    for i in range(14): a=i*.45; tube([(-.77,-.63,.55),(-.78+.16*math.cos(a),-.62+.12*math.sin(a),.05)],[.03,.022],mat('#b99a52',.9,bump=.5),res=3)
    h=Head((0,-.03,2.92),.47,.46,.49,sk,jaw=.98,nose=(.10,.13,.11),rot=(.06,-.06,-.14),neck=.20); h.eyes(r=.042,brow='#6a5a48',tilt=-.34,browr=.040,lid=.4); h.mouth(.13,-.25,-.045,'#8d4a3e',.018); h.hair('#8f7f6a',40,front=1.0,frontlen=.7,t1=1.65,r=.055,wave=.9,flick=1.2,jit=.3,seed=109)
    K=linen('#8fa3b5'); h.add(sculpt([ell((0,.10,.28),(.52,.50,.36)),ell((0,-.30,.36),(.44,.13,.08)),ell((.10,-.40,.50),(.10,.06,.12),rot=(0,.5,0)),ell((-.08,-.40,.50),(.10,.06,.12),rot=(0,-.5,0))],K,.02,3)); h.place(); return {}
def aunt():
    sk='#ecccb8'; woman('#a08a98','#d9ccd2','#b9a7b0',sk,w=.86,wide=.98,hold=True); lathe([(.24,2.42),(.25,2.62),(.27,2.70)],m=linen('#f6f1e6'),cap=False)
    H=mat('#b98a5a',.5); tube([(.30*math.cos(a*math.pi/12),-.86-.06*math.sin(a*math.pi/12),1.98+.30*math.sin(a*math.pi/12)) for a in range(24)],.022,H,closed=True,res=5); ell((0,-.85,1.98),(.29,.012,.29),linen('#f4efe3')); tube([(.15*math.cos(a*math.pi/8),-.875,1.98+.13*math.sin(a*math.pi/8)) for a in range(16)],.014,mat('#a4344c',.6),closed=True,res=4)
    for i in range(6): a=i*math.pi/6; tube([(.14*math.cos(a),-.875,1.98+.12*math.sin(a)),(-.14*math.cos(a),-.875,1.98-.12*math.sin(a))],.008,mat('#a4344c',.6),res=3)
    h=Head((0,-.02,3.04),.38,.43,.53,sk,jaw=.76,nose=(.048,.13,.10),rot=(-.05,.04,-.12),neck=.13); h.eyes(x=.145,r=.042,brow='#8a7a6a',tilt=.10,browr=.018,browz=.16,lid=.45); h.mouth(.06,-.27,-.014,'#b4605a',.012); h.hair('#a8967c',44,front=.85,frontlen=.85,t1=1.6,r=.045,seed=110); cap_(h,'#f0e6ea',.94); h.place(); return {}
NEW=dict(valjean=valjean2,cosette=cosette2,joly=joly,feuilly=feuilly,bossuet=bossuet,prouvaire=prouvaire,bahorel=bahorel,combeferre=combeferre,tholomyes=tholomyes,babet=babet,cravatte=cravatte,claquesous=claquesous,boulatruelle=boulatruelle,scaufflaire=scaufflaire,labarre=labarre,hucheloup=hucheloup,gribier=gribier,barber=barber,pontmercy=pontmercy,napoleon=napoleon,baptistine=baptistine,toussaint=toussaint,favourite=favourite,innocente=innocente,centenarian=centenarian,azelma=azelma,plutarque=plutarque,victurnien=victurnien,bougon=bougon,aunt=aunt)
if __name__=='__main__':
    out,size,smp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
    for n in sys.argv[4:] or NEW:
        try:
            reset(); kit._m.clear(); d=NEW[n]()
            if d.get('scale'):
                p=link(bpy.data.objects.new('p',None))
                for o in list(bpy.data.objects):
                    if o is not p and o.parent is None: o.parent=p
                p.scale=(d['scale'],)*3
            lights(); camera((.6,-13.5,2.7),(0,0,1.98),88); render(f'{out}/{n}.png',size*3//4,size,smp)
        except Exception:
            import traceback; print('FAIL',n); traceback.print_exc(limit=4)
