'use strict';
// The concert stage in a real browser: pointer, touch, keyboard, deep links, both languages, quiet motion and narrow screens.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.SEARCH_TEST_URL||'http://localhost:8873';let checks=0;const check=(v,m)=>{assert.ok(v,m);checks++};
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
for(const lang of ['he','en'])for(const width of [1905,390,320]){const at=` ${lang}/${width}`,phone=width<500;
 const context=await browser.newContext({viewport:{width,height:phone?844:950},hasTouch:phone,isMobile:phone,reducedMotion:width===320?'reduce':'no-preference'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
 await page.goto(`${base}/${lang}/special-events/`);await page.evaluate(()=>window.SitePrivacy.choose({functional:false,analytics:false,media:false}));await page.locator('.piece-evenings.is-live').waitFor();
 const year=id=>page.locator(`[data-ev-year="${id}"]`),press=l=>phone?l.tap():l.click(),answer=id=>year(id).innerText(),shown=()=>page.locator('.special-event:visible').evaluateAll(l=>l.map(e=>e.id).join());
 check(await shown()==='concert-1995','One story is open'+at);check((await answer('concert-2010')).includes(lang==='he'?'אלפי בו':'Alfie Boe'),'Valjean is answered for every year'+at);
 await press(page.locator('[data-ev-role="fantine"]'));check((await page.locator('#ev-title').innerText()).includes(lang==='he'?'שרה את פנטין':'sang Fantine'),'The question follows the role'+at);
 check((await answer('concert-2010')).includes(lang==='he'?'ליה סלונגה':'Lea Salonga')&&(await answer('album-2026')).includes(lang==='he'?'קייטי הול':'Katie Hall'),'A role is followed through the evenings'+at);
 await press(year('concert-2019'));check(await shown()==='concert-2019','Choosing an evening opens its story'+at);check(await page.locator('.ev-cast button').count()===7,'The evening brings its own people'+at);check(await page.locator('[data-ev-role="fantine"]').getAttribute('aria-pressed')==='true','The role stays chosen'+at);check(await page.locator('.ev-years [aria-current]').count()===1,'One current evening'+at);
 await year('concert-2019').focus();await page.keyboard.press(lang==='he'?'ArrowLeft':'ArrowRight');check(await shown()==='gala-2025'&&await year('gala-2025').evaluate(e=>e===document.activeElement),'Arrow keys follow the reading direction'+at);
 check(await page.locator('.ev-cast [aria-pressed="true"]').count()===2,'Both guests who sang Fantine are lit'+at);check(await page.locator('[data-ev-encore]').isHidden(),'The encore belongs to 1995'+at);
 await press(year('concert-1995'));await press(page.locator('[data-ev-encore]'));if(width!==320)check(await page.locator('.ev-encore li.on').count()<17,'The lights come one by one'+at);await page.waitForFunction(()=>document.querySelectorAll('.ev-encore li.on').length===17,null,{timeout:9000});check(await page.locator('.ev-encore li').count()===17,'Seventeen Valjeans'+at);check((await page.locator('.ev [role=status]').textContent()).length>20,'The encore is told in words'+at);
 await press(page.locator('[data-ev-encore]'));check(await page.locator('.ev-encore').isHidden()&&await page.locator('.ev-cast').isVisible(),'Back to the cast'+at);
 check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No overflow'+at);
 check(await page.locator('.ev a:visible,.ev button:visible').evaluateAll(l=>l.every(e=>{const b=e.getBoundingClientRect();return b.width>=44&&b.height>=44})),'Comfortable targets'+at);
 check(await page.locator('.ev-years a,.ev-name').evaluateAll(l=>l.every(e=>e.scrollWidth<=e.clientWidth+1)),'Names stay inside their places'+at);
 await page.evaluate(()=>document.documentElement.setAttribute('data-text','xl'));check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No overflow with the largest text'+at);
 // Direct links.
 await page.goto(`${base}/${lang}/special-events/?focus=event%3Agala-2025`);await page.waitForFunction(()=>document.activeElement?.id==='gala-2025');check(await shown()==='gala-2025','A direct link opens its evening'+at);
 await page.locator('[data-action=language]').click();await page.waitForFunction(()=>document.activeElement?.id==='gala-2025');check(await shown()==='gala-2025','Changing language keeps the evening'+at);
 await page.goto(`${base}/${lang}/special-events/#album-2026`);await page.waitForFunction(()=>document.querySelector('[data-ev-year="album-2026"]')?.hasAttribute('aria-current'));check(await shown()==='album-2026','A fragment opens its evening'+at);check(await page.locator('#album-2026').evaluate(e=>{const t=e.getBoundingClientRect().top;return t>=40&&t<innerHeight*.6}),'And the story is in view'+at);
 // Arriving from another page without a reload.
 await page.goto(`${base}/${lang}/screen/`);await page.locator('.special-events-door a').click();await page.locator('.piece-evenings.is-live').waitFor();check(await page.locator('.ev-cast button').count()>6,'Works when reached from inside the site'+at);
 check(errors.length===0,errors.join('; ')+at);await context.close()}
for(const lang of ['he','en']){const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}}),page=await context.newPage();await page.goto(`${base}/${lang}/special-events/`);check(await page.locator('.special-event:visible').count()===5,'Every story reads without JavaScript');await page.locator('[data-ev-year="concert-2019"]').click();await page.waitForTimeout(900);check(await page.locator('#concert-2019').evaluate(e=>e.getBoundingClientRect().top<400),'Years are ordinary links');await context.close()}
await browser.close();console.log(`Concert stage: ${checks} browser checks passed, HE/EN at 1905/390/320, touch, keyboard, quiet motion and no JavaScript.`)})().catch(e=>{console.error(e);process.exit(1)});
