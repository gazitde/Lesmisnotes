'use strict';
// The quiz as a barricade: what a right answer builds, what a miss leaves, how hard the next question is, and the 110 questions themselves.
// Everything runs on the page's own code without a browser; how it looks is checked by scripts/browser-quiz-barricade.cjs.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),dist=name=>path.join(root,'dist',name),code=name=>fs.readFileSync(dist(name+'.js'),'utf8');
const RUN='barricade-quiz-run',SEEN='barricade-quiz-seen',ASKED='barricade-quiz-consent';
function boot(lang='he',saved={}){
 const kept=new Map(Object.entries(saved).map(([k,v])=>[k,typeof v==='string'?v:JSON.stringify(v)])),box={innerHTML:'',focus(){},classList:{add(){},remove(){},toggle(){}}},shared=[];
 const c={console,Date,Map,Set,JSON,Math,setTimeout:()=>1,document:{documentElement:{},addEventListener(){},getElementById:id=>id==='quiz-room'?box:null,querySelector:()=>null,querySelectorAll:()=>[]}};c.window=c;vm.createContext(c);
 for(const f of ['research','extras','quiz-engine','quiz-more','quiz-things','quiz-achievement','quiz-scene'])vm.runInContext(code(f),c);
 const C=c.EXTRA_CONTENT.quiz,S=c.QuizScene,load=k=>kept.get(k)??null;
 const page=S.page({lang,content:C,crumbs:'',bookmark:'',load,save:(k,v)=>kept.set(k,String(v)),remove:k=>{kept.delete(k);return true},track(){},reveal(){},memory:()=>'',share:(kind,to,text)=>{shared.push({kind,to,text});return ''}});
 box.innerHTML=page;const press=data=>S.click({dataset:data}),run=()=>JSON.parse(load(RUN));
 const reply=right=>{const r=run(),q=c.QuizEngine.question(C,r.ids[r.index]);press({quizOption:String(right?q.correctIndex:(q.correctIndex+1)%4)});return q};
 const play=pattern=>{for(const right of pattern){reply(right);press({action:'quiz-next'})}};
 return {c,C,Q:c.QuizEngine,S,T:c.QUIZ_THINGS,Things:c.QuizThings,page,html:()=>box.innerHTML,act:a=>press({action:a}),press,run,reply,play,kept,shared};
}
const one=boot(),{C,Q}=one,plain=s=>s.replace(/<\/?bdi[^>]*>/g,'').replace(/<[^>]+>/g,' ').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/\s+/g,' ');
// Plays the engine alone, with a chosen answer for every place.
function round(track,length,seed,right,level=1,seen={}){let run=Q.start(C,track,length,{seed,seen,level});const hard=[];for(let i=0;i<length;i++){const q=Q.question(C,run.ids[i]);hard.push(q.difficulty);run=Q.submit(C,Q.select(run,right(i,q)?q.correctIndex:(q.correctIndex+1)%4));seen=Q.mark(C,seen,run);run=Q.next(run,C,{seen,cost:x=>one.Things.cost(C,run,x)})}return {run,hard,seen}}
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,ALL={story:60,musical:50};

test('every right answer lifts the next question, a miss lowers it, and Javert keeps the hardest level for last',()=>{
 for(const track of ['story','musical'])for(let seed=1;seed<40;seed++){
  assert.deepEqual(round(track,5,seed,()=>true).hard,[1,2,3,4,5],'Five right answers climb to the top');
  assert.deepEqual(round(track,5,seed,()=>false).hard,[1,1,1,1,5],'Misses keep it gentle until Javert comes');
  assert.deepEqual(round(track,5,seed,i=>i<2).hard,[1,2,3,2,5],'After a miss the next one is easier');
  assert.deepEqual(round(track,10,seed,()=>true).hard,[1,1,2,2,3,3,4,4,4,5],'A longer round climbs more slowly');
  for(const length of [5,10])for(const right of [()=>true,()=>false,i=>i%2===0,i=>i%3>0]){const {hard,run}=round(track,length,seed,right);assert(hard.slice(0,-1).every(x=>x<hard.at(-1)),`${track} ${length} ${seed}: ${hard}`);assert(run.finished&&Q.valid(C,run));assert.equal(new Set(run.ids).size,length)}}
});
test('the next round starts by how the last one went, and whoever did well meets no giveaways',()=>{
 for(const track of ['story','musical'])for(let seed=1;seed<40;seed++){
  const good=round(track,5,seed,i=>i!==2),up=Q.startLevel(good.run);assert.equal(up,2);const next=round(track,5,seed+1,()=>true,up,good.seen);assert.deepEqual(next.hard,[2,3,4,4,5]);assert.equal(Q.startLevel(next.run),3);
  assert(round(track,5,seed+1,()=>false,up,good.seen).hard.every(x=>x>1),'Even after misses the easiest level stays away');
  const third=round(track,5,seed+2,i=>i<2,3,next.seen);assert.equal(Q.startLevel(third.run),2,'Two of five eases');assert.equal(Q.startLevel(round(track,5,seed+2,i=>i<3,3,next.seen).run),3,'Three of five stays');assert.equal(Q.startLevel(round(track,5,seed,()=>false).run),1)}
 assert.equal(Q.startLevel(null),1);assert.equal(Q.startLevel({...round('story',5,3,()=>true).run,finished:false}),1,'A round that was left says nothing');
});
test('three hundred rounds: no question before its time, Javert’s is above the average, strong players climb and weak ones get it easier',()=>{
 let played=0;
 for(const track of ['story','musical'])for(const length of [5,10]){const levels={};for(const [name,right] of Object.entries({strong:()=>true,weak:()=>false,mixed:(i,q)=>(i*7+q.id.charCodeAt(q.id.length-1))%5>1})){
  let seen={},run=null;const last=new Map(),met=new Set(),first=Math.floor(ALL[track]/length),hard=[];
  for(let g=1;g<=25;g++){const r=round(track,length,g*977+length,right,Q.startLevel(run),seen);run=r.run;seen=r.seen;hard.push(r.hard);played++;
   assert(r.hard.at(-1)===5&&r.hard.at(-1)>mean(r.hard),`${track} ${length} ${name} ${g}: ${r.hard}`);
   run.ids.forEach((id,i)=>{const now=(g-1)*length+i;if(g<=first){assert(!met.has(id),`${track} ${length} ${name} round ${g}: ${id} again`);met.add(id)}else if(last.has(id))assert(now-last.get(id)>=ALL[track]/2-length,`${id} came back after ${now-last.get(id)}`);last.set(id,now)})}
  assert.equal(met.size,ALL[track],'The whole track, once');levels[name]=hard}
  const body=(name,a,b)=>mean(levels[name].slice(a,b).flatMap(h=>h.slice(0,-1)));
  if(length===5){assert(body('strong',0,1)<body('strong',1,2)&&body('strong',1,2)<body('strong',2,3),'Strong: every one of the first rounds is harder than the one before');assert(body('strong',1,5)>body('weak',1,5)+1,'And much harder than what a weak player gets');assert(levels.strong.slice(1,5).flat().every(x=>x>1));assert(levels.weak.slice(0,2).every(h=>h.slice(0,-1).every(x=>x===1)));assert(levels.strong.slice(0,3).every(h=>h.every((x,i)=>!i||x>=h[i-1])),'Inside a round it only goes up')}
  const first=Math.floor(ALL[track]/length);assert(body('strong',first,25)>body('weak',first,25)+.8,'Once everything was seen, the same again')}
 assert.equal(played,300);
});
test('the first question of a first visit has answers that mean something',()=>{
 for(const track of ['story','musical'])for(let seed=0;seed<300;seed++){const q=Q.question(C,Q.start(C,track,5,{seed,seen:{},level:1}).ids[0]);assert(!q.bare&&q.difficulty===1&&q.options.every(o=>!o.role),q.id)}
});
test('nothing comes back until a whole track has been played, however it goes',()=>{
 for(const [track,all] of [['story',60],['musical',50]])for(const length of [5,10,25])for(const right of [()=>true,()=>false,i=>i%2===0]){let seen={};const met=new Set();for(let g=1;g<=Math.floor(all/length);g++){const r=round(track,length,g*101,right,g%3+1,seen);seen=r.seen;for(const id of r.run.ids){assert(!met.has(id),`${track} ${length} round ${g}: ${id}`);met.add(id)}}assert.equal(met.size,all-all%length)}
});
test('every question brings a thing of its own, never the same one twice in a round, and every thing has a light picture',()=>{
 const names=Object.keys(one.T);assert(names.length>=25);let total=0;
 for(const f of fs.readdirSync(dist('assets/quiz'))){const size=fs.statSync(dist('assets/quiz/'+f)).size;assert(size<=60*1024,f);total+=size}assert(total<=300*1024,'All the pictures together: '+total);
 for(const k of names){assert(fs.existsSync(dist(`assets/quiz/${k}.webp`)),k);for(const words of one.T[k].slice(0,3))for(const w of words)assert(w&&!/[–—]/.test(w),k)}
 const puppets=new Set(fs.readdirSync(dist('assets/cast')));for(const q of C.questions){assert(q.things.length,q.id);for(const k of q.things)assert(one.T[k],`${q.id}: ${k}`);if(q.who)assert(puppets.has(q.who+'-s.webp')&&puppets.has(q.who+'.webp'),`${q.id}: ${q.who}`)}
 let own=0,short=0;for(const track of ['story','musical'])for(const length of [5,10,25])for(let seed=1;seed<30;seed++){const {run}=round(track,length,seed,i=>i%3>0),things=Object.values(one.Things.assign(C,run));assert.equal(new Set(things).size,length);if(length===5)for(const id of run.ids){short++;if(Q.question(C,id).things.includes(one.Things.assign(C,run)[id]))own++}}
 assert(own/short>.97,`In a short round the thing belongs to its question: ${own} of ${short}`);
});
test('110 questions: the answers fit a plank, and the right one does not give itself away by its length',()=>{
 assert.equal(C.questions.length,110);
 for(const lang of ['he','en']){let longest=0;const [Qmax,Omax]=lang==='he'?[70,32]:[84,46];
  for(const q of C.questions){const texts=q.options.map(o=>o.text[lang]);assert.equal(new Set(texts).size,4,q.id);assert(q.question[lang].length<=Qmax,`${q.id} ${lang}: ${q.question[lang].length}`);for(const x of texts)assert(x&&x.length<=Omax,`${q.id} ${lang}: ${x}`);assert(q.explanation[lang].length<=230&&!/[–—]/.test(JSON.stringify([q.question,texts,q.explanation])),q.id);
   const right=texts[q.correctIndex];assert(!q.question[lang].split(/[\s,.?״“”]+/).join(' ').match(new RegExp('(^| )'+right.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'( |$)')),`${q.id} answers itself`);if(texts.every((x,i)=>i===q.correctIndex||x.length<right.length))longest++}
  assert(longest<=C.questions.length/3,`The right answer is the longest in ${longest}`)}
 for(const q of C.questions){assert(q.sources.length,q.id);assert(['story','musical'].includes(q.track))}
});
test('the first screen starts with one press and keeps every question to itself',()=>{
 for(const lang of ['he','en']){const h=boot(lang),page=h.page;assert.match(page,/data-action="quiz-start"/);assert.doesNotMatch(page,/data-quiz-option|data-quiz-length|type="checkbox"/);
  assert.match(plain(page),lang==='he'?/השאלות מגלות את העלילה, כולל הסוף\. בלחיצה אתם מסכימים לזה\./:/give away the plot, the ending included\. By pressing, you agree/);
  for(const q of C.questions)assert(!page.includes(q.question[lang]),q.id);
  h.act('quiz-pick');assert.equal((h.html().match(/data-quiz-length=/g)||[]).length,3);h.press({quizTrack:'musical'});h.press({quizLength:'10'});h.act('quiz-start');assert.equal(h.run().ids.length,10);assert(h.run().ids.every(id=>id.startsWith('musical-')));
  // The next visit: the round waits; a finished one leaves its track as the choice.
  const again=boot(lang,Object.fromEntries(h.kept));again.kept.set(ASKED,'off');assert.match(boot(lang,{[RUN]:h.kept.get(RUN)}).page,/data-action="quiz-resume"/)}
});
test('a right answer puts its thing on the barricade and a miss leaves a hole, with the reason first and the sources folded',()=>{
 for(const lang of ['he','en']){const h=boot(lang);h.act('quiz-start');assert.equal((h.html().match(/data-quiz-option=/g)||[]).length,4);assert.doesNotMatch(h.html(),/class="qz-thing"|class="qz-gap/);
  const first=h.reply(true),name=h.T[h.Things.assign(h.C,h.run())[first.id]];assert.equal((h.html().match(/class="qz-thing"/g)||[]).length,1);assert(h.html().includes(`/assets/quiz/${h.Things.assign(h.C,h.run())[first.id]}.webp`));assert.match(h.html(),/was-right/);assert.match(plain(h.html()),new RegExp(lang==='he'?name[0][0]+' על המתרס':'is on the barricade'));
  const text=h.html();assert(text.indexOf('id="qz-why"')<text.indexOf('<details class="qz-sources">'));assert.equal(text.slice(text.indexOf('quiz-explanation'),text.indexOf('id="qz-why"')).includes('http'),false,'No links above the reason');
  h.act('quiz-next');const second=h.reply(false);assert.equal((h.html().match(/class="qz-gap/g)||[]).length,1);assert.match(h.html(),/was-wrong/);assert(plain(h.html()).includes(second.options[second.correctIndex].text[lang]),'The right answer is given');assert.equal((h.html().match(/class="qz-thing"/g)||[]).length,1,'What was built stays')}
});
test('Javert asks the last question through the hole that was left, and knocks when there is none',()=>{
 for(const lang of ['he','en']){const miss=boot(lang);miss.act('quiz-start');miss.play([true,false,true,true]);const id=miss.run().ids[1],gone=miss.T[miss.Things.assign(miss.C,miss.run())[id]][0][lang==='he'?0:1];
  assert.match(miss.html(),/qz-stage quiz-play is-ask {1,2}is-last has-peer/);assert.match(miss.html(),new RegExp(`class="qz-gap is-peer" data-k="${id}"`));assert(plain(miss.html()).includes(lang==='he'?`ז׳אבר, דרך החור של ${gone}`:`Javert, through the hole where ${gone} should be`));
  const r=miss.run();assert(plain(miss.html()).includes(Q.question(C,r.ids[4]).question[lang]),'His question is the question, word for word');
  const none=boot(lang);none.act('quiz-start');none.play([true,true,true,true]);assert.match(none.html(),/is-last/);assert.doesNotMatch(none.html(),/is-peer|has-peer/);assert.match(plain(none.html()),lang==='he'?/ז׳אבר (דופק על|מציץ מעל) המתרס:/:/Javert (knocks on the barricade|looks over the top):/);assert.match(none.html(),/--near:1\.00/);
  const first=boot(lang);first.act('quiz-start');assert.doesNotMatch(first.html(),/is-last|qz-javert-says/,'Only the last one is his')}
});
test('the ending says how it went, who stands there and what the missing thing did',()=>{
 for(const lang of ['he','en']){const h=boot(lang);h.act('quiz-start');h.play([true,true,true,true,false]);const r=h.run(),text=plain(h.html()),gone=h.T[h.Things.assign(h.C,r)[r.ids[4]]];assert(r.finished);
  assert(text.includes(lang==='he'?'ארבע מתוך חמש':'Four out of five'));assert(text.includes(gone[2][lang==='he'?0:1]),'The hole has a story');assert.match(h.html(),new RegExp(`class="qz-gap is-peer" data-k="${r.ids[4]}"`));assert.equal((h.html().match(/class="qz-thing"/g)||[]).length,4);assert.equal((h.html().match(/class="qz-gap/g)||[]).length,1);
  for(const id of r.ids){const who=Q.question(C,id).who;if(r.answers[id].correct&&who&&who!=='javert')assert(h.html().includes(`/assets/cast/${who}-s.webp`),`${who} stands on the barricade`)}
  const line=h.shared.at(-1);assert.equal(line.kind,'quiz_achievement');assert(line.text.startsWith(lang==='he'?'ארבע מתוך חמש':'Four out of five')&&line.text.includes(gone[2][lang==='he'?0:1]));assert.equal(line.to,`/${lang}/quiz/`);
  assert.doesNotMatch(h.html(),/SVG badge|quiz-download"|<textarea|<form/);assert.match(h.html(),/data-action="quiz-start"/);
  h.act('quiz-start');assert(!h.run().finished&&h.run().ids.every(id=>!r.ids.includes(id)),'Another round, other questions')}
});
test('a right answer to Javert’s question closes the hole he looks through, and the miss still counts',()=>{
 for(const lang of ['he','en']){const at=lang==='he'?0:1,h=boot(lang);h.act('quiz-start');h.play([true,false,true,true]);const id=h.run().ids[1],thing=h.Things.assign(h.C,h.run())[id];
  assert(plain(h.html()).includes(lang==='he'?'תשובה נכונה סוגרת את החור':'a right answer closes the hole'),'What is at stake is said');assert.match(h.html(),/is-peer/);h.reply(true);
  const html=h.html();assert.match(html,new RegExp(`class="qz-thing is-late" data-k="${id}"[^>]*><img class="" src="/assets/quiz/${thing}\\.webp"`));assert.doesNotMatch(html,/is-peer|has-peer|class="qz-gap/);assert.match(html,/--near:0\.00/,'Javert is off');
  const line=html.match(/id="qz-shut">([^<]+)</)[1];assert(line.includes(h.T[thing][0][at]),line);assert.match(html,/aria-labelledby="[^"]*qz-shut"/);
  h.act('quiz-next');const end=plain(h.html());assert(end.includes(lang==='he'?'ארבע מתוך חמש':'Four out of five')&&!h.html().includes('is-won'),'The score is honest');assert(end.includes(plain(line)),'The ending tells it');assert(h.html().match(/class="quiz-review"[\s\S]*○/),'The answers show the miss');assert(h.shared.at(-1).text.startsWith(lang==='he'?'ארבע מתוך חמש':'Four out of five'));
  // Two misses: the last one closes, the other hole stays and is counted as one.
  const two=boot(lang);two.act('quiz-start');two.play([false,true,false,true,true]);const ids=two.run().ids;assert.match(two.html(),new RegExp(`class="qz-gap is-peer" data-k="${ids[0]}"`));assert.match(two.html(),new RegExp(`class="qz-thing is-late" data-k="${ids[2]}"`));assert(plain(two.html()).includes(lang==='he'?'המתרס עומד, עם חור אחד':'The barricade stands, with one hole'));
  // Missed again: he stays where he is.
  const no=boot(lang);no.act('quiz-start');no.play([true,false,true,true]);no.reply(false);assert.match(no.html(),/is-peer/);assert.doesNotMatch(no.html(),/is-late|qz-shut/)}
});
test('the line that says the hole is filled comes when it has closed, and the plain page tells in words all that stands and all that is missing',()=>{
 const css=fs.readFileSync(dist('quiz.css'),'utf8'),delay=Number(css.match(/#qz-shut \{[^}]*animation: qz-tell [\d.]+s ([\d.]+)s/)[1]),close=css.match(/animation: qz-close ([\d.]+)s ([\d.]+)s/).slice(1).map(Number);assert(delay>=close[0]+close[1],'After the hole');
 for(const lang of ['he','en']){const h=boot(lang);h.act('quiz-start');h.play([true,false,true]);h.reply(false);const at=lang==='he'?0:1,r=h.run(),thing=h.Things.assign(h.C,r),line=plain(h.html().match(/<p class="sr-only qz-standing">(.*?)<\/p>/)?.[1]||'');h.act('quiz-next');const now=plain(h.html().match(/<p class="sr-only qz-standing">(.*?)<\/p>/)[1]);for(const id of r.ids.slice(0,4))assert(now.includes(h.T[thing[id]][1][at].replace(/&/g,'&amp;')),now);assert(!line)}
});
test('Javert has at least eight lines and says all of them before one comes back, also after the page was closed',()=>{
 const {ASKS,SHUT}=one.S;assert(ASKS.length>=8);assert(SHUT.length>=4);for(const lang of ['he','en']){const k=lang==='he'?0:1;let kept={};const said=[];
  for(let g=0;g<ASKS.length*2;g++){const h=boot(lang,kept);h.act('quiz-start');if(g%4===3){h.play([true,false]);h.act('quiz-start')}h.play([true,g%2===0,true,true]);const line=ASKS.find(x=>plain(h.html()).includes(x[k]));assert(line,'He speaks');said.push(line[k]);h.reply(true);assert(JSON.parse(h.kept.get(SEEN))._javert===g+1);h.act('quiz-next');kept=Object.fromEntries(h.kept)}
  for(let a=0;a+ASKS.length<=said.length;a+=ASKS.length)assert.equal(new Set(said.slice(a,a+ASKS.length)).size,ASKS.length)}
});
test('what is said fits: a count is right, nothing promises a next question at the end, and nobody cheers over a grave',()=>{
 const once=/טעות אחת|One mistake/,more=/עוד טעות|Another mistake/,next=/השאלה הבאה|עוד אחת כזאת|next question|One more like/,V=one.S.VOICES;let grim=0;
 const soft=new Set(V.flatMap(v=>v.yes[1].filter(x=>x[2]==='s').flatMap(x=>x.slice(0,2))));assert(soft.size>=20);for(const v of V)assert(v.yes[1].filter(x=>x[2]==='s').length>=5);
 for(const lang of ['he','en'])for(let g=0;g<36;g++){const h=boot(lang,{[SEEN]:{'story-01':g%3+1}});if(g%2)h.press({quizTrack:'musical'});h.act('quiz-start');let misses=0;const said=new Set();
  for(let i=0;i<5;i++){const right=(g>>(i%4))%2===0;if(!right)misses++;const q=h.reply(right),line=h.html().match(/class="quiz-who">[^<]*<\/b> ([^<]*)<\/span>/)[1].replace(/&#39;/g,"'");
   if(once.test(line))assert.equal(misses,1,line);if(more.test(line))assert(misses>1,line);if(i===4)assert.doesNotMatch(line,next);if(right&&q.grim){grim++;assert(soft.has(line),`${q.id}: ${line}`);assert.match(h.html(),/is-grave/)}
   if(!/ברצף|in a row/.test(line)){assert(!said.has(line),'Twice in a round: '+line);said.add(line)}h.act('quiz-next')}}
 assert(grim>20,String(grim));
});
test('a name on a plank comes with who it is, unless that would be the answer',()=>{
 const named=C.questions.filter(q=>q.options.some(o=>o.role));assert(named.length>=10,String(named.length));
 for(const q of named){assert(q.options.filter(o=>o.role).length>=3,q.id);const right=q.options[q.correctIndex];assert(right.role||!q.options.every((o,i)=>i===q.correctIndex||o.role),`${q.id}: the one without a line would stand out`);for(const lang of ['he','en'])for(const o of q.options)if(o.role)assert(o.role[lang].length<=32&&!/[–—]/.test(o.role[lang]))}
 assert(!Q.question(C,'musical-28').options.some(o=>o.role),'Who shows us the streets? Not with “a street boy” under the name');
 const h=boot('he');h.act('quiz-start');const r=h.run();r.ids[0]='story-10';r.ids=[...new Set([...r.ids,'story-01','story-02'])].slice(0,5);const g=boot('he',{[RUN]:r});g.act('quiz-resume');assert.match(g.html(),/אנז׳ולרא<small>סטודנט ממשפחה עשירה<\/small>/);
});
test('Hebrew questions keep a song’s English name in one piece, and no text repeats a word by mistake',()=>{
 for(const q of C.questions)for(const o of [q.question,q.explanation,...q.options.map(x=>x.text)]){assert.doesNotMatch(o.he,/־[A-Za-z]/,q.id);assert.doesNotMatch(o.he,/(^|\s)(\S+) \2(\s|$)/,q.id);assert.doesNotMatch(o.en,/’s’s|\b(\w+) \1\b/,q.id)}
 const r={track:'musical',length:5,ids:['musical-27','musical-19','musical-06','musical-03','musical-05'],index:0,answers:{},selected:null,finished:false,seed:4},h=boot('he',{[RUN]:r});h.act('quiz-resume');assert(h.html().includes('בשיר <bdi class="qz-title">Do You Hear the People Sing</bdi>?'));
 h.play([true]);assert(h.html().includes('<bdi class="qz-title">Bring Him Home</bdi>?'));h.play([true]);assert(h.html().includes('השיר <bdi class="qz-title">Do You Hear the People Sing?</bdi> חוזר'));
});
test('the one who speaks stands behind the pile, in the picture and with the face free, and the broken plank falls under the note',()=>{
 const css=fs.readFileSync(dist('quiz.css'),'utf8'),z=k=>Number(css.match(new RegExp(`^\\${k} \\{[^}]*z-index: (-?\\d+)`,'m'))[1]);assert(z('.qz-hosts')<z('.qz-things'),'Nothing that was won is covered');assert.equal(z('.qz-fall'),-1);
 for(const n of [5,10,25])for(const who of ['gavroche','bishop','eponine','thenardiers','enjolras','javert'])for(let seed=0;seed<40;seed++)for(let i=0;i<n;i++)for(const peer of i===n-1?[-1,0,n-2]:[-1]){const s=one.S.slot(n,seed,i,who,peer),half=one.S.SIZE[who]/480*172/2;assert(s.y>=0&&s.y+172<=320,`${n} ${i}: ${s.y}`);assert(Math.abs(s.x)+half<=205,`${who} ${s.x}`);assert(s.top-s.y<=(peer<0?92:110),`${n} ${who} ${i} ${peer}: ${s.top-s.y} of 172 behind the pile`)}
 const h=boot('he');h.act('quiz-start');h.reply(false);const html=h.html();assert(html.indexOf('class="qz-note"')<html.indexOf('class="qz-fall"')&&html.indexOf('class="qz-fall"')<html.indexOf('data-action="quiz-next"'));assert.match(html,/--sx:-?[\d.]+;--sy:\d+/);
});
test('a round without a miss is a victory, and the badge belongs to whoever stands in the middle',()=>{
 const won=boot('he');won.act('quiz-start');won.play([true,true,true,true,true]);assert.match(won.html(),/quiz-result is-end is-won/);assert.doesNotMatch(won.html(),/class="qz-gap/);
 const middle=h=>h.html().match(/class="qz-puppet"[^>]*><img class="" src="\/assets\/cast\/([a-z]+)-s/)[1],badge=h=>plain(h.html()).match(/התג שלכם: (.*?) על המתרס/)[1];
 const met={};for(const wins of [0,1,2,3,4,5]){const h=boot('he');h.act('quiz-start');h.play([0,1,2,3,4].map(i=>i<wins));met[badge(h)]=middle(h)}
 const tier=id=>C.badgeTiers.find(b=>b.id===id).name.he;
 assert.equal(met[tier('candlestick-keeper')],'bishop','The two candlesticks are the bishop’s');assert.equal(met[tier('barricade-reader')],'enjolras','The view from the barricade is Enjolras’s');
});
test('rounds saved before the barricade still open, play in their old order and end',()=>{
 const ids=C.questions.filter(q=>q.track==='story').slice(0,5).map(q=>q.id),old={track:'story',length:5,ids,index:2,answers:{[ids[0]]:{choice:0,correct:true},[ids[1]]:{choice:3,correct:true}},selected:null,finished:false};
 assert(Q.valid(C,old));const h=boot('he',{[RUN]:old});assert.match(h.page,/data-action="quiz-resume"/);h.act('quiz-resume');assert(plain(h.html()).includes(Q.question(C,ids[2]).question.he));h.play([true,true,true]);assert.deepEqual([...h.run().ids],[...ids],'The saved order stands');assert(h.run().finished);assert.match(h.html(),/quiz-result/);
 const done={...old,index:4,finished:true,answers:Object.fromEntries(ids.map(id=>[id,{choice:1,correct:false}]))},end=boot('en',{[RUN]:done});end.act('quiz-resume');assert.match(end.html(),/quiz-result/);assert.match(plain(end.html()),/ out of five/);
 for(const bad of [{...old,level:9},{...old,ids:ids.slice(1)},{...old,track:'x'},'nonsense'])assert.doesNotMatch(boot('he',{[RUN]:bad}).page,/quiz-resume/);
});
test('long rounds keep the same board: more rows, smaller things, all inside its width',()=>{
 for(const n of [5,10,25]){const d=one.S.ROWS[n];assert.equal(d.rows.reduce((a,b)=>a+b),n);for(let seed=0;seed<60;seed++){const spots=one.S.places(n,seed);assert.equal(spots.length,n);for(const p of spots){assert(Math.abs(p.x)+p.w/2<=195.5,`${n}: ${p.x}`);assert(p.y>=0&&p.y+p.h*1.16<=d.end)}}}
});
test('the quiz travels alone: its files load on its own page only, and the built page shows no question',()=>{
 const build=fs.readFileSync(path.join(root,'prerender.mjs'),'utf8');for(const f of ['quiz-more','quiz-things','quiz-achievement','quiz-scene'])assert(build.includes(`'${f}'`));
 const app=code('app');assert.doesNotMatch(app,/data-quiz-option|quiz-explanation|QUIZ_VOICES/);assert.equal(JSON.parse(JSON.stringify((()=>{const c={window:{}};vm.runInNewContext(code('extras'),c);return c.window.EXTRA_CONTENT.quiz.questions})())).length,0,'No page carries the questions except the quiz');
});
