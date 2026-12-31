'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.SEARCH_TEST_URL||'http://127.0.0.1:8873';let checks=0;const ok=(v,m)=>{assert(v,m);checks++};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 const open=async(width,o={})=>{const c=await b.newContext({viewport:{width,height:900},...o});await c.route('**/*',r=>/^(data|blob)|127\.0\.0\.1|localhost/.test(r.request().url())?r.continue():r.abort());const p=await c.newPage();p.errors=[];p.on('pageerror',e=>{if(!/^Transition was aborted/.test(e.message))p.errors.push(e.message)});return [c,p]};
 for(const lang of ['he','en'])await Promise.all([1905,1000,390,320].map(async width=>{const [c,p]=await open(width);
  for(const r of ['paris-1980','prices','names','timeline']){await p.goto(`${base}/${lang}/${r}/`);for(const full of [false,true]){
   if(full){await p.locator('.note-hidden [data-action=enable-spoilers]').first().click();const yes=p.locator('[data-action=confirm-spoilers]');if(await yes.count()&&await yes.isVisible())await yes.click();ok(await p.locator('.note-hidden').count()===0,'Opened '+r)}
   ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),`No sideways scroll ${lang}/${r}/${width}`);
   const small=await p.evaluate(()=>[...document.querySelectorAll('.notes-page :is(button,summary,.wage-pick label)')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43).map(e=>e.className));ok(!small.length,`Touch targets ${r}/${width}: ${small}`)}
   await p.evaluate(()=>{document.querySelectorAll('.header [data-action=spoilers],[data-action=hide-spoilers]')[0]?.click()});await p.evaluate(()=>localStorage.clear())}
  ok(!p.errors.length,p.errors.join());await c.close()}));
 {const [c,p]=await open(1280);await p.goto(base+'/en/prices/');const days=()=>p.locator('.is-mark [data-sous]').innerText();ok(/73/.test(await days()),'Labourer');await p.locator('input[value=load]').focus();await p.keyboard.press('ArrowRight');ok(/183/.test(await days()),'Arrow keys change the wage: '+await days());
  await p.goto(base+'/en/timeline/');await p.click('[data-lane=h]');ok(await p.locator('[data-lane=h][aria-pressed=true]').count()===1&&await p.locator('.lanes li:visible').count()<20,'One lane');await p.click('[data-lane=""]');ok(await p.locator('.lanes li[hidden]').count()===0,'All lanes');
  await p.goto(base+'/en/names/');await p.locator('.legend summary').first().focus();await p.keyboard.press('Enter');ok(await p.locator('.legend[open]').count()===1,'A legend opens from the keyboard');
  await p.click('.lang-btn');await p.waitForTimeout(300);ok(/\/he\/names\//.test(p.url())&&await p.locator('.name-list li').count()===10,'Language switch keeps the page');
  await p.goto(base+'/en/home/');await p.locator('.home-notes a').nth(1).click();await p.waitForURL('**/en/prices/');await p.waitForSelector('.price-ladder');ok(true,'Home leads there');await p.goBack();await p.waitForSelector('.home-notes');ok(true,'And back');ok(!p.errors.length,p.errors.join());await c.close()}
 {const [c,p]=await open(1280,{javaScriptEnabled:false});await p.goto(base+'/he/names/');ok(await p.locator('.legend').count()===6&&await p.locator('.name-list li').count()===10,'Readable without scripts');await c.close()}
 await b.close();console.log(`PASS: ${checks} background-page checks.`)})().catch(e=>{console.error(e);process.exit(1)});
