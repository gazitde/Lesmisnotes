// Optional asset authoring only. Production builds serve the committed images.
// Every sharing picture on the site: page covers, character covers and the 99 city cards, staged with the site's own puppets, props and globe.
// Needs Playwright with a local Chromium, and Python with Pillow (PYTHON) for the palette. Run `npm run build` first; the city cards use the real globe code.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process'),{chromium}=require('playwright');
const metadata=JSON.parse(fs.readFileSync('config/metadata.json','utf8')),people=JSON.parse(fs.readFileSync('config/character-profiles.json','utf8')).profiles;
const only=process.argv.slice(2),esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uri=f=>'data:image/webp;base64,'+fs.readFileSync(f).toString('base64');
const COLORS={valjean:'#8a4526',javert:'#24466e',bishop:'#6b3764',fantine:'#a3585c',cosette:'#3f7683',marius:'#2c5a7a',eponine:'#33525b',thenardiers:'#7a6527',enjolras:'#a92c39',gavroche:'#56763f',book:'#35586b',soup:'#7a3b26',shelf:'#35586b',quiz:'#8a1f2d',scales:'#453d70'};
const mark='<path d="M4 41h30M10 41V6" fill="none" stroke="#fff5df" stroke-width="3.4" stroke-linecap="round"/><path d="M12 7c8-5 12 6 20 1v13c-8 5-12-6-20-1z" fill="#ed2939"/>';
// The text layer is a plain SVG, kept next to each cover.
function words(id,{en,he}){const size=en.some(l=>l.length>17)?56:66,hs=he.some(l=>l.length>18)?38:44;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="title"><title id="title">LesMisNotes · ${esc(en.join(' ')+' / '+he.join(' '))}</title>
<g transform="translate(60 46)">${mark}</g><text x="110" y="84" font-family="Georgia, 'Liberation Serif', serif" font-size="36" font-weight="bold" letter-spacing="-1.5" fill="#fff5df">LesMis<tspan fill="#ff8d8f">Notes</tspan></text>
<g font-family="Georgia, 'Liberation Serif', serif" font-weight="bold" font-size="${size}" letter-spacing="-1.5" fill="#fff5df">${en.map((l,i)=>`<text x="60" y="${212+i*size*1.12}">${esc(l)}</text>`).join('')}</g>
<g font-family="LesMisHebrew, 'Noto Sans Hebrew', sans-serif" font-weight="700" font-size="${hs}" fill="#ffd9ae" direction="rtl" text-anchor="end">${he.map((l,i)=>`<text x="60" y="${392+i*hs*1.25}">${esc(l)}</text>`).join('')}</g>
<text x="60" y="572" font-family="Georgia, 'Liberation Serif', serif" font-size="24" fill="#dbe5eb">lesmisnotes.com</text></svg>\n`}
function art(kind){const list=[].concat(kind);
 if(list.length===1&&fs.existsSync(`dist/assets/set/${list[0]}.webp`))return `<img style="position:absolute;right:26px;bottom:44px;width:590px;height:510px;object-fit:contain;object-position:center bottom" src="${uri(`dist/assets/set/${list[0]}.webp`)}">`;
 const n=list.length,h=n===1?640:n===2?540:n<5?460:368;
 return `<div style="position:absolute;right:${n>4?0:20}px;bottom:26px;width:${n>4?680:640}px;display:flex;justify-content:center;align-items:flex-end">${list.map((id,i)=>fs.existsSync(`dist/assets/set/${id}.webp`)?`<img style="width:330px;margin:0 -30px 6px" src="${uri(`dist/assets/set/${id}.webp`)}">`:`<img style="height:${h}px;margin:0 ${n===1?0:n===2?-14:n<5?-26:-22}px;${n===1?'margin-bottom:-60px':''}" src="${uri(`dist/assets/cast/${id}.webp`)}">`).join('')}</div>`}
const shell=(color,inner,svg)=>`<!doctype html><style>@font-face{font-family:LesMisHebrew;font-weight:100 900;src:url(${font})}*{margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:radial-gradient(620px 520px at 72% 62%,${color},transparent),linear-gradient(#0c1822 60%,#16303f 82%,#0c1822 82.2%)}img{filter:drop-shadow(0 12px 16px #0008)}.cone{position:absolute;top:-20px;right:0;width:640px;height:620px;background:linear-gradient(#ffe9c440,#ffe9c410 80%,transparent);clip-path:polygon(43% 0,57% 0,96% 100%,4% 100%);filter:blur(9px)}svg{position:absolute;inset:0}</style><div class="cone"></div>${inner}${svg}`;
const font='data:font/woff2;base64,'+fs.readFileSync('dist/assets/fonts/Heebo-hebrew.woff2').toString('base64');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']}),p=await b.newPage({viewport:{width:1200,height:630}});
 const made=[];const save=async(file,html)=>{await p.setContent(html);await p.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]));await p.screenshot({path:file});made.push(file)};
 for(const [route,page] of Object.entries(metadata.pages)){const c=page.shareCard;if(!c||only.length&&!only.includes(route))continue;const base=route==='home'?'dist/assets/social-card':'dist/assets/share/'+route,svg=words(route,c.heading);fs.writeFileSync(base+'.svg',svg);const first=[].concat(c.artwork);await save(base+'.png',shell(COLORS[first[Math.floor(first.length/2)]],art(c.artwork),svg))}
 if(!only.length||only.includes('people'))for(const c of people){const svg=words(c.id,{en:c.name.en.length>17?c.name.en.split(/ (?=\S+$)/):[c.name.en],he:[c.name.he]});fs.writeFileSync(`dist/assets/characters/${c.id}.svg`,svg);await save(`dist/assets/characters/${c.id}.png`,shell(COLORS[c.id],art(c.id),svg))}
 if(!only.length||only.includes('special-events')){await save('dist/assets/special-events-card.png',shell('#8a4526',art(['javert','valjean','bishop','enjolras','fantine']),words('special-events',{en:['Nights to remember.','Voices returning.'],he:['מופעי יום השנה']})))}
 if(!only.length||only.includes('which')){global.window={};require('../dist/which.js');const N=window.WhichCharacter.names;fs.mkdirSync('dist/assets/share/which',{recursive:true});
  for(const id of Object.keys(COLORS))if(N[id]){const [he,en]=N[id].n;await p.setContent(shell(COLORS[id],art(id),words(id,{en:[id==='thenardiers'?'We’re the Thénardiers.':'I’m '+en+'.','And you?'],he:[(id==='thenardiers'?'אנחנו ':'אני ')+he+'.','ומי אתם?']})));await p.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]));await p.screenshot({path:`dist/assets/share/which/${id}.jpg`,type:'jpeg',quality:80})}}
 if(!only.length||only.includes('world')){
  fs.mkdirSync('dist/assets/share/world',{recursive:true});
  await p.setContent(`<!doctype html><style>@font-face{font-family:LesMisHebrew;font-weight:100 900;src:url(${font})}*{margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:radial-gradient(900px 700px at 74% 40%,#17303f,#0c1822 70%)}canvas,svg{position:absolute;inset:0;width:1200px;height:630px}</style><canvas></canvas><div id="t"></div>`);
  for(const f of ['world-data','world-land','world'])await p.addScriptTag({path:`dist/${f}.js`});
  await p.evaluate(()=>document.fonts.load('700 40px LesMisHebrew','א'));
  const cities=await p.evaluate(()=>{window.WorldStage.setLang('en');return window.WorldStage.cities().map(c=>({s:c.s,en:c.n.en,he:c.n.he,y:[...new Set(c.p.map(x=>x.f.slice(0,4)))].sort()}))});
  const draw=(slug)=>p.evaluate(s=>{const c=document.querySelector('canvas'),W=window.WorldStage,g=new W.Globe(c,{still:true,cx:.74,cy:.52,fill:.47,labels:!s});g.w=1200;g.h=630;g.d=1;c.width=1200;c.height=630;g.calm=true;if(s)g.go(W.cities().find(k=>k.s===s),1.05);else{g.lo=6;g.la=36}g.draw(0)},slug);
  await draw('');await p.evaluate(h=>document.getElementById('t').innerHTML=h,words('world',{en:['Les Misérables','around the world'],he:['עלובי החיים','בעולם']}));await p.screenshot({path:'dist/assets/share/world.png'});made.push('dist/assets/share/world.png');
  for(const c of cities){await draw(c.s);const en=c.en.split(', ')[0],big=en.length>13?52:78;
   await p.evaluate(h=>document.getElementById('t').innerHTML=h,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><g transform="translate(60 46)">${mark}</g><text x="110" y="84" font-family="Liberation Serif, serif" font-size="36" font-weight="bold" letter-spacing="-1.5" fill="#fff5df">LesMis<tspan fill="#ff8d8f">Notes</tspan></text><text x="60" y="218" font-family="Liberation Serif, serif" font-size="30" fill="#dbe5eb">Les Misérables in</text><text x="58" y="${218+big*1.15}" font-family="Liberation Serif, serif" font-weight="bold" font-size="${big}" letter-spacing="-2" fill="#fff">${esc(en)}</text><g font-family="LesMisHebrew" direction="rtl" text-anchor="end" fill="#ffd9ae"><text x="60" y="392" font-size="46" font-weight="700">${esc(c.he.split(',')[0])}</text><text x="60" y="436" font-size="27">עלובי החיים</text></g><text x="60" y="510" font-family="Liberation Serif, serif" font-size="30" fill="#fff5df">${c.y.slice(0,6).join(' · ')}${c.y.length>6?' …':''}</text><text x="60" y="572" font-family="Liberation Serif, serif" font-size="24" fill="#dbe5eb">lesmisnotes.com</text></svg>`);
   await p.screenshot({path:`dist/assets/share/world/${c.s}.jpg`,type:'jpeg',quality:64})}
  console.log(cities.length+' city cards');
 }
 await b.close();
 const r=spawnSync(process.env.PYTHON||'python3',['-c','import sys\nfrom PIL import Image\nfor f in sys.argv[1:]:\n im=Image.open(f).convert("RGB")\n im=im.point(lambda v:v&252) if f.endswith("/world.png") else im.quantize(palette=im.quantize(256,kmeans=4),dither=Image.Dither.FLOYDSTEINBERG)\n im.save(f,optimize=True)',...made],{encoding:'utf8'});if(r.status)throw Error(r.stderr);
 console.log(made.length+' covers');
})();
