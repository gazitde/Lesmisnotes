'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
for(const lang of ['en','he'])test(`direct arrivals distinguish novel and musical journeys (${lang})`,()=>{
 const musical=['before','musical','story','listening','screen','watch','special-events','israel'];
 for(const route of [...musical,'novel','hugo','compare']){
  const html=fs.readFileSync(`dist/${lang}/${route}/index.html`,'utf8');
  const nav=html.match(/<nav class="audience-wayfinding wrap"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert.ok(nav,route);
  assert.ok(nav.includes(musical.includes(route)?(lang==='en'?'Musical guide':'מסלול המחזמר'):route==='compare'?(lang==='en'?'From novel to stage':'מהספר אל הבמה'):(lang==='en'?'Novel guide':'מסלול הספר')),route);
  for(const [,target] of nav.matchAll(/href="([^\"]+)"/g)){
   assert.ok(target.startsWith(`/${lang}/`));
   assert.ok(fs.existsSync('dist'+target.split('?')[0]+'index.html'),target);
  }
  assert.ok(nav.includes(`<a class="journey-switch" href="/${lang}/${musical.includes(route)?'novel-journey':'musical'}/">`),'One click to the other audience');
  assert.doesNotMatch(nav,/data-action="enable-spoilers"|data-profile-link|character-/);
 }
 const home=fs.readFileSync(`dist/${lang}/home/index.html`,'utf8');
 assert.ok(home.includes(lang==='en'?'Here for the novel?':'באתם בשביל הספר?'));
 assert.equal((home.match(/data-home-song=/g)||[]).length,7,'The musical itself is on the first screen');
});
test('six clear route groups keep the musical plot separate from the reading entrance',()=>{
 const app=fs.readFileSync('dist/app.js','utf8');
 assert.match(app,/learn:\{title:.*?pages:\['novel-journey','novel','hugo','names','reading-2027'\]/);
 assert.match(app,/watch:\{title:.*?pages:\['musical-journey','musical','before','story','synopsis'/);
 assert.match(app,/people:\{title:.*?hub:'characters',pages:\['characters'\]/);
 assert.match(app,/context:\{title:.*?pages:\['my-story','ideas','history','timeline','resources'\]/);
 const meta=JSON.parse(fs.readFileSync('config/metadata.json','utf8')).pages;
 assert.match(meta['novel-journey'].title.en,/reading journey/);
 assert.match(meta.novel.title.en,/novel.*recap/);
 assert.match(meta.story.title.en,/spoilers hidden/);assert.match(meta.synopsis.title.en,/musical synopsis/);
});
