'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.SEARCH_TEST_URL||'http://127.0.0.1:8873';
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});let n=0;const check=(v,m)=>{assert.ok(v,m);n++};
for(const lang of ['he','en'])for(const width of [1905,1000,390,320]){
 const touch=width<500,he=lang==='he',c=await browser.newContext({viewport:{width,height:touch?844:950},hasTouch:touch,isMobile:touch,reducedMotion:width===390?'reduce':'no-preference'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.addInitScript(()=>{window.wakes=[];const lock=()=>{const l=new EventTarget();l.release=async()=>{wakes.push('off')};return l};Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{wakes.push('on');return lock()}}});window.beeps=0;const A=window.AudioContext;window.AudioContext=class extends A{createOscillator(){beeps++;return super.createOscillator()}}});
 await p.clock.install();await p.goto(`${base}/${lang}/recipes/`);await p.locator('[data-action="privacy-reject"]').first().click();
 const shown=()=>p.locator('.inn-recipe:not([hidden])').evaluateAll(a=>a.map(x=>x.dataset.recipeCard).join()),dish=p.locator('.it-dish');
 check(await dish.count()===5&&await shown()==='bishops-bread-soup','Five dishes, one recipe');
 if(touch)await dish.nth(2).tap();else await dish.nth(2).click();check(await shown()==='lemon-cream-fish','Only the chosen recipe');check(await p.evaluate(()=>document.activeElement.id)==='recipe-lemon-cream-fish','Focus moves to it');
 await dish.nth(2).focus();await p.keyboard.press(he?'ArrowLeft':'ArrowRight');await p.keyboard.press('Enter');check(await shown()==='small-apple-turnover','Arrows and Enter');
 check((await p.locator('[data-it=guest]').getAttribute('src')).includes('gavroche'),'Gavroche comes for the turnover');
 await p.evaluate(()=>{location.hash='#recipe-bishops-bread-soup'});await p.waitForFunction(()=>!document.getElementById('recipe-bishops-bread-soup').hidden);check(await shown()==='bishops-bread-soup','A link to a recipe opens it');
 check((await p.evaluate(()=>wakes.length))===0,'The screen is left alone until cooking starts');
 await p.locator('[data-recipe-check="bishops-bread-soup:ingredient:1"]').first().check();await p.locator('.inn-recipe:not([hidden]) [data-recipe-cook]').click();const d=p.locator('dialog.ck');check(await d.isVisible(),'The cooking view opens');check((await p.evaluate(()=>wakes.join()))==='on','Now the screen stays lit');
 check(await d.locator('[data-recipe-check="bishops-bread-soup:ingredient:1"]').isChecked(),'Ticks travel with you');await d.locator('[data-recipe-check="bishops-bread-soup:ingredient:0"]').check();check(await p.locator('.inn-recipe [data-recipe-check="bishops-bread-soup:ingredient:0"]').isChecked(),'and back to the recipe');
 const next=d.locator('[data-ck=next]');check((await next.boundingBox()).height>=60,'Big enough for a wet finger');await next.click();await d.locator('.ck-body h3').press(he?'ArrowLeft':'ArrowRight');check((await d.locator('.ck-top p').textContent())===(he?'שלב 2 מתוך 3':'Step 2 of 3'),'Arrow to step two');
 check(await d.locator('[data-ck-time]').count()===2,'The two times of this step');await d.locator('[data-ck-time]').first().click();check((await d.locator('.ck-timers b').textContent())==='5:00','Five minutes');
 await p.clock.runFor(61000);check((await d.locator('.ck-timers b').textContent())==='3:59','It counts down');await next.click();check(await d.locator('.ck-timers > div').count()===1,'and goes on in the next step');
 await p.keyboard.press('Escape');check(!await d.isVisible(),'Escape closes');await p.waitForFunction(()=>wakes.join()==='on,off',null,{polling:50});n++;await p.clock.runFor(1000);check(/3:5\d/.test(await p.locator('.inn-recipe:not([hidden]) [data-recipe-cook]').textContent()),'The timer shows on the button that leads back');
 await p.locator('.inn-recipe:not([hidden]) [data-recipe-cook]').click();check((await d.locator('.ck-top p').textContent()).includes('3'),'Back to the same step');await p.clock.runFor(245000);check(await d.locator('.ck-timers .is-over').count()===1&&(await d.locator('[data-ck-alarm]').textContent()).length>5,'Time is up: shown and announced');check((await p.evaluate(()=>beeps))===0,'No sound unless chosen');
 check(await p.evaluate(()=>document.querySelector('.ck').scrollWidth<=innerWidth),'The cooking view fits '+width);await next.click();await next.click();check(!await d.isVisible(),'Done closes');
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No sideways scroll '+width);await p.emulateMedia({media:'print'});check(await p.locator('.inn-recipe').evaluateAll(a=>a.every(x=>x.getBoundingClientRect().height>300)),'The whole menu prints');
 check(!errors.length,errors.join());await c.close();
}
const c=await browser.newContext({javaScriptEnabled:false}),p=await c.newPage();await p.goto(base+'/he/recipes/');check(await p.locator('.recipe-method:visible').count()===5,'Without JavaScript all five recipes are open');
await browser.close();console.log(`Inn table: ${n} checks.`)})().catch(e=>{console.error(e);process.exit(1)});
