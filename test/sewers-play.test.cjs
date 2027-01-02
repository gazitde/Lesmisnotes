'use strict';
// The sewers played through on the game's own code, in the scene and in words, with a clock moved by hand (test/helpers/sewers-stage.cjs).
const {test}=require('node:test'),assert=require('node:assert/strict'),{stage}=require('./helpers/sewers-stage.cjs');
const later=(n,o={})=>({n,d:{},e:{},j:{},h:1,r:null,...o});
// Plays in words. pick says which button: it gets the labels, the ids of the places and the way through.
async function words(g,pick){const told=[];let was='';for(let i=0;i<200&&g.S().state==='play';i++){await g.run(160);const x=g.say();if(x!==was){told.push(x);was=x}const a=g.acts(),s=g.spots().filter(b=>!b.disabled),all=[...a,...s];if(!all.length)continue;const S=g.S(),c=S.plan[S.step].c;all[pick({labels:all.map(b=>b.kids.find(k=>k.tag==='span')?.textContent||b.textContent),ids:all.map(b=>b.dataset.spot||''),good:c?g.G.corners[c][3]:'right',station:S.i})].click()}await g.run(200);return told}
const wise=({labels,ids,good})=>{const way=ids.findIndex(i=>i===good||i==='down'||i==='heart'||i==='bread'||i==='coat'),act=labels.findIndex(x=>/לכסות|לא לזוז|לחכות|להחזיק|Cover|Stay still|Wait|Hold/.test(x));return Math.max(0,act>=0?act:way)};
const wild=({labels,ids,good})=>{const act=labels.findIndex(x=>/להמשיך ללכת|עוד צעד|להוריד|Keep walking|one more step|Take the hand/.test(x)),way=ids.findIndex(i=>i&&!['right','down',good].includes(i));return Math.max(0,act>=0?act:way)};
const end=g=>g.part('.sw-end').dataset.end;
test('in words: a careful journey keeps the flame, a careless one is seen, and both reach the end through every station',async()=>{
 for(const lang of ['he','en'])for(const n of [0,1,2,3,4]){const g=stage({lang,classic:true,memo:n?later(n):null});g.press('start');const told=await words(g,wise);assert.equal(g.S().state,'end',lang+n);assert.equal(end(g),'bright',`${lang} ${n}: ${g.S().oil}`);assert.equal(g.memo().n,n+1);assert.equal(g.kept.place,'0');const all=told.join(' '),k=lang==='he'?0:1;
  for(const s of ['alive','ask'])assert.ok(all.includes(g.D.stations[0].s[s][k]));for(const [i,s] of [[2,'talk'],[3,'right'],[4,'hate'],[5,'face'],[6,'cosette'],[8,'water']])if(g.D.stations[i].s[s]&&i!==8)assert.ok(all.includes(g.D.stations[i].s[s][k]),`${lang} ${n} ${s}`);assert.ok(all.includes(g.D.stations[8].s.a2[k]))}
 const g=stage({classic:true});g.press('start');await words(g,wild);assert.equal(g.S().state,'end');assert.ok(g.S().seen>0&&g.S().wrong>1);assert.ok(['seen','dark'].includes(end(g)),end(g));
});
test('in words there is no clock: the lines wait for a button, and the flame does not burn meanwhile',async()=>{
 const g=stage({classic:true});g.press('start');await g.run(300);const oil=g.S().oil,x=g.say();await g.run(120000,400);assert.equal(g.S().oil,oil);assert.equal(g.say(),x);assert.ok(!g.root.cls.has('sw-playing'),'The page stays a page');
});
test('moving between the scene and the words keeps the station, the flame and what was found',async()=>{
 const g=stage({classic:true});g.press('start');let n=0;while(g.S().i<3&&n++<60){await g.run(160);const s=g.spots().filter(b=>!b.disabled),all=[...g.acts(),...s];if(all.length)all[wise({labels:all.map(b=>b.kids.find(k=>k.tag==='span')?.textContent||b.textContent),ids:all.map(b=>b.dataset.spot||''),good:g.S().plan[g.S().step].c?'b':'right'})].click()}await g.run(300);
 const was=[g.S().i,g.S().oil,g.S().heard];assert.equal(was[0],3);g.turn(false);await g.run(3000);assert.equal(g.S().state,'play');assert.deepEqual([g.S().i,+g.S().oil.toFixed(2),g.S().heard],[3,+was[1].toFixed(2),was[2]]);assert.ok(g.root.cls.has('sw-playing'));assert.ok(await g.until(()=>g.S().spots.length>1));
 g.turn(true);await g.run(400);assert.equal(g.S().i,3);assert.ok(g.say().includes(g.D.stations[3].s.ask[0]));
});
test('by keyboard, and with everything held still, five journeys in the scene reach the end, also when the flame is nearly out',async()=>{
 for(const still of [false,true])for(const n of [0,1,2,3,4]){const g=stage({still,lang:n%2?'en':'he',memo:n?later(n):null});g.press('start');g.S().key=true;if(n===3)g.S().oil=.05;
  for(let i=0;i<900&&g.S().state==='play';i++){await g.run(400,80);const S=g.S();S.key=true;const mud=g.spots().find(b=>b.cls.has('sw-lift'));if(mud){if(S.arm<.25&&!still)mud.onkeyup?.({});else if(!(still&&S.mud?.held)){mud.onkeydown({key:' ',preventDefault(){}});if(still&&S.mud)S.mud.held=1}continue}if(S.go?.auto)continue;const a=g.acts();if(a.length){(a[0].onclick||g.part('.sw-acts').onclick)?.({detail:0});continue}const c=S.plan[S.step].c,good=c?g.G.corners[c][3]:'right',list=g.spots().filter(b=>!b.disabled),b=list.find(x=>[good,'down','heart','bread','coat'].includes(x.dataset.spot))||list[0];b?.onclick?.({detail:0})}
  assert.equal(g.S().state,'end',`${still} ${n}: ${g.S().i} ${g.say()}`);assert.equal(end(g),n===3?'dark':'bright',`${n} ${g.S().oil} ${g.S().heard} ${g.S().wrong}`)}
});
const ready=(g,id)=>g.until(()=>g.where(id)?.[0]!=null&&g.S().shade>.7,60000);
test('a press on an opening holds on to it while the picture slides, one hold is enough, and letting go early changes nothing',async()=>{
 const g=stage({place:0});g.press('start');assert.ok(await ready(g,'right'));let [x,y]=g.where('right');
 g.hand.down(x,y);await g.run(500);assert.equal(g.S().go?.q.id,'right');g.hand.up(x,y);await g.run(1500);assert.equal(g.S().go,null,'Let go early: he stays');assert.equal(g.S().i,0);
 // from far at the side, where the picture still has to move
 g.hand.down(20,500);await g.run(200);g.hand.up(20,500);await g.run(1500);[x,y]=g.where('right');g.hand.down(x,y);await g.run(2600);assert.ok(g.S().go?.sure||g.S().i===1);assert.equal(g.S().go?.q.id??'right','right');g.hand.up(x,y);assert.ok(await g.until(()=>g.S().i===1,20000),'And then he goes by himself');
 assert.ok(await ready(g,'b'));[x,y]=g.where('b');g.hand.down(x,y);await g.run(3000);assert.ok(!g.S().go||g.S().go.q.id==='b');g.hand.up(x,y);assert.ok(await g.until(()=>g.S().i===2,30000));assert.equal(g.S().wrong,0);
});
test('lifting Marius, walking on towards the light and the gate each happen once, when they are said',async()=>{
 const g=stage({place:4});g.press('start');assert.ok(await ready(g,'heart'));let [x,y]=g.light('heart');for(let i=0;i<5;i++){g.hand.move(x+i%2,y);await g.run(60)}assert.ok(await g.until(()=>g.S().spots.some(q=>q.id==='lift'),30000));assert.ok(await ready(g,'lift'));await g.run(300);
 [x,y]=g.where('lift');g.hand.down(x,y);await g.run(900);g.hand.up(x,y);assert.ok(g.S().go?.sure);assert.ok(await g.until(()=>g.S().i===5,40000),'A short hold, and he is lifted');
});
test('passing the light over the gate does not choose it, and its line does not stay behind',async()=>{
 const g=stage({place:7});g.press('start');const S=g.S();for(const id of ['who','p1']){assert.ok(await ready(g,id));await g.run(2500);if(id==='who'){const [x,y]=g.light(id);for(let i=0;i<5;i++){g.hand.move(x+i%2,y);await g.run(60)}assert.ok(await g.until(()=>g.where('p1'),30000))}else{const [x,y]=g.where(id);g.hand.down(x,y);await g.run(600);g.hand.up(x,y)}}
 assert.ok(await ready(g,'gate'));const [a,b]=g.light('coat'),[x,y]=g.light('gate');g.hand.down(a+170,b);for(let i=0;i<=30;i++){g.hand.move(a+170+(x-a-170)*i/30,b+(y-b)*i/30);await g.run(40)}for(let i=0;i<=20;i++){g.hand.move(x+(a+150-x)*i/20,y+(b-y)*i/20);await g.run(40)}g.hand.up(a,b);assert.ok(S.spots.some(q=>q.id==='gate'),'The gate waits for a press');
 const [p,q]=g.where('gate');g.hand.down(p,q);await g.run(300);g.hand.up(p,q);assert.ok(await g.until(()=>g.part('.sw-stage').dataset.set==='open',9000));assert.notEqual(g.say(),g.D.stations[7].p.hands[0]);
});
test('a flame left uncovered is seen by the patrol, and that costs oil, breath and time',async()=>{
 const time=async cover=>{const g=stage({place:2});g.press('start');await g.until(()=>g.say()===g.D.stations[2].p.cover[0]);const oil=g.S().oil,force=g.S().force;let t=0;if(cover)g.hand.down(200,500);while(g.S().i===2&&t<120000){await g.run(400);t+=400;if(cover&&g.say()===g.D.stations[2].p.free[0])g.hand.up(200,500)}return {t,oil:oil-g.S().oil,force:force-g.S().force,seen:g.S().seen,heard:g.S().heard}};
 const good=await time(true),bad=await time(false);assert.equal(good.seen,0);assert.equal(good.heard,0);assert.equal(bad.seen,1);assert.ok(bad.oil>good.oil+.1&&bad.force>good.force+.1,JSON.stringify([good,bad]));assert.ok(bad.t>good.t+6000,JSON.stringify([good.t,bad.t]));
});
test('standing still for long burns the flame, and when it is out the way goes on by touch until the air-hole',async()=>{
 const g=stage({place:0});g.press('start');await ready(g,'right');await g.run(15000,100);assert.equal(g.S().oil,1,'Reading costs nothing');await g.run(60000,100);assert.ok(g.S().oil<.8);assert.ok(g.S().burnt);
 g.S().oil=.02;await g.run(4000);assert.equal(g.S().out,1);assert.equal(g.S().state,'play');assert.ok(g.part('.sw-spots').cls.has('is-dark'));assert.ok(g.S().hand);
 // by touch: near an opening there is a word for it
 const q=g.S().spots.find(x=>x.id==='right'),[x,y]=g.light('right');g.hand.move(x-60,y+200);await g.run(3500);g.hand.move(x,y);assert.ok(await g.until(()=>g.say()===q.feel[0],9000),g.say());
 for(let i=0;i<90&&g.S().i<4;i++){const go=['right','b','down','on'].find(id=>g.S().spots.some(z=>z.id===id));if(!go||!await ready(g,go)){await g.run(1500);continue}const [a,b]=g.where(go);g.hand.down(a,b);await g.run(2200);g.hand.up(a,b);await g.until(()=>!g.S().spots.some(z=>z.id===go),20000)}
 assert.ok(await g.until(()=>g.S().i===4&&!g.S().out,40000),'Daylight comes');assert.ok(Math.abs(g.S().oil-.36)<.02);assert.ok(!g.S().hand);assert.equal(g.S().outs,1);
});
test('from the gate on, four later journeys never tell the same things in the same order',async()=>{
 const seen=new Set(),memo=later(1);for(let n=1;n<5;n++){const g=stage({classic:true,place:6,memo:{...memo,n}});g.press('start');const told=(await words(g,({ids,labels})=>Math.max(0,ids.indexOf('gate')))).join(' ');assert.equal(g.S().state,'end');assert.ok(!seen.has(told));seen.add(told);Object.assign(memo,g.memo(),{r:null});
  const list=[...g.D.more.gate,...g.D.more.key].filter(x=>told.includes(x[0]));assert.equal(list.length,2,`${n}: ${list.length}`)}
 assert.equal(['gate0','gate1','gate2','gate3','key0','key1','key2','key3'].filter(k=>memo.d[k]).length,8,'One new thing at each, and together all of it');
});
test('five endings, each with a title, a meaning and a line of its own',()=>{
 const g=stage(),base={oil:.8,outs:0,seen:0,heard:0,wrong:0,dips:0,bread:true,tear:true},kinds={bright:{},half:{oil:.5},small:{oil:.2},dark:{outs:1,oil:.3},seen:{seen:1}};
 for(const he of [true,false]){const t=new Set(),f=new Set(),s=new Set();for(const [k,o] of Object.entries(kinds)){const v=g.G.verdict({...base,...o},he);assert.equal(v.kind,k);t.add(v.light);s.add(v.says[0]);f.add(g.G.boast({...base,...o},he));assert.ok(v.says.join(' ').split(/[.?] /).length>=2)}assert.equal(t.size,5);assert.equal(s.size,5);assert.equal(f.size,5)}
});
