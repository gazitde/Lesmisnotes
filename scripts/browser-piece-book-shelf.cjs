'use strict';
// The five volumes: pointer, touch, keyboard, both languages, still and narrow.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.SEARCH_TEST_URL||'http://127.0.0.1:8873';
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});let n=0;const check=(v,m)=>{assert.ok(v,m);n++};
for(const lang of ['he','en'])for(const width of [1905,1100,390,320]){
 const touch=width<500,c=await browser.newContext({viewport:{width,height:touch?844:950},hasTouch:touch,isMobile:touch,reducedMotion:width===390?'reduce':'no-preference'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.goto(`${base}/${lang}/novel-journey/`);await p.locator('[data-action="privacy-reject"]').first().click();
 const tabs=p.locator('[role=tab]'),open=()=>p.locator('.bs-volume:visible').evaluateAll(a=>a.map(x=>x.dataset.readerPart).join());
 check(await tabs.count()===5&&await open()==='p1','Five volumes, the first is open');
 const go=p.locator('.reader-start .btn').first();check((await go.getAttribute('href')).endsWith('focus=chapter%3Ap1-b1-c1'),'A newcomer starts with the first chapter');
 if(touch)await tabs.nth(2).tap();else await tabs.nth(2).click();check(await open()==='p3','A press pulls out the third volume');check(!p.url().includes('#'),'The address stays clean');
 await tabs.nth(2).focus();await p.keyboard.press(lang==='he'?'ArrowLeft':'ArrowRight');check(await open()==='p4','The arrow goes the way the shelf reads');
 check(await p.evaluate(()=>document.activeElement.getAttribute('aria-selected'))==='true','Focus follows the volume');
 await p.keyboard.press('Home');check(await open()==='p1','Home');await p.keyboard.press('End');check(await open()==='p5','End');
 const at=()=>p.evaluate(()=>document.activeElement.dataset.c);
 await p.locator('.bs-volume:visible .bs-pages ol a').first().focus();await p.keyboard.press(lang==='he'?'ArrowLeft':'ArrowRight');check(await at()==='p5-b1-c2','Arrows walk between chapters');
 await p.keyboard.press('ArrowDown');check(/^p5-b1-c([3-9]|1\d)$/.test(await at()),'Down goes to the row below');await p.keyboard.press('ArrowUp');check(await at()==='p5-b1-c2','and back');
 check(await p.locator('.bs-volume:visible .bs-pages ol a[tabindex="0"]').count()===1,'One stop for Tab among the chapters');
 const size=await p.locator('.bs-volume:visible .bs-pages ol a').first().boundingBox();check(size.width>=44&&size.height>=44,'Chapters are 44 px');
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No sideways scroll '+width);
 if(width===390)check(await p.evaluate(()=>getComputedStyle(document.querySelector('.bs-volume:not([hidden]) .bs-title img')).animationName)==='none','Still when asked');
 // A chapter that was read comes back coloured, with the ribbon on it.
 await p.goto(`${base}/${lang}/novel-journey/?focus=chapter%3Ap2-b3-c2`);await p.locator('[data-completion-mark="p2-b3-c2"]').click();await p.goto(`${base}/${lang}/novel-journey/`);
 check(await open()==='p2','The shelf opens at the volume that is being read');const here=p.locator('[data-c="p2-b3-c2"]');check(/is-read/.test(await here.getAttribute('class'))&&/is-here/.test(await here.getAttribute('class')),'Read, and the ribbon is here');
 check((await here.getAttribute('aria-label')).includes(lang==='he'?'קראתם':'read'),'Said, not only coloured');check((await p.locator('.reader-start .btn').first().getAttribute('href')).includes('chapter%3Ap2-b3-c2'),'Carry on from where you stopped');
 await p.goto(`${base}/${lang}/novel-journey/#reader-part-overview-p4`);await p.reload();check(await open()==='p4','A direct link opens its volume');
 check(!errors.length,errors.join());await c.close();
}
const c=await browser.newContext({javaScriptEnabled:false}),p=await c.newPage();await p.goto(base+'/he/novel-journey/');check(await p.locator('.bs-volume:visible').count()===5,'Without JavaScript all five volumes are open');
await browser.close();console.log(`Book shelf: ${n} checks.`)})().catch(e=>{console.error(e);process.exit(1)});
