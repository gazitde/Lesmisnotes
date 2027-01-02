'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={window:{}};for(const f of ['sewers-data','sewers-views'])vm.runInNewContext(fs.readFileSync(`dist/${f}.js`,'utf8'),c);
const D=JSON.parse(JSON.stringify(c.window.SEWERS)),V=JSON.parse(JSON.stringify(c.window.SEWER_VIEWS)),heb=/[֐-׿]/;
const page=p=>fs.readFileSync(`dist/${p}/index.html`,'utf8');
test('the sewers follow the chapters of the novel in order, in both languages',()=>{
 const ch=D.stations.map(s=>s.ch);assert.deepEqual(ch,[...ch].sort((a,b)=>a-b));assert.equal(D.stations.length,9);
 for(const s of D.stations){assert.ok(V[s.set],s.set);assert.ok(fs.existsSync(`dist/assets/sewers/${s.set}.webp`),s.set);
  for(const pair of [s.t,...Object.values(s.s),...Object.values(s.c||{}),...Object.values(s.p||{}),...Object.values(D.dark),D.glint]){assert.equal(pair.length,2);assert.ok(heb.test(pair[0])&&!heb.test(pair[1]),pair.join(' | '));assert.ok(!/[—–]/.test(pair.join('')),pair[0])}}
});
// What can be touched at the same time in each picture. The rest of the places are corners where a further detail may hide.
const TOGETHER={fork:['man','left','right'],narrow:['a','b','d'],corner2:['a','b','d'],corner3:['a','b'],door:['a','b','d'],grand:['down','up'],rest:['heart','bread','book','lift'],gate:['a','b','lock'],key:['then','p1','p2','coat','bars'],out:['river','face']};
test('things to find sit inside the picture and far enough apart for a finger',()=>{
 for(const [name,v] of Object.entries(V)){for(const [id,[x,y]] of Object.entries(v.at||{}))assert.ok(x>.03&&x<.97&&y>.03&&y<.97,name+' '+id);
  const q=(TOGETHER[name]||[]).map(i=>v.at[i]);q.forEach(([x,y],i)=>q.slice(i+1).forEach(([a,b])=>assert.ok(Math.hypot((x-a)*1422,(y-b)*800)>60,name)))}
});
test('every further detail has a place to hide in every picture where it may turn up',()=>{
 const sets={fork:['fork'],narrow:['narrow','corner2','corner3'],patrol:['patrol','narrow','corner2','corner3'],grand:['grand'],rest:['rest'],fontis:['fontis'],gate:['sat'],key:['key']};
 for(const [id,list] of Object.entries(D.more)){assert.equal(D.hide[id].length,list.length,id);for(const at of D.hide[id])for(const set of sets[id])assert.ok(V[set].at[at],`${set} ${at}`)}
});
test('the pictures exist and stay light',()=>{for(const n of Object.keys(V)){const f=`dist/assets/sewers/${n}.webp`;assert.ok(fs.existsSync(f),n);assert.ok(fs.statSync(f).size<275e3,n)}for(const n of ['fork','corner2','corner3','grand','gate','sat','key','open'])assert.ok(fs.statSync(`dist/assets/sewers/${n}.webp`).size<190e3,n)});
test('the door warns about the ending before anything is shown, and the whole journey can be read',()=>{
 for(const l of ['he','en']){const s=page(l+'/sewers');assert.ok(s.indexOf('sw-spoil')<s.indexOf('data-sw="start"'));assert.match(s.slice(s.indexOf('sw-spoil'),s.indexOf('data-sw="start"')),new RegExp(`href="/${l}/door/"`),'Whoever is not there yet has somewhere to go');assert.match(s,/id="sewers-read"/);assert.ok(s.includes('/assets/share/sewers.png'));
  const readable=s.slice(s.indexOf('id="sewers-read"'));for(const st of D.stations)assert.ok(readable.includes(st.t[l==='he'?0:1]),st.id);
  const intro=s.slice(s.indexOf('sw-door'),s.indexOf('id="sewers-read"'));assert.ok(!/מריוס|Marius|תנרדייה|Thénardier|ז׳אבר|Javert/.test(intro),'No names before the visitor goes down')}
});
test('every share bar links to the thing itself, WhatsApp first, with a picture of its own',()=>{
 const seen=new Set();
 for(const p of ['my-story','on-my-own','one-day-more','paris-1980','prices','names','timeline','synopsis','before','recipes','places','world','world/london','character-eponine','reading-2027','musical','which-character/valjean'])for(const l of ['he','en']){const s=page(`${l}/${p}`),bar=s.match(/<div class="share-bar.*?<\/button><\/div>/)?.[0];
  if(p.startsWith('which'))continue;assert.ok(bar,`${l}/${p}`);assert.ok(bar.indexOf('https://wa.me/?text=')<bar.indexOf('data-share="copy"'));
  const url=bar.match(/data-share-url="([^"]*)"/)[1];assert.ok(url.startsWith(`https://www.lesmisnotes.com/${l}/`)&&!url.endsWith('/home/'),url);assert.ok(decodeURIComponent(bar.match(/wa\.me\/\?text=([^"]*)/)[1]).endsWith(url.replace(/&amp;/g,'&')));
  const target=url.replace('https://www.lesmisnotes.com/','').split('?')[0].replace(/\/$/,''),og=page(target).match(/property="og:image" content="https:\/\/www\.lesmisnotes\.com([^"]*)"/)[1];assert.ok(fs.existsSync('dist'+og),og);assert.ok(!/social-card/.test(og),`${target} has its own picture`);if(l==='he')seen.add(og)}
 assert.ok(seen.size>=14,'Pictures differ: '+seen.size);
});
test('sharing uses no outside script, no counter and only known analytics values',()=>{
 const s=fs.readFileSync('dist/share.js','utf8');assert.ok(!/<script|<iframe|facebook|twitter|addthis|sharethis/i.test(s));
 const allowed=fs.readFileSync('dist/analytics.js','utf8').match(/share: \{ content_type: \[([^\]]*)\]/)[1];
 for(const f of ['app','door','which','world','sewers'])for(const m of fs.readFileSync(`dist/${f}.js`,'utf8').matchAll(/ShareBar\??\.?\.html\(\{kind:'([a-z_]+)'|shareBar\('([a-z_]+)'/g))assert.ok(allowed.includes(`'${m[1]||m[2]}'`),m[0]);
});
// The plain drawing, for a browser without WebGL: the real functions, with a pen that refuses anything that is not a number.
function plain(){const fine=(...a)=>{for(const x of a)if(typeof x==='number')assert.ok(Number.isFinite(x))};let drawn=0;
 const pen=()=>new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(128)}),createRadialGradient:(...a)=>{fine(...a);return {addColorStop(){}}},createLinearGradient:(...a)=>{fine(...a);return {addColorStop(){}}},drawImage:(...a)=>{fine(...a);drawn++}},{get:(o,k)=>o[k]||fine,set:(o,k,v)=>{fine(v);return true}});
 const x={console,Math,Map,Set,Proxy,document:{createElement:()=>({getContext:pen})}};x.window=x;vm.createContext(x);for(const f of ['sewers-data','sewers-views','sewers'])vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),x);return {W:x.Sewers,V:x.SEWER_VIEWS,canvas:{getContext:pen,width:390,height:844},drawn:()=>drawn}}
const shot=(v,o={})=>({win:[.3,1],pan:[.5,.5],lamp:[0,.2,-3],lampC:[7,4.6,2.4],pat:[.2,.3,-15],patC:[30,9,4],tm:2,amb:1,water:v.water,walk:.4,shade:1,open:v.open||0,quake:0,slope:v.slope[0],wet:1,sway:[0,0],mir:0,wc:[.5,.5],flow:[0,99,0,0],gate:v.gate||[0,0,1,1],gon:v.gate?2:0,gth:0,lk:.34,puffs:[.5,.5,.05,.5,0,0,1,0],eyes:[.3,.3,1,.6,.3,.5,0,0,0],rings:[0,0,0,0,0,0],drop:[0,0,0],flm:[.04,1,1],...o});
test('without WebGL every station can still be drawn, and the light still comes from the hand',()=>{
 const {W,V,canvas,drawn}=plain(),R=W.flat(canvas);assert.ok(R.flat&&!R.gl.isContextLost());
 for(const [id,view] of Object.entries(V)){const before=drawn();const d=new Float32Array(176*99).fill(6);for(const o of [{},{mir:1,shade:.3},{shade:2,gth:1.2,quake:.5}])R.draw({id,d,view,im:{naturalWidth:1408,naturalHeight:3168}},shot(view,o));assert.ok(drawn()>before+6,id)}
 const view=V.fork,s={view,d:new Float32Array(176*99).fill(7),n:Float32Array.from({length:176*99*3},(_,i)=>i%3===2?1:0)},at=(a,x,y)=>a[(Math.round(y*98)*176+Math.round(x*175))*4],light=new Uint8ClampedArray(176*99*4),mud=new Uint8ClampedArray(176*99*4);
 W.shine(s,shot(view,{lamp:[-1.5,0,-4],patC:[0,0,0]}),light,mud);assert.ok(at(light,.3,.4)>at(light,.8,.4)+20,'Brighter where the lantern is');W.shine(s,shot(view,{lamp:[1.5,0,-4],patC:[0,0,0]}),light,mud);assert.ok(at(light,.7,.4)>at(light,.2,.4)+20,'And it moves with it');
 W.shine(s,shot(view,{lampC:[0,0,0],patC:[0,0,0]}),light,mud);assert.ok(Math.max(...light.filter((_,i)=>i%4<3))<10,'Dark without it');
 const wet=w=>{W.shine(s,shot(view,{water:w}),light,mud);return mud.filter((v,i)=>i%4===3&&v>0).length};assert.ok(wet(1.8)>wet(view.water)*1.3,'The mud rises');
});
test('whoever cannot play stays at the door, and the ending is opened only by asking',()=>{
 const s=fs.readFileSync('dist/sewers.js','utf8'),start=s.slice(s.indexOf('async function start('),s.indexOf('async function preview('));assert.ok(!/reading_\(\)/.test(start));assert.match(start,/if\(!S\.R\)\{sorry\(\);return\}/);assert.match(s,/isContextLost\(\)\)\{plainer\(\);return\}/);assert.match(s,/k==='read'\)reading_\(\)/);
 for(const f of s.matchAll(/\.focus\(([^)]*)\)/g))assert.equal(f[1],'{preventScroll:true}');assert.match(fs.readFileSync('dist/sewers.css','utf8'),/\.sw-stage \{[^}]*overflow: clip;/);
});
