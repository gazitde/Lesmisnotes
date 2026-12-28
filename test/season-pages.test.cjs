'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ctx={window:{}};
vm.runInNewContext(fs.readFileSync('dist/extras.js','utf8'),ctx);
const {chapterCompanion:{chapters},gallery}=ctx.window.EXTRA_CONTENT;
const xml=fs.readFileSync('dist/sitemap.xml','utf8');
for(const lang of ['en','he']){
 const page=slug=>fs.readFileSync('dist/'+lang+'/'+slug+'/index.html','utf8');
 test(lang+' full-year calendar follows Hugo’s complete chapter order and includes a real PDF',()=>{
  const html=page('reading-2027');
  const days=Array.from(html.matchAll(/<div class="season-days">(.+?)<\/div>/g),m=>m[1]);
  assert.equal(days.length,12);
  let n=0;
  for(const [m,list] of days.entries()){
   const links=[...list.matchAll(/href="([^"]+)"[^>]+>(\d+)<\/a>/g)];
   assert.equal(links.length,new Date(Date.UTC(2027,m+1,0)).getUTCDate());
   for(const [i,[,href,d]] of links.entries()){
    assert.equal(+d,i+1);
    assert.equal(href,'/'+lang+'/novel-journey/?focus=chapter%3A'+chapters[n++].id+'&amp;essays=all');
   }
  }
  assert.equal(n,365);
  const pdf='/LesMisNotes-2027-'+lang.toUpperCase()+'.pdf';
  assert.ok(html.includes('href="'+pdf+'" download'));
  assert.equal(fs.readFileSync('public-dist'+pdf).subarray(0,5).toString(),'%PDF-');
  assert.ok(page('novel-journey').includes('/'+lang+'/reading-2027/'));
 });
 test(lang+' public entries have their own sharing cards, searchable paths and playable catalogue destinations',()=>{
  const home=page('home');
  for(const slug of ['reading-2027','on-my-own','israel','quiz'])assert.ok(home.includes('/'+lang+'/'+slug+'/'));
  for(const slug of ['reading-2027','on-my-own','one-day-more']){
   const html=page(slug);
   assert.ok(html.includes('/assets/share/'+slug+'.png'));
   if (xml.includes('<loc>'))assert.ok(xml.includes('/'+lang+'/'+slug+'/</loc>'));
   if(slug==='reading-2027')continue;
   const ids=[...html.matchAll(/href="\/(?:en|he)\/listening\/\?clip=([\w-]+)"/g)].map(m=>m[1]);
   assert.equal(new Set(ids).size,3);
   assert.ok(gallery.groups.some(g=>ids.every(id=>g.clipIds.includes(id))));
   assert.ok(!html.includes('<iframe'));
  }
 });
}
