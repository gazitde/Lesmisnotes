/* Who's at the door? One visitor a night, the same for everyone. This small part knows the calendar and what this browser remembers;
   the home page needs only this. The scene itself is in door-scene.js. Nothing is sent. */
(()=>{'use strict';
const P=()=>window.DOOR_PEOPLE||{},N=()=>window.DOOR_NIGHTS,day=86400000;
let store={};
const start=()=>{const [y,m,k]=N().start.split('-').map(Number);return Date.UTC(y,m-1,k)};
// Night number for a local calendar date; 1 is the first night.
const nightOf=(d=new Date())=>Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-start())/day)+1;
const dateOf=n=>new Date(start()+(n-1)*day);
// Who comes, and whether it is a second visit: those have their own lines, their own chapter and the next fact. Nights before the first go round from the end.
// Three dates belong to somebody. If that guest would also come in the ordinary way within a week, whoever gave up the date comes instead.
const special=n=>N().special[dateOf(n).toISOString().slice(5,10)],turn=n=>{const o=N().order;return o[((n-1)%o.length+o.length)%o.length]},WEEK=7,same=(a,b)=>a.split(':')[0]===b.split(':')[0];
function due(n){const date=special(n);if(date)return date;let who=turn(n);for(let d=1-WEEK;d<WEEK;d++){const x=d&&special(n+d);if(x&&same(x,who))who=turn(n+d)}return who}
function call(n){const [id,v]=due(n).split(':');return {id,visit:+v||1}}
const visitor=n=>call(n).id;
function guest(n){const {id,visit}=call(n),p=P()[id];return visit>1&&p.again?{...p,...p.again,id,visit}:{...p,id,visit:1}}
const clean=v=>{v=v&&typeof v==='object'?v:{};return {last:+v.last||0,streak:+v.streak||0,best:+v.best||0,done:v.done&&typeof v.done==='object'?v.done:{},book:Array.isArray(v.book)?[...new Set(v.book)].filter(k=>Object.hasOwn(P(),k)):[]}};
const use=o=>{store=o||{}};
const saved=()=>{try{return clean(JSON.parse(store.load?.()||'null'))}catch{return clean()}};
const save=v=>store.save?.(JSON.stringify(v));
// This game alone; the rest of what the site remembers stays.
const clear=()=>store.clear?store.clear():save(clean());
// Nights that can still be opened: missed, or lost on an earlier evening. The first two nights were once kept only in the book.
function missed(v=saved()){const out=[];for(let n=nightOf()-1;n>=1;n--)if((!v.done[n]||v.done[n]===9)&&!(n<3&&!v.done[n]&&v.book.includes(visitor(n))))out.push(n);return out}
// What to open next: a missed night, or for somebody new, one of three evenings from before the first night.
const EARLY=[0,-1,-2];
function next(v=saved()){const list=missed(v);if(list.length)return list[0];const n=EARLY.find(k=>!v.done[k]||v.done[k]===9);return n===undefined||Object.keys(v.done).length>4?null:n}
const streak=(v=saved())=>v.last>=nightOf()-1?v.streak:0;
// For the home page: tonight's first line, without the answer.
function tonight(l,load){if(load)use({load});const n=Math.max(1,nightOf()),v=saved(),t=x=>x[l==='he'?0:1];return {night:n,line:t(guest(n).c[0]),next:t(guest(n+1).c[0]),done:!!v.done[n],streak:streak(v),book:v.book.length}}
window.NightDoor={nightOf,dateOf,call,visitor,guest,clean,use,saved,save,clear,missed,next,EARLY,streak,tonight};
})();
