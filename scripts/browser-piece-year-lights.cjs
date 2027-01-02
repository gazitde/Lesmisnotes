'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.SEARCH_TEST_URL||'http://127.0.0.1:8873';
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});let n=0;const check=(v,m)=>{assert.ok(v,m);n++};
for(const lang of ['he','en'])for(const width of [1905,1000,390,320]){
 const touch=width<500,c=await browser.newContext({viewport:{width,height:touch?844:950},hasTouch:touch,isMobile:touch,reducedMotion:width===390?'reduce':'no-preference'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.clock.setFixedTime(new Date(2027,2,14,12));await p.goto(`${base}/${lang}/reading-2027/`);await p.locator('[data-action="privacy-reject"]').first().click();
 const year=p.getByRole('slider'),now=()=>year.getAttribute('aria-valuenow').then(Number),date=()=>p.locator('[data-yl=date]').textContent(),he=lang==='he';
 check(await now()===73,'Opens on today');check(await date()===(he?'14 במרץ':'March 14'),'Today’s date');check((await p.locator('[data-yl=when]').textContent())===(he?'הפרק של היום':'Today’s chapter'),'Said in words');
 const id=await p.evaluate(()=>window.EXTRA_CONTENT.chapterCompanion.chapters[72].id);check((await p.locator('[data-yl=notes]').getAttribute('href'))===`/${lang}/novel-journey/?focus=chapter%3A${id}&essays=all`,'Its own companion');
 await year.focus();await p.keyboard.press(he?'ArrowLeft':'ArrowRight');check(await now()===74,'A day on');await p.keyboard.press(he?'ArrowRight':'ArrowLeft');check(await now()===73,'A day back');
 await p.keyboard.press('ArrowDown');check(await date()===(he?'14 באפריל':'April 14'),'A month on');await p.keyboard.press('End');check(await now()===365,'End');await p.keyboard.press('Home');check(await now()===1,'Home');
 check((await year.getAttribute('aria-valuetext')).includes(he?'1 בינואר':'January 1'),'The slider speaks');
 // Touch the light of 31 October: the last one in the tenth row.
 const row=p.locator('.yl-wire').nth(9);await row.scrollIntoViewIfNeeded();const b=await row.boundingBox(),x=he?b.x+2:b.x+b.width-2,y=b.y+b.height/2;if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);check(await date()===(he?'31 באוקטובר':'October 31'),'The nearest light answers');
 if(!touch){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(he?b.x+b.width-3:b.x+3,y,{steps:5});await p.mouse.up();check(await date()===(he?'1 באוקטובר':'October 1'),'Dragging runs along the month')}
 await p.locator('[data-yl=next]').click();check(await date()===(touch?he?'1 בנובמבר':'November 1':he?'2 באוקטובר':'October 2'),'Next day');check((await p.locator('[data-yl=live]').textContent()).length>5,'and it is announced');
 await p.locator('.yl-parts .p5').click();check((await p.locator('#year-today-title').textContent()).match(he?/חלק 5, ספר 1, פרק 1/:/Part 5, Book 1, Chapter 1/),'To the start of the fifth part');check(await p.locator('.yl-parts .p5').getAttribute('aria-pressed')==='true','Marked');
 await p.locator('[data-yl=now]').click();check(await now()===73,'Back to today');
 await p.locator('.year-candles input').nth(2).focus();await p.keyboard.press('Space');check(await p.locator('.year-question:visible').count()===1,'One question at a time');await p.keyboard.press('ArrowRight');check(await p.locator('.year-question:visible').count()===1,'Arrows light the next candle');
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No sideways scroll '+width);
 if(width===390)check(await p.evaluate(()=>getComputedStyle(document.querySelector('.is-today'),'::after').animationName)==='none','Still when asked');
 check(!errors.length,errors.join());await c.close();
}
await browser.close();console.log(`Year of lights: ${n} checks.`)})().catch(e=>{console.error(e);process.exit(1)});
