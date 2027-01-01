'use strict';
// The riddle, the character game and the quiz: every guest has a true fact with a real chapter, and what is remembered stays small.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=n=>fs.readFileSync('dist/'+n+'.js','utf8');
function load(){const c={console,Date,Map,Set,JSON,Math};c.window=c;vm.createContext(c);for(const f of ['research','extras','door-data','door-more','door','which-pairs','which'])vm.runInContext(code(f),c);return c}
const c=load(),people=Object.keys(c.DOOR_PEOPLE),chapters=new Set(c.EXTRA_CONTENT.chapterCompanion.chapters.map(x=>x.id));
test('everybody who knocks has one fact from a real chapter and one reply, in both languages',()=>{
 assert.deepEqual(Object.keys(c.DOOR_MORE).sort(),people.slice().sort());
 for(const k of people){const m=c.DOOR_MORE[k],[p,b,n]=m.at.split('.');assert.ok(chapters.has(`p${p}-b${b}-c${n}`),k+' '+m.at);
  for(const x of [m.f,m.no]){assert.equal(x.length,2);assert.match(x[0],/[א-ת]/);assert.doesNotMatch(x[1],/[א-ת]/);assert.doesNotMatch(x.join(''),/[—–]/)}
  assert.match(c.BookFact('he',k),new RegExp(`focus=chapter%3Ap${p}-b${b}-c${n}"`))}
 assert.equal(c.BookFact('he','nobody'),'');
});
test('tonight says what tomorrow sounds like, without a name, and knows when tonight is done',()=>{
 const n=c.NightDoor.nightOf(),fresh=c.NightDoor.tonight('en',()=>null);assert.equal(fresh.done,false);assert.equal(fresh.streak,0);
 const next=c.DOOR_PEOPLE[c.NightDoor.visitor(Math.max(1,n)+1)];assert.equal(fresh.next,next.c[0][1]);assert.ok(!fresh.next.includes(next.n[1]));
 const night=Math.max(1,n),t=c.NightDoor.tonight('en',()=>JSON.stringify({last:night,streak:4,best:4,done:{[night]:2},book:['valjean','nobody','valjean']}));assert.equal(t.done,true);assert.equal(t.streak,4);
 assert.equal(c.NightDoor.tonight('en',()=>'broken').done,false);
});
test('a character answers every question but the last, and nobody speaks for an answer that is not theirs',()=>{
 const js=code('which'),says=JSON.parse(js.match(/const SAYS=(\[.*\]);/)[1]),Q=c.WhichCharacter.questions;
 assert.equal(says.length,Q.length-1);
 says.forEach((row,i)=>{assert.equal(row.length,Q[i].a.length);row.forEach((x,k)=>{assert.ok(Q[i].a[k][2][x[0]]>0,`${i}/${k} ${x[0]}`);assert.match(x[1],/[א-ת]/);assert.doesNotMatch(x[2],/[א-ת]/)})});
});
test('what is remembered is listed in the privacy page, and erased with the rest',()=>{
 const d={window:{}};vm.createContext(d);vm.runInContext(code('policies'),d);const listed=d.window.SITE_POLICIES.storageInventory.map(x=>x.key);
 const keys=code('privacy').match(/const OPTIONAL=\[(.*?)\]/)[1].match(/barricade-[a-z0-9-]+/g);
 for(const k of ['barricade-door','barricade-which','barricade-sewers']){assert.ok(keys.includes(k));assert.ok(listed.includes(k))}
});
