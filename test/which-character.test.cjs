'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C={window:{__PRERENDER_STATIC:true}};vm.createContext(C);for(const f of ['which-pairs','which-data','which'])vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),C);const W=C.window.WhichCharacter;
test('every character can come out, and none dominates',()=>{
 const n=Object.fromEntries(W.cast.map(c=>[c,0]));let seed=7;const r=()=>(seed=(seed*48271)%2147483647)/2147483647;const N=60000;
 for(let i=0;i<N;i++)n[W.winner(W.questions.map(q=>Math.floor(r()*q.a.length)))]++;
 for(const c of W.cast)assert(n[c]/N>.08&&n[c]/N<.12,c+' '+(n[c]/N).toFixed(3));
});
test('questions and results are complete in both languages and score only known characters',()=>{
 for(const q of W.questions){assert(q.q.every(Boolean));assert(q.a.length===(q.kind==='two'?2:4));for(const [he,en,p] of q.a){assert(he&&en);for(const k of Object.keys(p))assert(W.cast.includes(k),k)}}
 for(const c of W.cast){const w=W.names[c];assert(w.n.every(Boolean)&&w.x.every(Boolean));assert(W.cast.includes(w.w)&&W.cast.includes(w.v))}
});
test('each result has its own shareable page and picture, kept out of the search index',()=>{
 for(const c of W.cast)for(const lang of ['he','en']){const html=fs.readFileSync(`dist/${lang}/which-character/${c}/index.html`,'utf8');assert(html.includes(`data-result="${c}"`));assert(html.includes(`data-who="${c}"`)&&/class="is-me"/.test(html),'The puppet stands in front');assert(html.includes(`/assets/share/which/${c}.jpg`)||!html.includes('og:image'));assert(html.includes('content="noindex, follow"'));assert.equal(fs.readFileSync(`dist/assets/share/which/${c}.jpg`).readUInt16BE(0),0xffd8)}
});

const r0=seed=>()=>(seed=(seed*48271)%2147483647)/2147483647;
const rounds=function*(n,seed=11){const r=r0(seed);for(let i=0;i<n;i++){const m={n:i%4,q:i%5?Object.fromEntries(W.sets.flatMap((Q,v)=>Q.map((_,s)=>[s+'.'+v,r()<.4?Math.ceil(r()*4):0]))):{}},round=W.deal(m,r);yield [round.map(x=>Math.floor(r()*W.sets[x.v][x.s].a.length)),round]}};
test('an answer never belongs to one character, and no two characters always go together',()=>{
 for(const q of W.questions)assert.equal(q.a.flatMap(a=>Object.keys(a[2])).sort().join(),[...W.cast].sort().join(),'Every one of the ten is behind exactly one answer');
 for(const q of W.questions)for(const a of q.a)assert(Object.keys(a[2]).length>=2);
 for(const a of W.cast)for(const b of W.cast)if(a<b)assert(W.questions.filter(q=>q.a.some(x=>x[2][a]&&x[2][b])).length<=5,a+' '+b);
});
test('eight moments of five kinds, never two alike in a row, and two early answers come back later, each in its own words',()=>{
 for(const [list,round] of rounds(3000)){const kinds=round.map(x=>W.sets[x.v][x.s].kind);assert.equal(new Set(kinds).size,5);kinds.forEach((k,i)=>assert(!i||k!==kinds[i-1]));
  for(const [from,to] of [[0,5],[1,6]]){const i=round.findIndex(x=>x.s===from),j=round.findIndex(x=>x.s===to);assert(i<2&&j>i+1);assert.equal(round[i].v,round[j].v);assert.equal(W.opening(j,list,round),W.sets[round[j].v][to].then[list[i]])}}
 for(const Q of W.sets)for(const s of [5,6]){assert.equal(Q[s].then.length,Q[s-5].a.length);assert.equal(new Set(Q[s].then.map(x=>x[0])).size,Q[s].then.length);assert(Q[s].then.every(x=>/[א-ת]/.test(x[0])&&!/[א-ת]/.test(x[1])))}
});
test('the result is honest: it has the most, the two answers it names are its own, and nobody is both near and far',()=>{
 for(const [list,round] of rounds(3000,23)){const s=Object.fromEntries(W.cast.map(c=>[c,0]));list.forEach((a,i)=>{for(const [k,v] of Object.entries(W.sets[round[i].v][round[i].s].a[a][2]))s[k]+=v});
  const me=W.winner(list,round),max=Math.max(...Object.values(s)),next=W.second(list,round);assert.equal(s[me],max);assert(!next||next!==me&&s[next]===Math.max(...W.cast.filter(c=>c!==me).map(c=>s[c])));
  const why=W.decided(me,list,round);assert.equal(why.length,2);for(const o of why)assert(W.sets[round[o.i].v][round[o.i].s].a[list[o.i]][2][me]>0);
  for(const l of ['he','en']){const say=W.line(me,0,list,round,l);for(const o of why)assert(say.includes(W.sets[round[o.i].v][round[o.i].s].a[list[o.i]][3].did[l==='he'?0:1]))}}
 const code=fs.readFileSync('dist/which.js','utf8');assert(code.includes("w.v!==s?"),'Whoever stood close is not called a bad match');
});
test('Éponine does not boast that she always delivers',()=>{assert(!JSON.stringify(C.window.WHICH_DATA).includes('תמיד מוסרת'));assert(!/I always do/.test(JSON.stringify(C.window.WHICH_DATA)))});
test('the things and the people of the moments have pictures, and the pictures are light',()=>{
 const css=fs.readFileSync('dist/which.css','utf8');for(const Q of W.sets)for(const q of Q)for(const a of q.a){if(q.kind==='pick')assert(css.includes('.is-'+a[3].at+' { background-position'),a[3].at);if(q.kind==='beside')assert(fs.existsSync(`dist/assets/cast/${a[3].at}-s.webp`))}
 assert(fs.statSync('dist/assets/set/which-things.webp').size<60000);
});

test('the person who answers from the dark is named, every person to stand beside has a name, and the line waits', () => {
 const fs=require('node:fs'),path=require('node:path'),src=fs.readFileSync(path.join(__dirname,'../dist/which.js'),'utf8'),data=fs.readFileSync(path.join(__dirname,'../dist/which-data.js'),'utf8');
 const aside=src.slice(src.indexOf('const ASIDE={'),src.indexOf('};',src.indexOf('const ASIDE={')));
 const beside=[...data.matchAll(/\{kind:'beside'[\s\S]*?\]\}/g)].map(m=>m[0]).join('\n'),ids=new Set([...beside.matchAll(/,'([a-z]+)'\)/g)].map(m=>m[1]));
 assert.ok(ids.size>=9);for(const id of ids)assert.ok(aside.includes(id+':['),id);
 assert.match(src,/which-voice/);assert.doesNotMatch(src,/timer=setTimeout\(\(\)=>paint/);
});

test('whoever speaks is the one who steps forward, lit and in front of everybody, after any answer',()=>{
 for(const [list,round] of rounds(1500,5)){const n=1+list[0]%8,a=list.slice(0,n),q=round[n-1],who=W.sets[q.v][q.s].a[a[n-1]][3].say[0],at=W.speaking(who,a,round),me=at[who];assert.equal(me.f,1);for(const c of W.cast)if(c!==who){assert(me.s>=at[c].s+.15,`${who} ${me.s}, ${c} ${at[c].s}`);assert(at[c].f<=.5)}assert(Math.abs(me.x)<=49)}
});
test('the classic view is the same game: the bar stands under the street, and nothing is asked for twice',()=>{
 const code=fs.readFileSync('dist/which.js','utf8'),css=fs.readFileSync('dist/which.css','utf8');assert.match(code,/<\/section>\$\{window\.ViewBar\?\.html/);assert.match(code,/ViewBar\?\.same/);assert.match(css,/\[data-view=classic\] :is\(\.which-sky, \.which-row/);
 for(const Q of W.sets)for(const q of Q)for(const a of q.a)assert(a[0].trim()&&a[1].trim(),'Every answer has words, also where the scene shows a thing or a person');
});
