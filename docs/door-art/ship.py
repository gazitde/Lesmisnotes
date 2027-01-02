import os,sys
from PIL import Image
G='/home/user/work/g-door/dist/assets/guests';D='/home/user/work/g-door/dist/assets/door';os.makedirs(G,exist_ok=True)
tot=0
for f in sorted(os.listdir('draft')):
    n=f[:-4]
    if n in('leaf','table','hall','lamp','horn'): continue
    src='final/'+f if os.path.exists('final/'+f) else 'draft/'+f
    im=Image.open(src).convert('RGBA');h=im.height;im=im.crop((0,round(h*40/1200),im.width,round(h*1064/1200)))
    b=im.getchannel('A').point(lambda v:255*(v>24)).getbbox();c=im.width/2;half=max(c-b[0],b[2]-c)+4;im=im.crop((max(0,int(c-half)),0,min(im.width,int(c+half)),im.height))
    im=im.resize((round(im.width*640/im.height),640),Image.LANCZOS);im.save(f'{G}/{n}.webp',quality=80,method=6);tot+=os.path.getsize(f'{G}/{n}.webp')
print('guests',tot)
def S(n): return Image.open(('final/' if os.path.exists(f'final/{n}.png') else 'draft/')+n+'.png').convert('RGBA')
l=S('leaf');w=l.width;s=w/1760;l=l.crop((round((880-.1966*992)*s),round(.1744*992*s),round((880+.1965*992)*s),round(.9032*992*s)));l=l.resize((546,1010),Image.LANCZOS);l.save(D+'/door.webp',quality=82,method=6)
l.resize((130,240),Image.LANCZOS).save(D+'/door-s.webp',quality=78,method=6)
for n,q in(('hall',72),('table',80)):
    i=S(n).resize((1764,752),Image.LANCZOS)
    if n=='hall': i=i.convert('RGB')
    i.save(f'{D}/{n}.webp',quality=q,method=6)
for n,h in(('lamp',240),('horn',160)):
    i=S(n);b=i.getbbox();i=i.crop(b);i=i.resize((round(i.width*h/i.height),h),Image.LANCZOS);i.save(f'{D}/{n}.webp',quality=82,method=6);print(n,i.size)
for n in('door','hall','table','lamp','horn'): print(n,os.path.getsize(f'{D}/{n}.webp'))
