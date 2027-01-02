import sys; sys.path.insert(0,'/home/user/work/art')
import importlib.util
sp=importlib.util.spec_from_file_location('doorart','/home/user/work/art/door.py'); A=importlib.util.module_from_spec(sp); sp.loader.exec_module(A)
from kit import *
import kit
DW,DH=A.DW,A.DH; wood=A.wood; rr=random.Random(5)
WX,WZ0,WZ1=.60,2.62,3.52   # the little window in the door
def roomlights(k=1):
    light('AREA',(-3,-9,6),(0,0,2),520*k,'#ffdcb0',4); light('AREA',(6,-8,5),(0,0,2),160*k,'#7fa9e0',4); light('POINT',(0,-3.2,5.6),None,240*k,'#ffc98a',.8)
def leaf():
    W=[wood(c) for c in('#4f6a5a','#48624f','#557262')]; n=5; w=DW/n
    for i in range(n):
        x=-DW/2+w*(i+.5); m=W[i%3]
        if abs(x)<WX: box((x,0,(WZ0)/2),(w*.985,.14,WZ0),m,bev=.02); box((x,0,(WZ1+DH)/2),(w*.985,.14,DH-WZ1),m,bev=.02)
        else: box((x,0,DH/2),(w*.985,.14,DH),m,bev=.02)
    # cover the strips beside the window
    for k in(-1,1): box((k*(WX+.045),-.03,(WZ0+WZ1)/2),(.17,.20,WZ1-WZ0+.30),wood('#3d4f42'),bev=.02)
    for z in(WZ0-.07,WZ1+.07): box((0,-.03,z),(2*WX+.26,.22,.16),wood('#3d4f42'),bev=.02)
    I=mat('#26282b',.4,metal=1,bump=.2)
    for x in(-.24,.24): tube([(x,0,WZ0-.02),(x,0,WZ1+.02)],.034,I)
    tube([(-WX,0,(WZ0+WZ1)/2+.0),(WX,0,(WZ0+WZ1)/2)],.030,I)
    for z in(.75,3.86):
        box((-.25,-.09,z),(1.75,.05,.17),I,bev=.02); ell((.66,-.10,z),(.13,.04,.13),I)
        for i in range(4): ell((-.95+.42*i,-.13,z),(.035,.03,.035),I)
    box((.90,-.10,1.95),(.10,.05,.5),I,bev=.02); tube([(.90,-.14,2.05),(.90,-.28,2.02),(.90,-.28,1.84),(.90,-.14,1.80)],.028,I); box((.80,-.13,2.24),(.5,.05,.07),I,bev=.015)
def plate(x,y=-1.75,z=1.44):
    lathe([(0,0),(.24,0),(.33,.04),(.31,.05),(.22,.02),(0,.02)],loc=(x,y,z),m=mat('#e9e4da',.3,coat=.4),seg=40)
    S=mat('#dfe4e8',.2,metal=1); tube([(x+.40,y-.18,z+.015),(x+.40,y+.14,z+.015)],.016,S); ell((x+.40,y+.2,z+.02),(.045,.07,.012),S)
def soup(x,y,z=1.46):
    lathe([(0,0),(.12,.0),(.24,.10),(.27,.17),(.25,.17),(.21,.10),(0,.10)],loc=(x,y,z),m=mat('#e9e4da',.3,coat=.4),seg=40); ell((x,y,z+.125),(.235,.235,.02),mat('#a8632f',.25,coat=.5,bump=.1,scale=30))
def table():
    F=wood('#4a2f1c'); T=wood('#7b5230'); C=mat('#efe7d6',.85,bump=.2,scale=60)
    box((0,-1.35,1.35),(26,1.7,.14),T,bev=.04); box((0,-1.35,1.43),(25.6,1.5,.02),C,bev=.005)
    # the cloth hangs over the front edge, with folds
    V=[];Fc=[];n=520
    for i in range(n+1):
        x=-12.8+25.6*i/n
        for j in range(7):
            v=j/6; V.append((x,-2.215-.11*v*math.sin(x*5+math.sin(x*1.7)*2)-.05*v,1.44-1.5*v+.03*v*math.sin(x*2.3)))
    for i in range(n):
        for j in range(6): a=i*7+j; Fc.append((a,a+1,a+8,a+7))
    mesh('cloth',V,Fc,C)
    pass
    for i in range(-5,6): plate(i*1.75); soup(i*1.75,-1.75)
    for i in range(-5,5):
        x=i*1.75+.875
        if i in(-1,0): candlestick((x,-1.25,1.44),1.02,True,46)
        elif i%3==0: ell((x,-1.35,1.58),(.34,.19,.15),mat('#b8712f',.75,bump=.55,scale=16))
        elif i%3==1: lathe([(0,0),(.13,0),(.17,.15),(.12,.36),(.10,.44),(.14,.48),(0,.48)],loc=(x,-1.3,1.44),m=mat(rr.choice(['#5f7f86','#b5653a']),.5,coat=.3,bump=.1),seg=40)
        else:
            lathe([(0,0),(.26,.02),(.30,.10),(.27,.10),(0,.06)],loc=(x,-1.3,1.44),m=mat('#9a6a3c',.7,bump=.6,scale=20),seg=40)
            for k in range(4): ell((x+.11*math.cos(k*1.6),-1.3+.11*math.sin(k*1.6),1.58+.02*k),(.085,.085,.08),mat(rr.choice(['#b3392f','#c98a2f','#8a9a3a']),.4,coat=.3,bump=.05))
def hall():
    P=mat('#b9a98c',.95,bump=.5,scale=4); H=7; F=wood('#4a2f1c')
    box((0,.15,H/2),(26,.3,H),P,bev=.004)
    for i in range(48): box((-13+.55*i,-5,-.1),(.535,10.3,.2),wood(rr.choice(['#5f3d24','#6b4629','#543520'])),bev=.012)
    for x in range(-12,13,4): box((x,-.05,H/2),(.34,.36,H),F,bev=.05)
    box((0,-.1,H-.5),(26,.5,.42),F,bev=.05); box((0,-.1,.14),(26,.16,.28),F,bev=.02)
    # a hearth in the middle, behind the guest of the evening
    S=mat('#8a8076',.9,bump=.6,scale=6); 
    for k in(-1,1): box((k*1.35,-.45,1.15),(.5,.9,2.3),S,bev=.07)
    box((0,-.45,2.45),(3.4,1.0,.34),S,bev=.06); box((0,-.50,2.70),(3.9,1.1,.16),F,bev=.03); box((0,-.02,1.1),(2.3,.3,2.2),mat('#1a100b',.95),bev=.01); box((0,-.30,4.6),(2.5,.6,3.7),P,bev=.05)
    for i in range(26): xx=rr.uniform(-.75,.75); h=rr.uniform(.25,.75)*(1-.5*abs(xx)); ell((xx,-.35-rr.random()*.1,.2+h*.7),(.10,.05,h),mat(rr.choice(['#ff7a1a','#ffb13a']),bump=0,emit=6),seg=14)
    for a in(-.5,.1,.5): tube([(a-.5,-.5,.18),(a+.4,-.4,.24)],.09,wood('#3a2416'))
    light('POINT',(0,-1.3,1.2),None,420,'#ff8a3a',.5)
    for i,x in enumerate((-1.3,-.8,.75,1.25)): lathe([(.10,0),(.15,.1),(.16,.28),(.11,.38),(.13,.42)],loc=(x,-.6,2.78),m=mat(['#b5653a','#8a5a3c','#5f7f86','#b5653a'][i],.6,bump=.1),seg=30)
    for s in(-1,1):
        X=s*5.9; box((X,-.35,2.9),(3.0,.6,.1),F,bev=.02); box((X,-.35,3.9),(3.0,.6,.1),F,bev=.02)
        for i in range(6): q=lathe([(0,0),(.26,.0),(.31,.05),(0,.03)],m=mat(rr.choice(['#e9e4da','#8fb0bd','#d9cbb0']),.35,coat=.3),seg=40); q.matrix_world=Matrix.Translation((X-1.1+.44*i,-.20,3.28))@Euler((math.pi/2-.15,0,0)).to_matrix().to_4x4()
        for i in range(5): lathe([(.10,0),(.15,.1),(.16,.28),(.11,.38),(.13,.42)],loc=(X-1.0+.5*i,-.35,3.95),m=mat(rr.choice(['#b5653a','#8a5a3c','#5f7f86']),.6,bump=.1),seg=30)
    light('AREA',(-3,-9,6),(0,0,2),300,'#ffcf9a',4); light('AREA',(6,-8,5),(0,0,2),90,'#7fa9e0',4)
def lamp():
    # the lantern on its ring, as large as the picture
    B=mat('#5a4a38',.38,metal=1,bump=.15); 
    lathe([(0,0),(.62,0),(.66,.10),(.52,.20),(.50,.26),(0,.26)],m=B,seg=60); lathe([(.60,1.55),(.66,1.62),(.60,1.70),(.34,2.0),(.16,2.16),(.16,2.30),(.20,2.34),(0,2.36)],m=B,seg=60)
    for i in range(6): a=i*math.pi/3+.5; tube([(.56*math.cos(a),.56*math.sin(a),.2),(.56*math.cos(a),.56*math.sin(a),1.6)],.035,B)
    lathe([(.14,.26),(.14,.80),(.0,.82)],m=mat('#f4ead2',.5,.4,bump=0),seg=30); ell((0,0,1.04),(.085,.085,.24),mat('#ffb347',bump=0,emit=26)); light('POINT',(0,-.2,1.0),None,70,'#ffab4a',.1)
    tube([(.34*math.cos(a*math.pi/12),0,2.66+.34*math.sin(a*math.pi/12)) for a in range(24)],.035,B,closed=True)
    light('AREA',(-3,-5,5),(0,0,1.5),240,'#ffdcb0',3); light('AREA',(4,-4,3),(0,0,1.5),110,'#7fa9e0',3)
def horn():
    # a brass ear trumpet
    B=mat('#c9963f',.24,metal=1,bump=.05); pts=[(-1.05,0,.28),(-.95,0,.60),(-.62,0,.84),(-.1,0,.95),(.5,0,1.05)]; tube(pts,[.07,.075,.09,.13,.24],B)
    lathe_at([(.235,0),(.30,.18),(.46,.44),(.74,.62),(.77,.64),(.72,.64),(.44,.5),(.2,.1)],(.46,0,1.045),(0,1.40,0),B,seg=70,cap=False); ell((-1.06,0,.22),(.10,.10,.13),mat('#efe7d6',.4,coat=.3))
    light('AREA',(-3,-5,5),(0,0,1),360,'#ffdcb0',3); light('AREA',(4,-4,3),(0,0,1),150,'#7fa9e0',3); light('AREA',(0,-5,-2),(0,0,1),60,'#ffb070',3)
if __name__=='__main__':
    q=float(sys.argv[1]); smp=int(sys.argv[2]); out=sys.argv[3]
    for what in sys.argv[4:]:
        reset(); kit._m.clear(); globals()[what]()
        if what=='leaf': roomlights(); A.cam(0); w,h=1760,992
        elif what in('table','hall'):
            if what=='table': roomlights(.8)
            c=camera((0,-15,4.9),(0,0,3.05),46); c.data.type='ORTHO'; c.data.ortho_scale=15.75; w,h=1764,752
        elif what=='lamp': camera((0,-10,1.9),(0,0,1.5),110); w,h=360,480
        else: camera((0,-10,1.4),(0,0,.95),110); w,h=420,320
        render(f'{out}/{what}.png',int(w*q),int(h*q),smp,exposure=0)
