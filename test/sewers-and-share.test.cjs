'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={window:{}};for(const f of ['sewers-data','sewers-views'])vm.runInNewContext(fs.readFileSync(`dist/${f}.js`,'utf8'),c);
const D=JSON.parse(JSON.stringify(c.window.SEWERS)),V=JSON.parse(JSON.stringify(c.window.SEWER_VIEWS)),heb=/[֐-׿]/;
const page=p=>fs.readFileSync(`dist/${p}/index.html`,'utf8');
test('the sewers follow the chapters of the novel in order, in both languages',()=>{
 const ch=D.stations.map(s=>s.ch);assert.deepEqual(ch,[...ch].sort((a,b)=>a-b));assert.equal(D.stations.length,9);
 for(const s of D.stations){assert.ok(V[s.set],s.set);assert.ok(fs.existsSync(`dist/assets/sewers/${s.set}.webp`),s.set);
  for(const pair of [s.t,...Object.values(s.s),...Object.values(s.c||{})]){assert.equal(pair.length,2);assert.ok(heb.test(pair[0])&&!heb.test(pair[1]),pair.join(' | '));assert.ok(!/[—–]/.test(pair.join('')),pair[0])}}
});
test('things to find sit inside the picture and far enough apart for a finger',()=>{
 for(const [name,v] of Object.entries(V))if(v.spots){const q=Object.values(v.spots);q.forEach(([x,y],i)=>{assert.ok(x>.03&&x<.97&&y>.03&&y<.97);q.slice(i+1).forEach(([a,b])=>assert.ok(Math.hypot((x-a)*1422,(y-b)*800)>60,name))})}
});
test('the door warns about the ending before anything is shown, and the whole journey can be read',()=>{
 for(const l of ['he','en']){const s=page(l+'/sewers');assert.ok(s.indexOf('sw-spoil')<s.indexOf('data-sw="start"'));assert.match(s,/id="sewers-read"/);assert.ok(s.includes('/assets/share/sewers.png'));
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
