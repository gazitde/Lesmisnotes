// The musical is on the first screen: choosing a song, playing it and reaching any of the 38 songs each take one click.
const {chromium}=require('playwright');const assert=require('node:assert/strict');const base=process.env.SEARCH_TEST_URL||'http://localhost:8873';
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});let checks=0;const check=(ok,msg)=>{assert.ok(ok,msg);checks++};
for(const lang of ['he','en'])for(const width of [1920,1366,1024,768,390,320]){
 const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});const asked=[];await context.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin===new URL(base).origin)return r.continue();asked.push(u.href);return r.abort()});
 const page=await context.newPage(),name=lang+width;await page.goto(base+'/'+lang+'/home/');
 check(await page.locator('[data-home-song]').count()===7,'Seven songs '+name);
 const play=await page.locator('.now-play').boundingBox();check(play.y+play.height<=900,'Play button is on the first screen '+name);
 check(await page.locator('.home-novel-door').evaluate(e=>e.getBoundingClientRect().bottom<900),'Novel door is on the first screen '+name);
 check(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),'No sideways scroll '+name);
 check(!asked.some(u=>/youtube/.test(u)),'Nothing from YouTube before a click '+name);
 await page.locator('[data-home-song=stars]').click();check((await page.locator('#home-song-title').innerText()).includes('Stars'),'Song changes in place '+name);check(await page.locator('[data-home-song=stars]').getAttribute('aria-current')==='true','Chosen song is marked '+name);
 check(new URL(page.url()).pathname==='/'+lang+'/home/','No page change '+name);
 await page.locator('.now-play').click();const src=await page.locator('#now-screen iframe').getAttribute('src');check(src.startsWith('https://www.youtube-nocookie.com/embed/_6nTyXcmgLc')&&src.includes('autoplay=1'),'One click plays the song here '+name);
 await page.locator('[data-home-song=on-my-own]').click();check(await page.locator('#now-screen iframe').count()===0,'Changing song removes the player '+name);
 const first=await page.locator('.now-versions a').first().getAttribute('data-home-play');check(first===(lang==='he'?'Mea49KwLiMg':'d4sPDLqMxDs'),'The visitor’s language comes first '+name);
 for(const s of ['.stage-songs a','.now-versions a','.home-cast a','.home-about-musical a'])for(const e of await page.locator(s).all()){const b=await e.boundingBox();check(b.height>=44&&b.width>=44,s+' touch size '+name)}
 check(await page.locator('.home-cast a[href*="character-"]').count()===10,'Ten characters '+name);for(const r of ['musical-journey','story','israel','special-events','before'])check(await page.locator('.home-about-musical a[href*="/'+r+'/"]').count()===1,r+' is one click away '+name);
 await page.goto(base+'/'+lang+'/musical-journey/');check(await page.locator('[data-songbook-stop]').count()===38,'All songs listed '+name);
 check(await page.locator('#show-slide').count()===0,'Plot still closed '+name);
 await page.locator('[data-songbook-stop=stars]').click();check(await page.locator('#show-slide').count()===0&&(await page.locator('.ev-card').innerText()).includes('Stars'),'A light shows its song first '+name);await page.locator('.ev-open').click();check(await page.locator('#show-current-title').isVisible(),'One more click opens it '+name);check((await page.locator('#show-slide').innerText()).includes('Stars'),'The right song opens '+name);
 check(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),'Journey fits '+name);
 await page.goBack();check(await page.locator('main').isVisible(),'Back works '+name);
 await page.goto(base+'/'+lang+'/home/');if(await page.locator('.menu-btn').isVisible())await page.locator('.menu-btn').click();
 await page.locator('.nav-hub').first().click();await page.waitForURL('**/'+lang+'/musical/');check(await page.locator('#musical-spotlight').isVisible(),'The heading itself is a link '+name);
 // A returning visitor who allowed it gets the resume line above the songs.
 await page.goto(base+'/'+lang+'/home/');await page.evaluate(()=>localStorage.setItem('barricade-last-journey',JSON.stringify({id:'first',route:'story',updatedAt:1})));await page.locator('.privacy-banner [data-action="privacy-open"]').click();await page.locator('#privacy-functional').check();await page.locator('#privacy-analytics').uncheck();await page.locator('[data-action="privacy-save"]').click();await page.reload();
 check(await page.locator('.home-memory').evaluate(e=>e.getBoundingClientRect().top<document.querySelector('.home-stage').getBoundingClientRect().top),'Resume is above the songs '+name);
 await context.close();
}
await browser.close();console.log('PASS: '+checks+' home stage checks.');
})().catch(e=>{console.error(e);process.exit(1)});
