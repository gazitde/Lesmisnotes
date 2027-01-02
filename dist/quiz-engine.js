'use strict';
/* Which questions come up, in what order, and where the right answer stands. A visitor's own list of seen questions, kept in
   the browser, puts new ones first: nothing comes back until the whole track has been played. A round that is being played
   grows harder after two right answers and easier after a miss, and its last question is one of its hardest. */
window.QuizEngine = (()=>{
 function questions(content){return content.questions||[]}
 function question(content,id){return questions(content).find(q=>q.id===id)}
 const seeded=seed=>{seed=seed%2147483646+1;return()=>{seed=seed*48271%2147483647;return (seed-1)/2147483646}};
 const shuffle=(list,r)=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const k=Math.floor(r()*(i+1));[a[i],a[k]]=[a[k],a[i]]}return a};
 // seen: {question id: number of the round it was last answered in}.
 function seenOf(content,value){const out={};if(value&&typeof value==='object')for(const [id,n] of Object.entries(value))if(Number.isSafeInteger(n)&&n>0&&question(content,id))out[id]=n;return out}
 function pick(content,track,length,seen,r){const pool=shuffle(questions(content).filter(q=>q.track===track),r),fresh=pool.filter(q=>!seen[q.id]),old=pool.filter(q=>seen[q.id]).sort((a,b)=>seen[a.id]-seen[b.id]);
  if(fresh.length<=length)return [...fresh,...old.slice(0,length-fresh.length)];
  // The easy, middling and hard ones run out together, so a fifth round is as fair as the first.
  const levels=[1,2,3].map(d=>fresh.filter(q=>q.difficulty===d)),share=levels.map(l=>length*l.length/fresh.length),take=share.map(Math.floor);
  for(const i of [0,1,2].sort((a,b)=>share[b]%1-share[a]%1)){if(take[0]+take[1]+take[2]<length&&take[i]<levels[i].length)take[i]++}
  return levels.flatMap((l,i)=>l.slice(0,take[i]))}
 function start(content,track,length,options={}){length=Number(length);if(!questions(content).some(q=>q.track===track)||![5,10,25].includes(length))throw new Error('Invalid quiz set');
  const seed=Number.isSafeInteger(options.seed)&&options.seed>=0?options.seed:Math.floor(Math.random()*2147483645),r=seeded(seed),seen=seenOf(content,options.seen);
  const ids=pick(content,track,length,seen,r).sort((a,b)=>a.difficulty-b.difficulty).map(q=>q.id);
  const level=[1,2].includes(options.level)?options.level:0,run={track,length,ids,index:0,answers:{},selected:null,finished:false,seed,voice:Math.max(0,...Object.values(seen))%3};
  // A level asks for a round that follows the player. Its ids after the current question are only a plan (see next).
  return level?replan(content,{...run,level},0,options):run}
 // How hard the next question should be: two right in a row lift it, a miss lowers it.
 function levelOf(content,run,upto=run.index){let level=run.level||1,streak=0;for(let i=0;i<=upto&&i<run.ids.length;i++){const a=run.answers[run.ids[i]];if(!a)break;if(!a.correct){level=Math.max(1,level-1);streak=0}else if(++streak===2){level=Math.min(3,level+1);streak=0}}return level}
 function wanted(content,run,at){if(at<run.length-1||at===0)return levelOf(content,run,at-1);const met=run.ids.slice(0,at);return met.every(id=>run.answers[id]?.correct)?3:Math.max(2,...met.map(id=>question(content,id).difficulty))}
 // Chooses the question for one place. New ones always come before old ones, then the nearest level, then what the page prefers (options.cost).
 function replan(content,run,at,options={}){if(!run.level||run.answers[run.ids[at]])return run;const met=run.ids.slice(0,at),seen=seenOf(content,options.seen),want=wanted(content,run,at),cost=options.cost||(()=>0);
  const pool=shuffle(questions(content).filter(q=>q.track===run.track&&!met.includes(q.id)),seeded((run.seed+(at+1)*7919)%2147483645)).map(q=>({id:q.id,key:[seen[q.id]?1:0,Math.abs(q.difficulty-want),cost(q),seen[q.id]||0]}));
  pool.sort((a,b)=>{for(let i=0;i<4;i++)if(a.key[i]!==b.key[i])return a.key[i]-b.key[i];return 0});const id=pool[0].id,plan=new Set([...met,id,...run.ids.slice(at),...pool.map(x=>x.id)]);return {...run,ids:[...plan].slice(0,run.length)}}
 // Where each answer stands on the screen. Rounds saved before answers moved keep their places.
 function order(run,id){const all=[0,1,2,3];if(!Number.isSafeInteger(run.seed))return all;let h=run.seed;for(const c of id)h=(h*31+c.charCodeAt(0))%2147483645;return shuffle(all,seeded(h))}
 // After an answer: the question joins the seen list under this round's number.
 function mark(content,value,run){const seen=seenOf(content,value),ids=run.ids.filter(id=>run.answers[id]);if(!ids.length)return seen;const others=Object.entries(seen).filter(([id])=>!ids.includes(id)).map(([,n])=>n),round=Math.max(0,...others)+1;for(const id of ids)seen[id]=round;return seen}
 // How many questions of a track this visitor has not met yet.
 function fresh(content,track,value){const seen=seenOf(content,value);return questions(content).filter(q=>q.track===track&&!seen[q.id]).length}
 function select(run,index){if(!run||run.finished||run.answers[run.ids[run.index]]||!Number.isInteger(index)||index<0||index>3)return run;return {...run,selected:index}}
 function submit(content,run){const id=run.ids[run.index],q=question(content,id);if(!q||run.selected===null||run.answers[id])return run;return {...run,answers:{...run.answers,[id]:{choice:run.selected,correct:run.selected===q.correctIndex}}}}
 // With the content at hand, a round that follows the player picks its next question now; without it, or for an older saved round, the plan stands.
 function next(run,content=null,options={}){if(!run.answers[run.ids[run.index]])return run;if(run.index===run.ids.length-1){if(run.ids.every(id=>run.answers[id]))return {...run,finished:true};return run}const index=run.index+1;if(content)run=replan(content,run,index,options);return {...run,index,selected:run.answers[run.ids[index]]?.choice??null}}
 function previous(run){if(run.index===0)return run;const index=run.index-1;return {...run,index,selected:run.answers[run.ids[index]]?.choice??null}}
 function score(run){const answered=run.ids.filter(id=>run.answers[id]).length;const correct=run.ids.filter(id=>run.answers[id]?.correct).length;return {answered,correct,total:run.ids.length,percent:answered?Math.round(correct/answered*100):0,complete:answered===run.ids.length}}
 function valid(content,run){if(!run||!run.answers||typeof run.answers!=='object'||!Number.isInteger(run.index)||!['story','musical'].includes(run.track)||![5,10,25].includes(run.length)||!Array.isArray(run.ids)||run.ids.length!==run.length||new Set(run.ids).size!==run.length||run.index<0||run.index>=run.length||run.ids.some(id=>question(content,id)?.track!==run.track))return false;if(run.seed!==undefined&&!Number.isSafeInteger(run.seed))return false;if(run.level!==undefined&&![1,2].includes(run.level))return false;return run.ids.every(id=>!run.answers[id]||Number.isInteger(run.answers[id].choice)&&run.answers[id].choice>=0&&run.answers[id].choice<4)}
 function normalize(content,run){const answers={};for(const id of run.ids){const a=run.answers[id];if(a)answers[id]={choice:a.choice,correct:a.choice===question(content,id).correctIndex}}return {...run,answers,selected:answers[run.ids[run.index]]?.choice??null,finished:Boolean(run.finished&&run.ids.every(id=>answers[id]))}}
 // Pages that do not carry the whole pool still know that a round is waiting: enough for one line, never for playing.
 function waiting(run){return !!run&&!!run.answers&&typeof run.answers==='object'&&['story','musical'].includes(run.track)&&Array.isArray(run.ids)&&run.ids.length===run.length&&[5,10,25].includes(run.length)&&run.ids.every(id=>typeof id==='string'&&id.startsWith(run.track+'-'))&&!run.finished}
 return {questions,question,start,order,mark,fresh,select,submit,next,previous,score,valid,normalize,waiting,levelOf};
})();
