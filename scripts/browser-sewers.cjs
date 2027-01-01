// The whole journey through the sewers, quickly: by pointer and by keyboard, and the readable way when there is no WebGL.
'use strict';
const {chromium}=require('playwright');const base=process.env.SEARCH_TEST_URL||'http://localhost:8873';let checks=0,browser;
const check=(ok,label)=>{if(!ok)throw new Error(label);checks++};
(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 for(const [lang,width,keys] of [['he',390,false],['en',390,true]]){
  const ctx=await browser.newContext({viewport:{width,height:700},hasTouch:!keys}),page=await ctx.newPage(),errors=[];await ctx.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin||/^(data|blob):/.test(r.request().url())?r.continue():r.abort());page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`${base}/${lang}/sewers/`);await page.waitForFunction(()=>window.Sewers?._s());
  if(await page.locator('.privacy-banner button').count()){await page.locator('.privacy-banner button').first().click();await page.waitForTimeout(300)}
  await page.evaluate(()=>{window.Sewers._s().fast=true});
  check(await page.locator('.sw-spoil').isVisible(),'Spoiler warning at the door');check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Door fits');
  if(keys){await page.focus('.sw-start');await page.keyboard.press('Enter')}else await page.locator('.sw-start').click();
  await page.waitForTimeout(300);
  if(await page.locator('.sw-stage').getAttribute('data-state')!=='play'){check(await page.locator('.sw-read details').getAttribute('open')!==null,'Without WebGL the readable journey opens');await ctx.close();continue}
  check(await page.evaluate(()=>document.querySelector('.site-footer, footer').inert),'The page behind is out of reach');
  const seen=new Set(),dots=new Set(),until=Date.now()+240000;let n=0;
  while(Date.now()<until){const s=await page.evaluate(()=>({state:document.querySelector('.sw-stage').dataset.state,where:document.querySelector('.sw-where b').textContent,dot:[...document.querySelectorAll('.sw-dots li')].findIndex(x=>x.className==='is-now'),spots:[...document.querySelectorAll('.sw-spot:not(:disabled)')].filter(e=>getComputedStyle(e).visibility==='visible').map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}),acts:document.querySelectorAll('.sw-acts button').length}));
   if(s.state!=='play')break;seen.add(s.where);if(s.where)dots.add(s.where+s.dot);
   if(keys){if(s.spots.length){await page.waitForTimeout(300);if(s.spots.length===n)await page.keyboard.press('Tab');n=s.spots.length}else n=0;if(s.spots.length||s.acts)await page.keyboard.press('Enter')}
   else if(s.spots.length){const [x,y]=s.spots[n++%s.spots.length];if(x>0&&x<width)await page.mouse.click(x,y)}else if(s.acts)await page.locator('.sw-acts button').last().click({timeout:1500}).catch(()=>{});
   await page.waitForTimeout(140)}
  check(await page.locator('.sw-stage').getAttribute('data-state')==='end','The journey ends '+lang+': '+[...seen].join(', '));check(seen.size>=9,'All stations were visited '+lang);check([...dots].every(d=>/[0-8]$/.test(d))&&new Set([...dots].map(d=>d.slice(-1))).size===9,'The progress dots follow the stations '+[...dots].join(', '));
  check(await page.evaluate(()=>!document.querySelector('[data-sw-inert]')&&document.activeElement?.tagName==='H2'),'The page is back and the ending has focus');
  check((await page.locator('.sw-end .share-wa').getAttribute('href')).includes(encodeURIComponent(`https://www.lesmisnotes.com/${lang}/sewers/`)),'The ending shares this page');check(errors.length===0,errors.join('; '));await ctx.close();
 }
 console.log(`Sewers: ${checks} checks passed.`)})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>browser?.close());
