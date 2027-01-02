const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={console,Date,Map,Set,JSON,Math};c.window=c;vm.createContext(c);for(const f of ['research','extras','door-data','door-more','door-scene-data','door','door-scene'])vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),c);
const D=c.NightDoor,P=c.DOOR_PEOPLE,R=c.DOOR_ROOM,he=/[א-ת]/,chapters=new Set(c.EXTRA_CONTENT.chapterCompanion.chapters.map(x=>x.id)),both=x=>{assert.match(x[0],he,x[0]);assert.doesNotMatch(x[1],he);assert.ok(x[1]);assert.doesNotMatch(x.join(''),/[—–!]{2}|[—–]/)};
test('everybody who knocks has a shadow, a word at the table, a puppet and people to be mistaken for',()=>{
 assert.deepEqual(Object.keys(R).sort(),Object.keys(P).sort());
 for(const [k,r] of Object.entries(R)){both(r.see);both(r.say);if(r.see2)both(r.see2);assert.equal(!!r.like2,!!P[k].again,k);
  for(const l of [r.like,r.like2].filter(Boolean)){const a=l.split(' ');assert.ok(a.length>=5,k);assert.equal(new Set(a).size,a.length,k);for(const x of a){assert.ok(P[x],k+' '+x);assert.notEqual(x,k)}}
  for(const visit of [1,2]){const f='dist'+D.pic(k,visit);assert.ok(fs.existsSync(f),f);assert.ok(fs.statSync(f).size<60000,f)}
  for(const l of [0,1])assert.ok(!r.see[l].includes(P[k].n[l]),k+' is named at the window')}
});
test('the first clue of every night leaves the question open',()=>{
 const words=s=>s.replace(/[״“”",.?!:;]/g,' ').split(/\s+/).filter(w=>w.length>4);
 for(let n=1;n<=62;n++){const g=D.guest(n),first=g.c[0];for(const l of [0,1]){const own=new Set(words(P[g.id].n[l]+' '+P[g.id].r[l]).map(w=>w.toLowerCase()));for(const w of words(first[l]))assert.ok(!own.has(w.toLowerCase()),`night ${n}: ${w}`)}
  const s=D.suspects(n),like=((g.visit>1&&R[g.id].like2)||R[g.id].like).split(' ');assert.ok(s.filter(k=>k!==g.id&&like.includes(k)).length>=4,`night ${n}: ${s}`)}
});
test('guests who know each other from the novel have something to say, with its chapter',()=>{
 const seen=new Set(),met=new Set();for(const [a,b,x,y,at] of c.DOOR_MEET){assert.ok(P[a]&&P[b]&&a!==b);both(x);both(y);const k=[a,b].sort().join();assert.ok(!seen.has(k),k);seen.add(k);met.add(a).add(b);const [p,q,n]=at.split('.');assert.ok(chapters.has(`p${p}-b${q}-c${n}`),at)}
 assert.ok(met.size>=45,'almost everybody knows somebody: '+met.size);assert.ok(D.friendOf('enjolras',['cosette','grantaire']).id==='grantaire');assert.equal(D.friendOf('enjolras',['cosette']),null);
});
test('whoever keeps opening on the first knock is helped a little later, and nobody is told',()=>{
 const v=d=>({done:d});assert.equal(D.level(v({})),0);assert.equal(D.level(v({1:1,2:1})),1);assert.equal(D.level(v({1:1,2:1,3:1,4:1})),2);assert.equal(D.level(v({1:1,2:1,3:1,4:2})),0);
 const at=(level,acts=[])=>[...D.helps({level,acts})].join();assert.equal(at(0),'listen,light,ask');assert.equal(at(1),'listen,light');assert.equal(at(1,['light']),'listen,light,ask');assert.equal(at(2),'light');assert.equal(at(2,['light']),'light,listen');
 assert.equal(D.knocks({acts:[],wrong:[]}),1);assert.equal(D.knocks({acts:['ask'],wrong:['hugo']}),4);
});
test('a first evening has more than one door, and a night that was lost can be opened again',()=>{
 const now=D.nightOf,none={done:{},book:[]};assert.ok(D.next(none)!==null);const done={};for(let n=1;n<=now();n++)done[n]=1;
 if(Object.keys(done).length<=4)assert.equal(D.next({done,book:[]}),0);assert.equal(D.next({done:{...done,0:1,'-1':1,'-2':1,a:1,b:1},book:[]}),null);
 for(const n of D.EARLY){assert.equal(D.suspects(n).length,6);assert.ok(D.suspects(n).includes(D.visitor(n)))}
 if(now()>1)assert.ok(D.missed({done:{1:9},book:[]}).includes(1));
});
