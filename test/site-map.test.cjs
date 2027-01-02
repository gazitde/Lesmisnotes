'use strict';
// The site map for people: complete in both languages without JavaScript, every link lands, and the filters are honest.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C={console,URLSearchParams,setTimeout,clearTimeout,document:{addEventListener(){}},addEventListener(){}};C.window=C;vm.createContext(C);
for(const f of ['research','extras','character-profiles-data','seo','search','pieces','pieces/site-map'])vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),C);
const R=Object.assign(C.RESEARCH,C.EXTRA_CONTENT),M=C.SiteMap,S=C.SiteSearch,pages=Object.entries(C.SITE_METADATA.pages).filter(([,p])=>!p.canonicalRoute).map(([r])=>r);
const main=(lang,route)=>{const h=fs.readFileSync(`dist/${lang}/${route}/index.html`,'utf8');return h.slice(h.indexOf('<main'),h.indexOf('</main>'))};
const entries=M.TOPICS.flatMap(x=>x[4]),find=(q,lang='he')=>M.find(S,index,q,lang),index=M.docs(S,R,C.SITE_METADATA);
for(const lang of ['he','en']){
 test(`${lang}: every public page is on the map, once, in the built page`,()=>{const list=main(lang,'sitemap');
  for(const route of pages.filter(r=>r!=='sitemap'))assert.ok(list.includes(`<a ${route.startsWith('character-')?'':'class="sm-page" '}href="/${lang}/${route}/"`),route);
  assert.equal(new Set(entries.map(x=>x[0])).size,entries.length);assert.equal(entries.length+M.FACES.length,pages.length-1);assert.ok(!/undefined|\[object/.test(list));
  for(const x of M.TOPICS)assert.ok(list.includes(`href="#sm-${x[0]}"`)&&list.includes(`id="sm-${x[0]}"`));
  assert.match(list,/<noscript><style>\.sm-tools\{display:none/);for(const [i] of list.slice(list.indexOf('data-piece="site-map"')).matchAll(/<img [^>]*>/g)){assert.match(i,/loading="lazy"/);const [,src,w,h]=i.match(/src="([^"]+)" width="(\d+)" height="(\d+)"/);assert.ok(fs.existsSync('dist'+src),src);assert.ok(+w&&+h)}
 });
 test(`${lang}: what stands inside a page is really there`,()=>{for(const [route,,,,,inside] of entries)for(const [to] of inside){const at=M.href(route,to,p=>`/${lang}/${p}/`),[path,id]=at.split('#'),html=main(lang,path.split('/')[2]);
  if(id)assert.ok(html.includes(`id="${id}"`),at);else assert.ok(html.includes(`data-gallery-category="${at.split('=')[1]}"`),at)}});
 test(`${lang}: the map is one tap from the menu, from every menu panel and from the foot of every page`,()=>{for(const route of pages){const h=fs.readFileSync(`dist/${lang}/${route}/index.html`,'utf8'),to=`href="/${lang}/sitemap/"`;
  assert.ok(h.match(/<nav class="nav"[\s\S]*?<\/nav>/)[0].includes(`class="nav-map" ${to}`),route);assert.ok(h.slice(h.indexOf('<footer')).split(to).length>2,route)}
  assert.match(fs.readFileSync('dist/app.js','utf8').match(/function navMenu.*/)[0],/url\('sitemap'\)/)});
}
test('the find box knows leading letters, slips of the keyboard and both languages',()=>{
 for(const [q,key,lang] of [['במושבים','before'],['מתכון','recipes'],['אפוניין','character-eponine'],['לחם','prices'],['ציורים','hugo:0'],['טריילר','screen:0'],['דילמה','ideas'],['epponine','character-eponine','en'],['seats','before','en'],['drawings','hugo:0','en']])assert.ok(find(q,lang).has(key),q);
 assert.equal(find(''),null);assert.equal(find('קוקוריקו').size,0);assert.equal(M.shown({hits:find('קוקוריקו')}).size,0);
 const part=M.shown({hits:find('ציורים')});assert.deepEqual([...part],['hugo','hugo:0'],'Only the part that was asked for, under its page');
});
test('moods and spoilers',()=>{const all=M.shown({});assert.equal([...all].filter(k=>!k.includes(':')).length,pages.length-1);
 for(const [m] of M.MOODS){const n=[...M.shown({mood:m})].filter(k=>!k.includes(':')).length;assert.ok(n>=5,m)}
 const safe=M.shown({safe:true});for(const r of ['synopsis','story','sewers','after','quiz','compare','novel','novel-journey','musical-journey','ideas'])assert.ok(!safe.has(r),r);for(const r of ['before','door','which-character','recipes','names','reading-2027'])assert.ok(safe.has(r),r);
 assert.ok(!M.shown({mood:'k'}).has('sewers'));assert.ok(M.shown({mood:'p'}).has('door'));
});
test('marks come only from what the browser already kept',()=>{const kept={'barricade-door':'{"x":1}','barricade-quiz-seen':'{}','barricade-last-reading':'{"kind":"chapter","key":"p1-b1-c1"}','barricade-bookmarks':'["recipes"]'};
 assert.equal(JSON.stringify([...M.been(k=>kept[k]??null)]),'[["door","been"],["novel-journey","been"],["recipes","saved"]]');assert.equal(M.been(()=>null).size,0);assert.doesNotMatch(fs.readFileSync('dist/pieces/site-map.js','utf8'),/localStorage|sessionStorage|save\(/)});
test('good things that stood low have a way in near the top',()=>{for(const lang of ['he','en']){
 for(const [route,id] of [['before','seat-advice'],['hugo','hugo-ink'],['special-events','album-2026'],['israel','israel-listen-in-hebrew'],['names','legend-1']]){const h=main(lang,route),top=h.slice(0,h.indexOf('</section>'));assert.ok(top.includes(`class="opening-also" href="#${id}"`),route);assert.ok(h.includes(`id="${id}"`),id)}
 const home=main(lang,'home'),hugo=main(lang,'hugo');assert.ok(home.indexOf('class="home-notes"')<home.indexOf('class="home-about-musical"'));assert.ok(hugo.indexOf('id="hugo-ink"')<hugo.indexOf('class="wrap hugo-read"'));
 assert.ok(home.match(/<section class="home-world"[\s\S]*?<\/section>/)[0].includes(`/${lang}/watch/`));const play=home.match(/<p class="play-more">.*?<\/p>/)[0];for(const r of ['quiz','ideas','one-day-more'])assert.ok(play.includes(`/${lang}/${r}/`))}});

// A page small enough for this component: tags, attributes, and the few selectors it asks for.
function parse(html){const VOID=/^(img|input|br)$/,root=node('div',{});let at=root;
 function node(tag,attrs){const n={tag,attrs,kids:[],up:null,hidden:'hidden' in attrs,checked:'checked' in attrs,value:attrs.value||'',text:'',on:{},dataset:{},get id(){return attrs.id||''},
  set textContent(v){n.text=v;n.kids=[]},get textContent(){return n.text+n.kids.map(k=>k.textContent).join('')},
  querySelectorAll:q=>all(n).filter(x=>q.split(',').some(p=>fits(x,p.trim()))),querySelector:q=>n.querySelectorAll(q)[0]||null,closest(q){for(let x=n;x;x=x.up)if(fits(x,q))return x;return null},
  addEventListener(t,f){(n.on[t]??=[]).push(f)},fire(t,target=n){for(const f of n.on[t]||[])f({type:t,target,preventDefault(){}})},insertAdjacentHTML(_,h){const k=parse(h).kids[0];k.up=n;n.kids.push(k)},focus(){},blur(){},
  reset(){for(const i of n.querySelectorAll('input')){i.checked='checked' in i.attrs;if(i.attrs.type==='search')i.value=''}}};
  for(const k in attrs)if(k.startsWith('data-'))n.dataset[k.slice(5).replace(/-(.)/g,(_,c)=>c.toUpperCase())]=attrs[k];return n}
 const all=n=>n.kids.flatMap(k=>[k,...all(k)]);
 const one=(n,q)=>{const bits=q.match(/^[a-z]+|\.[\w-]+|\[[^\]]+\]|:checked|:not\(\[hidden\]\)/g);assert.equal(bits?.join(''),q,'Known selector '+q);return bits.every(b=>b[0]==='.'?(n.attrs.class||'').split(' ').includes(b.slice(1)):b===':checked'?n.checked:b[0]===':'?!n.hidden:b[0]==='['?(([k,v])=>k in n.attrs&&(v===undefined||n.attrs[k]===v.replace(/^"|"$/g,'')))(b.slice(1,-1).split('=')):n.tag===b)};
 const fits=(n,q)=>{const parts=q.split(/(>)/);let x=n;for(let i=parts.length-1;i>=0;i-=2){if(!x||!one(x,parts[i].trim()))return false;x=x.up}return true};
 for(const m of html.matchAll(/<(\/?)([a-z0-9]+)((?:\s[^>]*)?)>|([^<]+)/g)){if(m[4]){at.text+=m[4];continue}if(m[1]){at=at.up;continue}const a={};for(const [,k,v] of m[3].matchAll(/([\w-]+)(?:="([^"]*)")?/g))a[k]=v??'';const n=node(m[2],a);n.up=at;at.kids.push(n);if(!VOID.test(m[2]))at=n}return root}
test('on the page: typing, chips, an empty result and back to everything',()=>{
 const ctx={lang:'he',R,url:p=>`/he/${p}/`,load:k=>k==='barricade-door'?'{"x":1}':null},el=parse(C.Pieces['site-map'].html(ctx));C.CSS={escape:x=>x};C.AbortController=AbortController;
 let asked;C.SiteSearch={...S,open:x=>{asked=x}};C.document.getElementById=()=>null;const end=C.Pieces['site-map'].mount(el,ctx),box=el.querySelector('[type=search]'),form=el.querySelector('.sm-tools'),open=()=>el.querySelectorAll('[data-sm]').filter(x=>!x.hidden).map(x=>x.dataset.sm),topics=()=>el.querySelectorAll('[data-sm-topic]').filter(x=>!x.hidden).length;
 const total=open().length;assert.match(el.querySelector('[data-sm="door"]').textContent,/כבר הייתם/);assert.equal(el.querySelectorAll('.sm-been').length,1);
 box.value='ציורים';box.fire('input');assert.deepEqual(open(),['hugo','hugo:0']);assert.equal(topics(),1);assert.equal(el.querySelector('.sm-count').textContent,'עמוד אחד');assert.ok(el.querySelector('.sm-topics').hidden);
 box.value='קוקוריקו';box.fire('input');assert.equal(open().length,0);assert.ok(!el.querySelector('.sm-none').hidden);
 const go=el.querySelector('[data-sm-search]');el.fire('click',go);assert.equal(asked,go,'On to the search inside the pages');C.SiteSearch=S;
 el.fire('click',el.querySelector('[data-sm-all]'));assert.equal(open().length,total);assert.ok(el.querySelector('.sm-none').hidden);assert.ok(!el.querySelector('.sm-topics').hidden);
 const moods=el.querySelectorAll('[name=sm-mood]');assert.equal(moods.length,M.MOODS.length);for(const m of moods)m.checked=m.value==='p';form.fire('change');assert.ok(open().includes('door')&&!open().includes('terms'));assert.equal(el.querySelectorAll('[data-sm-tile]').filter(x=>!x.hidden).length,topics());
 el.querySelector('[type=checkbox]').checked=true;form.fire('change');assert.ok(!open().includes('sewers'));end();
});
