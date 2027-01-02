// The whole journey through the sewers, quickly: by finger and by keyboard, and with everything held still. Then the hands-on
// moments at their real pace: walking, covering the flame, the mud, going on without light. And the readable way when there is no WebGL.
'use strict';
const {chromium}=require('playwright');const base=process.env.SEARCH_TEST_URL||'http://localhost:8873';let checks=0,browser;
const check=(ok,label)=>{if(!ok)throw new Error(label);checks++};
const SEEN='barricade-sewers-seen',PLACE='barricade-sewers';
async function visit({lang='he',width=390,height=844,keys=false,calm=false,place=0,memo=null}={}){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:!keys&&width<700,reducedMotion:calm?'reduce':'no-preference'}),page=await ctx.newPage(),errors=[];await ctx.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin||/^(data|blob):/.test(r.request().url())?r.continue():r.abort());page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`${base}/${lang}/sewers/`);await page.waitForFunction(()=>window.Sewers?._s());
 if(await page.locator('.privacy-banner button').count()){await page.locator('.privacy-banner button').first().click();await page.waitForTimeout(300)}
 if(place||memo){await page.evaluate(([a,b,p,m])=>{if(p)SitePrivacy.save(b,String(p));if(m)SitePrivacy.save(a,JSON.stringify(m))},[SEEN,PLACE,place,memo]);await page.reload();await page.waitForFunction(()=>window.Sewers?._s())}
 const now=()=>page.evaluate(()=>{const S=Sewers._s();return {state:S.state,set:document.querySelector('.sw-stage').dataset.set,say:document.querySelector('.sw-say').textContent,oil:S.oil,light:S.light,force:S.force,heard:S.heard,cover:!!S.cover,mud:S.mud&&S.mud.p,go:S.go&&S.go.p,walk:S.walk,hand:S.hand,ids:S.spots.map(q=>q.id),acts:document.querySelectorAll('.sw-acts button').length}});
 // where on the screen a finger has to be for the light to fall on a thing
 const at=id=>page.evaluate(id=>{const S=Sewers._s(),q=S.spots.find(q=>q.id===id),r=document.querySelector('.sw-canvas').getBoundingClientRect(),w=S.win,sp=Math.max(S.set.view.span||1,w[0]);if(!q)return null;let x=w[0]<.98?.5+(q.x-.5)/sp:(q.x-S.pan[0])/w[0]+.5;const y=w[1]<.98?q.y:(q.y-S.pan[1])/w[1]+.5;if(S.mir)x=1-x;return [r.x+x*r.width,r.y+(1-y)*r.height]},id);
 return {ctx,page,errors,now,at,until:(f,a,t=90000)=>page.waitForFunction(f,a,{timeout:t,polling:60}),start:()=>page.locator('.sw-start').click()};
}
// On an opening that is not the way, he comes back; a test that wants to get through asks the page which one is.
const pick=()=>{const S=Sewers._s(),c=S.plan?.[S.step]?.c,ids=S.spots.filter(q=>!q.el.disabled).map(q=>q.id),right=S.hand?'b':c&&Sewers.corners[c][3];return ids.find(i=>i==='x')||S.spots.find(q=>q.kind!=='way'&&!q.el.disabled)?.id||(ids.includes(right)?right:ids.find(i=>i==='right'||i==='down')||ids[0])};
(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 for(const [lang,width,keys,calm] of [['he',390,false,false],['en',390,true,false],['he',1905,true,true]]){
  const {ctx,page,errors,now}=await visit({lang,width,height:width>700?950:844,keys,calm});
  check(await page.locator('.sw-spoil').isVisible(),'Spoiler warning at the door');check(await page.locator(`.sw-spoil a[href="/${lang}/door/"]`).isVisible(),'And somewhere else to go');check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Door fits');
  await page.evaluate(()=>{window.Sewers._s().fast=true});if(keys){await page.focus('.sw-start');await page.keyboard.press('Enter')}else await page.locator('.sw-start').click();
  await page.waitForTimeout(300);
  if(await page.locator('.sw-stage').getAttribute('data-state')!=='play'){check(await page.locator('.sw-read details').getAttribute('open')!==null,'Without WebGL the readable journey opens');await ctx.close();continue}
  check(await page.evaluate(()=>document.querySelector('.site-footer, footer').inert),'The page behind is out of reach');
  if(keys)await page.evaluate(()=>{Sewers._s().key=true});
  const seen=new Set(),dots=new Set(),sets=new Set(),until=Date.now()+240000;let named=true;
  while(Date.now()<until){const s=await now();if(s.state!=='play')break;const w=await page.evaluate(()=>[document.querySelector('.sw-where b').textContent,[...document.querySelectorAll('.sw-dots li')].findIndex(x=>x.className==='is-now')]);if(w[0]){seen.add(w[0]);dots.add(w[0]+w[1])}sets.add(s.set);
   if(s.acts){if(keys){await page.locator('.sw-acts button').first().focus();await page.keyboard.press('Enter')}else await page.locator('.sw-acts button').first().click({timeout:1500}).catch(()=>{})}
   else if(s.ids.length){const id=await page.evaluate(pick);if(id){const b=page.locator(`[data-spot="${id}"]`);named&&=!!(await b.textContent({timeout:800}).catch(()=>'gone')).trim();if(keys){await b.focus({timeout:800}).catch(()=>{});await page.keyboard.press('Enter')}else await b.evaluate(e=>e.click()).catch(()=>{})}}
   await page.waitForTimeout(90)}
  const tag=lang+width;check((await now()).state==='end','The journey ends '+tag+': '+[...seen].join(', '));check(seen.size>=9,'All stations were visited '+tag);check([...dots].every(d=>/[0-8]$/.test(d))&&new Set([...dots].map(d=>d.slice(-1))).size===9,'The progress dots follow the stations '+[...dots].join(', '));check(named,'Everything that can be touched has a name');check(['gate','sat','key','open','out','javert'].every(x=>sets.has(x)),'He sits down, the gate opens, and they are out: '+[...sets].join());
  check(await page.evaluate(()=>!document.querySelector('[data-sw-inert]')&&document.activeElement?.tagName==='H2'),'The page is back and the ending has focus');
  const wa=await page.locator('.sw-end .share-wa').getAttribute('href');check(wa.includes(encodeURIComponent(`https://www.lesmisnotes.com/${lang}/sewers/`)),'The ending shares this page');check((await page.locator('.sw-verdict').textContent()).length>20,'The ending tells how this journey went');check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'The ending fits');check(errors.length===0,errors.join('; '));await ctx.close();
 }
 if(!checks)return;
 // walking: he goes while the light is held there, stops when it is let go, and a wrong way costs something
 {const v=await visit(),{page}=v;await v.start();await page.waitForTimeout(300);if((await v.now()).state==='play'){
  await v.until(()=>Sewers._s().spots.some(q=>q.id==='left')&&Sewers._s().shade>.7);const [x,y]=await v.at('left');await page.mouse.move(x,y,{steps:3});await page.mouse.down();await v.until(()=>Sewers._s().go?.p>.4);await page.mouse.up();await page.waitForTimeout(400);const a=(await v.now()).go;await page.waitForTimeout(900);const b=(await v.now()).go;check(a>.35&&Math.abs(a-b)<.02,`He stands where he was let go: ${a} ${b}`);
  await page.mouse.down();await v.until(()=>!Sewers._s().spots.some(q=>q.id==='left')&&!Sewers._s().go);await page.mouse.up();let s=await v.now();check(s.oil<1&&s.force<1,'The wrong way costs oil and strength');check(s.say.length>20,'With the reason');
  const [x2,y2]=await v.at('right');await page.mouse.move(x2,y2,{steps:3});await page.mouse.down();await v.until(()=>document.querySelector('.sw-stage').dataset.set==='narrow');await page.mouse.up();await v.until(()=>localStorage.getItem('barricade-sewers')==='1');
  const before=(await v.now()).oil;await page.reload();await page.waitForFunction(()=>window.Sewers?._s());await v.start();await v.until(()=>document.querySelector('.sw-stage').dataset.set==='narrow');s=await v.now();check(Math.abs(s.oil-before)<.01,'The flame is the same after coming back');check(!v.errors.length,v.errors.join())}await v.ctx.close()}
 // the patrol: a still hand is not heard, a moving one is
 for(const noisy of [false,true]){const v=await visit({place:2}),{page}=v;await v.start();await page.waitForTimeout(300);if((await v.now()).state==='play'){
  await v.until(()=>/כסו/.test(document.querySelector('.sw-say').textContent));await page.mouse.move(200,480);await page.mouse.down();await v.until(()=>Sewers._s().cover);await page.waitForTimeout(3600);check((await v.now()).light<.2,'The flame is covered');
  if(noisy){await page.waitForTimeout(600);await page.mouse.move(290,430,{steps:3});await v.until(()=>Sewers._s().heard>0);check((await v.now()).oil<1,'Being heard costs oil');await v.until(()=>/להוריד את היד|שקט/.test(document.querySelector('.sw-say').textContent)&&!Sewers._s().patTo)}
  else{await v.until(()=>/להוריד את היד/.test(document.querySelector('.sw-say').textContent));check((await v.now()).heard===0,'Nobody heard a thing')}
  await page.mouse.up();await v.until(()=>!Sewers._s().cover);check(!v.errors.length,v.errors.join())}await v.ctx.close()}
 // the mud: it lasts as long as the arms do
 for(const force of [1,.1]){const v=await visit({place:5,memo:{n:0,r:{at:0,plan:[{i:5},{i:6},{i:7},{i:8}],oil:.5,force}}}),{page}=v;await v.start();await page.waitForTimeout(300);if((await v.now()).state==='play'){
  await page.evaluate(()=>{const S=Sewers._s();S.R.quality(.3)});await v.until(()=>!!document.querySelector('.sw-lift'));await page.mouse.move(195,320);await page.mouse.down();await v.until(()=>Sewers._s().mud?.p>.3);
  if(force===1){await page.mouse.up();await page.waitForTimeout(300);const a=(await v.now()).mud;await page.waitForTimeout(700);check((await v.now()).mud<=a,'Letting go stops him');await page.mouse.down();await v.until(()=>!document.querySelector('.sw-lift'));check(await page.evaluate(()=>Sewers._s().dips)===0,'A rested man gets across')}else{await v.until(()=>Sewers._s().dips===1);check(/לשחרר/.test((await v.now()).say),'A tired one has to let go for a moment')}
  await page.mouse.up();check(!v.errors.length,v.errors.join())}await v.ctx.close()}
 // no flame left: a stretch by touch, and then on
 {const v=await visit({place:3,memo:{n:2,r:{at:3,plan:[{i:0},{i:1,c:'n0'},{i:2,p:'behind'},{i:3,m:1},{i:4},{i:5},{i:6},{i:7},{i:8}],oil:0,force:.5}}}),{page}=v;await v.start();await page.waitForTimeout(300);if((await v.now()).state==='play'){
  await v.until(()=>Sewers._s().hand&&Sewers._s().spots.length);await page.waitForTimeout(2500);await page.mouse.move(40,300,{steps:4});await v.until(()=>/אבן/.test(document.querySelector('.sw-say').textContent));const [x,y]=await v.at('b');await page.mouse.move(x,y,{steps:6});await v.until(()=>/אין קיר/.test(document.querySelector('.sw-say').textContent));await page.mouse.down();await v.until(()=>document.querySelector('.sw-stage').dataset.set==='grand');await page.mouse.up();const s=await v.now();check(s.oil>.2&&!s.hand,'A small flame again, and the journey goes on');check(!v.errors.length,v.errors.join())}await v.ctx.close()}
 // small, large and plain: nothing sticks out
 for(const [width,height,attr] of [[320,640,{}],[390,844,{'data-text':'xl'}],[1905,950,{'data-contrast':'strong'}]]){const v=await visit({width,height,place:4});await v.page.evaluate(a=>{for(const k in a)document.documentElement.setAttribute(k,a[k])},attr);check(await v.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Door fits at '+width);await v.start();await v.page.waitForTimeout(2500);if((await v.now()).state==='play')check(await v.page.evaluate(()=>{const r=document.querySelector('.sw-say').getBoundingClientRect(),b=document.querySelector('.sw-bar').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.top>b.bottom-30}),'The words fit at '+width);await v.ctx.close()}
 console.log(`Sewers: ${checks} checks passed.`)})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>browser?.close());
