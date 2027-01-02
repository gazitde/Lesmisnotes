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
test('nobody comes twice within a week, and sixty-two nights pass before anything comes back',()=>{
 const key=n=>{const c=D.call(n);return c.id+c.visit};
 for(let n=-2;n<=366*12;n++)for(let d=1;d<7;d++)assert.notEqual(D.visitor(n),D.visitor(n+d),`nights ${n} and ${n+d}: ${D.visitor(n)}`);
 const seen=new Set();let first=0;for(let n=1;!first;n++){if(seen.has(key(n)))first=n;seen.add(key(n))}assert.ok(first>=63,'first repeat: '+first);
 assert.equal([1,2].map(D.visitor).join(),'valjean,gavroche','Nights already played stay');assert.notEqual(D.visitor(0),'valjean');assert.ok(D.EARLY.every(n=>P[D.visitor(n)]));
});
test('every guest can be asked one of two or three questions, and each has an answer of its own',()=>{
 const A=c.DOOR_ASK,Q=c.DOOR_QUESTIONS,sets=Object.keys(P).flatMap(k=>P[k].again?[k,k+':2']:[k]);assert.deepEqual(Object.keys(A).sort(),sets.slice().sort());
 for(const q of Object.values(Q)){both(q);assert.match(q[0],/\?$/);assert.match(q[1],/\?$/)}
 const order=Array.from({length:62},(_,i)=>i+1).concat(57,156,157);for(const n of order){const l=D.asks(n),g=D.guest(n);assert.ok(l.length===2||l.length===3,'night '+n);assert.equal(new Set(l.map(x=>x.k)).size,l.length);assert.equal(new Set(l.map(x=>x.line[0])).size,l.length);
  for(const x of l){assert.ok(Q[x.k],x.k);both(x.line);assert.ok(!x.line[0].includes(P[g.id].n[0])&&!x.line[1].includes(P[g.id].n[1]),'night '+n+' names itself');assert.ok(!g.c.filter(y=>y!==g.c[2]).some(y=>y[0]===x.line[0]),'night '+n+': nothing is said twice')}
  assert.ok(l.some(x=>x.line===g.c[2]),'night '+n)}
});
test('a wrong name brings a sideways clue first, and only the second brings the plain one',()=>{
 for(let n=1;n<=62;n++){const g=D.guest(n),s=()=>({night:n,acts:[],spent:[],heard:[],wrong:[],ask:null,free:null}),a=s();D.volunteer(a);let l=D.clues(a);assert.equal(l.length,2);assert.equal(l[1].line,g.c[1],'night '+n);
  const b=s();b.acts.push('listen');b.heard.push('listen');D.volunteer(b);l=D.clues(b);assert.equal(l.length,3);assert.ok(l[2].line&&l[2].line!==g.c[3]&&l[2].line!==g.c[1],'night '+n);assert.equal(l.at(-1).label.length,2)}
});
test('whoever comes back has a new word for the table',()=>{for(const k of Object.keys(P))if(P[k].again){both(R[k].say2);assert.notEqual(R[k].say2[0],R[k].say[0],k)}else assert.ok(!R[k].say2,k)});
test('the stage cannot be scrolled aside, and no press brings a part of it into view on its own',()=>{
 const js=fs.readFileSync('dist/door-scene.js','utf8'),css=fs.readFileSync('dist/door.css','utf8');for(const f of js.matchAll(/\.focus\(([^)]*)\)/g))assert.equal(f[1],'{preventScroll:true}');assert.match(css,/\.dr-stage \{[^}]*overflow: hidden; overflow: clip;/);assert.match(js,/addEventListener\('scroll',steady\)/);
 assert.match(css,/\.dr-guest \{[^}]*filter: grayscale\(1\) brightness\(\.05\)/,'An unlit shape has no colour');
});
test('clearing starts with this game alone, and the rest stays one button further',()=>{
 c.SiteMemory={line:w=>`<p>${w} <button data-action="privacy-erase-open">x</button></p>`};const html=D.page({lang:'en'});assert.match(html,/data-door-memory="ask"/);assert.ok(!/privacy-erase-open/.test(html));delete c.SiteMemory;
 let kept='{"done":{"1":1}}',cleared=0;D.use({load:()=>kept,save:v=>{kept=v},clear:()=>{kept=null;cleared++}});D.clear();assert.equal(cleared,1);assert.equal(Object.keys(D.saved().done).length,0);D.use({});
 assert.match(fs.readFileSync('dist/app.js','utf8'),/if\(eraseFromPanel\)document\.getElementById\('privacy-dialog'\)\.showModal\(\)/,'Cancelling goes back to where the question was asked');
});

test('the guest book shows faces, and the plain page counts the knocks in words',()=>{
 const js=fs.readFileSync('dist/door-scene.js','utf8'),faces=js.match(/const FACE=\{([^}]*)\}/)[1].match(/[a-z]+/g),low=js.match(/LOW=\{([^}]*)\}/)[1].match(/[a-z]+/g);for(const k of faces){assert.ok(P[k],k);assert.ok(fs.existsSync(`dist/assets/cast/${k}-face.webp`),k)}for(const k of low)assert.ok(P[k]&&!faces.includes(k),k);for(const k of ['gavroche','enjolras'])assert.ok(faces.includes(k));
 assert.match(D.page({lang:'he'}),/class="dr-sofar">עד עכשיו: דפיקה אחת\.</);assert.match(D.page({lang:'en'}),/class="dr-sofar">So far: one knock\.</);assert.match(fs.readFileSync('dist/door.css','utf8'),/data-view=classic\] \.dr-seat::after \{ content: attr\(aria-label\)/,'At the table every guest has a name');
});
