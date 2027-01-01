'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const lang of ['en','he']){
 const L=lang.toUpperCase();
 test(lang+' calendar feed has one valid entry for every day of 2027',()=>{
  const raw=fs.readFileSync('public-dist/LesMisNotes-2027-'+L+'.ics','utf8');
  assert.ok(raw.startsWith('BEGIN:VCALENDAR\r\n')&&raw.endsWith('END:VCALENDAR\r\n'));
  for(const line of raw.split('\r\n'))assert.ok(Buffer.byteLength(line)<=75,line);
  const text=raw.replace(/\r\n /g,'');
  const starts=[...text.matchAll(/DTSTART;VALUE=DATE:(\d{8})/g)].map(m=>m[1]);
  assert.equal(new Set(starts).size,365);
  assert.equal(starts[0],'20270101');assert.equal(starts[364],'20271231');
  assert.equal(new Set([...text.matchAll(/UID:(\S+)/g)].map(m=>m[1])).size,365);
  assert.ok(text.includes('/'+lang+'/novel-journey/?focus=chapter%3Ap5-b9-c6&essays=all'));
 });
 test(lang+' reading year is the first step on the home page and offers the calendar and an invitation',()=>{
  const home=fs.readFileSync('dist/'+lang+'/home/index.html','utf8');
  assert.match(home,new RegExp('<h1>'+(lang==='en'?'Les Misérables':'עלובי החיים')));
  assert.ok(home.includes('class="year-invitation"><a class="btn" href="/'+lang+'/reading-2027/"'));
  const year=fs.readFileSync('dist/'+lang+'/reading-2027/index.html','utf8');
  assert.ok(year.includes('webcal://www.lesmisnotes.com/LesMisNotes-2027-'+L+'.ics'));
  assert.ok(year.includes('data-share-url="https://www.lesmisnotes.com/'+lang+'/reading-2027/"'));
  assert.doesNotMatch(year,/Today’s chapter|הפרק של היום/);
 });
}
