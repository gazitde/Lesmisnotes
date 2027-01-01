'use strict';
// The riddle, the character game and the quiz: every guest has a true fact with a real chapter, and what is remembered stays small.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=n=>fs.readFileSync('dist/'+n+'.js','utf8');
function load(){const c={console,Date,Map,Set,JSON,Math};c.window=c;vm.createContext(c);for(const f of ['research','extras','quiz-more','quiz-engine','door-data','door-more','door','which-pairs','which','sewers-data','sewers'])vm.runInContext(code(f),c);return c}
const FIRST_NIGHTS='joly,innocente,valjean,fauchelevent,marius,gavroche|gavroche,marius,joly,cosette,enjolras,baptistine|cosette,baptistine,courfeyrac,simplice,prouvaire,gillenormand|courfeyrac,baptistine,azelma,marius,gervais,grantaire|joly,feuilly,cosette,napoleon,magloire,bishop';
const c=load(),people=Object.keys(c.DOOR_PEOPLE),chapters=new Set(c.EXTRA_CONTENT.chapterCompanion.chapters.map(x=>x.id));
test('everybody who knocks has true facts from real chapters and a reply, in both languages',()=>{
 assert.deepEqual(Object.keys(c.DOOR_MORE).sort(),people.slice().sort());
 for(const k of people)for(const m of c.BookFacts(k)){const [p,b,n]=m.at.split('.'),turn=c.BookFacts(k).indexOf(m),all=c.DOOR_MORE[k];assert.ok(chapters.has(`p${p}-b${b}-c${n}`),k+' '+m.at);
  for(const x of [m.f,all.no,all.no2||all.no]){assert.equal(x.length,2);assert.match(x[0],/[א-ת]/);assert.doesNotMatch(x[1],/[א-ת]/);assert.doesNotMatch(x.join(''),/[—–]/)}
  assert.match(c.BookFact('he',k,turn),new RegExp(`focus=chapter%3Ap${p}-b${b}-c${n}"`))}
 assert.equal(c.BookFact('he','nobody'),'');
});
test('tonight says what tomorrow sounds like, without a name, and knows when tonight is done',()=>{
 const n=c.NightDoor.nightOf(),fresh=c.NightDoor.tonight('en',()=>null);assert.equal(fresh.done,false);assert.equal(fresh.streak,0);
 const next=c.DOOR_PEOPLE[c.NightDoor.visitor(Math.max(1,n)+1)];assert.equal(fresh.next,next.c[0][1]);assert.ok(!fresh.next.includes(next.n[1]));
 const night=Math.max(1,n),t=c.NightDoor.tonight('en',()=>JSON.stringify({last:night,streak:4,best:4,done:{[night]:2},book:['valjean','nobody','valjean']}));assert.equal(t.done,true);assert.equal(t.streak,4);
 assert.equal(c.NightDoor.tonight('en',()=>'broken').done,false);
});
test('a character answers every question but the last, in all three sets, and nobody speaks for an answer that is not theirs',()=>{
 const W=c.WhichCharacter;assert.equal(W.sets.length,3);assert.equal(W.says.length,3);
 W.sets.forEach((Q,v)=>{const says=W.says[v];assert.equal(Q.length,8);assert.equal(says.length,7);
  Q.forEach((q,s)=>{assert.ok(q.q.every(Boolean));assert.equal(q.a.length,W.sets[0][s].a.length);q.a.forEach((a,k)=>{assert.match(a[0],/[א-ת]/);assert.doesNotMatch(a[1],/[א-ת]/);assert.doesNotMatch(a[0]+a[1],/[—–]/);assert.equal(JSON.stringify(a[2]),JSON.stringify(W.sets[0][s].a[k][2]),`${v}/${s}/${k} weighs the same as in the first set`)})});
  says.forEach((row,i)=>{assert.equal(row.length,Q[i].a.length);row.forEach((x,k)=>{assert.ok(Q[i].a[k][2][x[0]]>0,`${v}/${i}/${k} ${x[0]}`);assert.match(x[1],/[א-ת]/);assert.doesNotMatch(x[2],/[א-ת]/)})})});
 const texts=W.sets.flatMap(Q=>Q.map(q=>q.q[0]));assert.equal(new Set(texts).size,24);
});
test('the character game brings three rounds with nothing repeated, and the first one is always the same',()=>{
 const W=c.WhichCharacter;for(let v=0;v<60;v++){const m={n:0,q:{}},met=new Set();assert.equal(W.deal(m).map(x=>x.v).join(''),'00000000');
  for(let g=1;g<=6;g++){const round=W.deal(m);assert.equal(round.length,8);assert.equal(round[7].s,7);assert.equal(new Set(round.map(x=>x.s)).size,8);const ids=round.map(x=>x.s+'.'+x.v);if(g<=3)assert.ok(ids.every(x=>!met.has(x)),'round '+g);ids.forEach(x=>{met.add(x);m.q[x]=g});m.n=g}}
});
test('somebody who always answers as one character gets that character, whatever mix comes up',()=>{
 const W=c.WhichCharacter;for(const who of W.cast)for(let v=0;v<40;v++){const round=Array.from({length:7},(_,s)=>({s,v:(v+s*(v%3))%3})).sort((a,b)=>(a.s*7+v)%7-(b.s*7+v)%7);round.push({s:7,v:v%3});
  const list=round.map(x=>{const a=W.sets[x.v][x.s].a;let best=0;a.forEach((q,k)=>{if((q[2][who]||0)>(a[best][2][who]||0))best=k});return best});assert.equal(W.winner(list,round),who,who)}
});
test('the quiz brings every question of a track once before any comes back, and moves the right answer about',()=>{
 const C=c.EXTRA_CONTENT.quiz,Q=c.QuizEngine;for(const [track,all] of [['story',60],['musical',50]])for(const length of [5,10]){let seen={};const met=new Set(),rounds=Math.floor(all/length);
  for(let g=1;g<=rounds;g++){let run=Q.start(C,track,length,{seen});assert.ok(run.ids.every(id=>!met.has(id)),`${track} ${length} round ${g}`);assert.equal(run.voice,(g-1)%3);const levels=run.ids.map(id=>Q.question(C,id).difficulty);assert.equal(levels.join(),levels.slice().sort().join());
   for(const id of run.ids){met.add(id);assert.equal(Q.order(run,id).slice().sort().join(),'0,1,2,3');assert.equal(Q.order(run,id).join(),Q.order(run,id).join());run=Q.next(Q.submit(C,Q.select(run,Q.question(C,id).correctIndex)));seen=Q.mark(C,seen,run)}assert.ok(run.finished&&Q.valid(C,run))}
  assert.equal(met.size,all);assert.equal(Q.fresh(C,track,seen),0);assert.equal(Q.start(C,track,length,{seen}).ids.length,length)}
 const places=[0,0,0,0];for(let seed=0;seed<4000;seed++){const run=Q.start(C,'story',5,{seed});for(const id of run.ids)places[Q.order(run,id).indexOf(Q.question(C,id).correctIndex)]++}assert.ok(Math.min(...places)>4500,places.join());
 const old={track:'story',length:5,ids:['story-02','story-07','story-12','story-14','story-21'],index:1,answers:{'story-02':{choice:3,correct:true}},selected:null,finished:false};assert.ok(Q.valid(C,old));assert.equal(Q.order(old,'story-07').join(),'0,1,2,3','A round saved before answers moved keeps its places');
});
test('the new quiz questions are whole, in both languages, with a working source',()=>{
 const more=c.EXTRA_CONTENT.quiz.questions.filter(q=>Number(q.id.split('-')[1])>25);assert.equal(more.length,60);
 for(const q of more){const texts=[q.question,q.explanation,...q.options.map(o=>o.text)];for(const x of texts){assert.ok(x.he&&x.en);assert.doesNotMatch(x.en,/[א-ת]/);assert.doesNotMatch(x.he+x.en,/[—–]/)}assert.ok(q.sources.every(s=>/^https:/.test(s.url)&&s.title),q.id);if(q.track==='story')assert.match(q.sources[0].url,/#link2HCH0\d+$/)}
});
test('the riddle has sixty-two nights before anybody says the same things again, and the nights already played stay as they were',()=>{
 const D=c.NightDoor,said=n=>JSON.stringify(D.guest(n).c);assert.equal(c.DOOR_NIGHTS.order.length,62);
 const special=n=>c.DOOR_NIGHTS.special[D.dateOf(n).toISOString().slice(5,10)],seen=new Map();for(let n=1;n<=62;n++){if(special(n))continue;assert.ok(!seen.has(said(n)),'night '+n);seen.set(said(n),n)}
 for(const x of c.DOOR_NIGHTS.order){const [id,v]=x.split(':');assert.ok(c.DOOR_PEOPLE[id],id);if(v)assert.ok(c.DOOR_PEOPLE[id].again,id)}
 assert.equal([1,2,3,20,35].map(n=>D.suspects(n).join()).join('|'),FIRST_NIGHTS);
 for(let n=1;n<=80;n++){const s=D.suspects(n);assert.equal(new Set(s).size,6);assert.ok(s.includes(D.visitor(n)));if(n<36)assert.ok(s.every(k=>!c.DOOR_PEOPLE[k].from),'nobody new before night 36')}
 for(const p of Object.values(c.DOOR_PEOPLE))for(const g of [p,p.again].filter(Boolean)){assert.equal(g.c.length,4);for(const ref of [].concat(g.ref)){const [a,b,n]=ref.split('.');assert.ok(chapters.has(`p${a}-b${b}-c${n}`),ref)}for(const x of [...g.c,g.w]){assert.match(x[0],/[א-ת]/);assert.doesNotMatch(x[1],/[א-ת]/);assert.doesNotMatch(x.join(''),/[—–]/)}}
});
test('nights that were missed stay open, and opening one leaves the run of nights alone',()=>{
 const D=c.NightDoor;assert.ok(D.missed({done:{},book:[]}).every(n=>n>=1&&n<D.nightOf()));assert.ok(!D.missed({done:{1:2},book:[]}).includes(1));assert.ok(!D.missed({done:{},book:['valjean']}).includes(1));
});
test('every station of the sewers but the last has four more details, and the end six other sides',()=>{
 const S=c.SEWERS;assert.equal(Object.keys(S.more).join(),S.stations.slice(0,-1).map(s=>s.id).join());for(const list of Object.values(S.more))assert.equal(list.length,4);assert.equal(S.side.length,6);
 for(const x of [...Object.values(S.more).flat(),...S.side.flatMap(x=>[x.t,x.s])]){assert.match(x[0],/[א-ת]/);assert.doesNotMatch(x[1],/[א-ת]/);assert.doesNotMatch(x.join(''),/[—–]/)}
 for(const x of S.side)assert.ok(chapters.has('p5-b'+x.at.replace('.','-c')),x.at);
});
test('what is remembered is listed in the privacy page, and erased with the rest',()=>{
 const d={window:{}};vm.createContext(d);vm.runInContext(code('policies'),d);const listed=d.window.SITE_POLICIES.storageInventory.map(x=>x.key);
 const keys=code('privacy').match(/const OPTIONAL=\[(.*?)\]/)[1].match(/barricade-[a-z0-9-]+/g);
 for(const k of ['barricade-door','barricade-which','barricade-sewers','barricade-quiz-seen','barricade-which-seen','barricade-sewers-seen']){assert.ok(keys.includes(k));assert.ok(listed.includes(k))}
});
