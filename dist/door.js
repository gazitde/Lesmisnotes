/* Who's at the door? One visitor a night, the same for everyone. The puzzle is worked out from the date on the device;
   the streak and the guest book stay in this browser. Nothing is sent. */
(()=>{'use strict';
let lang='he',root=null,S=null,opts={};
const t=(he,en)=>lang==='he'?he:en,esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const P=()=>window.DOOR_PEOPLE||{},N=()=>window.DOOR_NIGHTS,M=()=>window.DOOR_MORE||{};
const MAX=4,day=86400000;
// Night number for a local calendar date; 1 is the first night.
function nightOf(d=new Date()){const [y,m,k]=N().start.split('-').map(Number);return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(y,m-1,k))/day)+1}
function dateOf(n){const [y,m,k]=N().start.split('-').map(Number);return new Date(Date.UTC(y,m-1,k)+(n-1)*day)}
// Who comes, and whether it is a second visit: those have their own lines, their own chapter and the next fact.
function call(n){const md=dateOf(n).toISOString().slice(5,10),[id,v]=(N().special[md]||N().order[(n-1)%N().order.length]).split(':');return {id,visit:+v||1}}
const visitor=n=>call(n).id;
function guest(n){const {id,visit}=call(n),p=P()[id];return visit>1&&p.again?{...p,...p.again,id,visit}:{...p,id,visit:1}}
const refs=w=>[].concat(w.ref);
function seeded(seed){return()=>{seed=(seed*48271+11)%2147483647;return seed/2147483647}}
// Six names: the visitor and five others, in an order fixed by the night.
function suspects(n){const who=visitor(n),r=seeded(n*7919+17),rest=Object.keys(P()).filter(k=>k!==who&&k!=='hugo'&&(P()[k].from||1)<=Math.max(n,1)),near=new Set([visitor(Math.max(1,n-1))]);const out=[];while(out.length<5){const k=rest[Math.floor(r()*rest.length)];if(!out.includes(k)&&!near.has(k))out.push(k)}out.splice(Math.floor(r()*6),0,who);return out}
const clampNight=n=>{const last=Math.max(1,nightOf());return Number.isInteger(n)&&n>=1&&n<=last?n:last};
const url=(l=lang)=>`/${l}/door/`;
const clean=v=>{v=v&&typeof v==='object'?v:{};return {last:+v.last||0,streak:+v.streak||0,best:+v.best||0,done:v.done&&typeof v.done==='object'?v.done:{},book:Array.isArray(v.book)?[...new Set(v.book)].filter(k=>Object.hasOwn(P(),k)):[]}};
const saved=()=>{try{return clean(JSON.parse(opts.load?.()||'null'))}catch{return clean()}};
// Everybody you let in signs the guest book, on old nights too. Only tonight counts for the streak.
function remember(){const v=saved(),who=visitor(S.night),today=S.night===nightOf()&&!v.done[S.night];if(S.won&&!v.book.includes(who))v.book.push(who);S.book=v.book;v.done[S.night]=S.won?S.knocks:9;if(!today){opts.save?.(JSON.stringify(v));return}v.streak=S.won?(v.last===S.night-1?v.streak+1:1):0;v.last=S.won?S.night:v.last;v.best=Math.max(v.best,v.streak);opts.save?.(JSON.stringify(v));S.streak=v.streak}
const grid=s=>s.won?'✊'.repeat(s.knocks)+'🚪':'✊'.repeat(MAX)+'🌙';
function shareText(s=S){return `${t('מי בדלת?','Who’s at the door?')} #${s.night}\n${grid(s)}`}
const count=n=>t(['דפיקה אחת','שתי דפיקות','שלוש דפיקות','ארבע דפיקות'][n-1],['one knock','two knocks','three knocks','four knocks'][n-1]);
function chapter(w){const list=refs(w).filter(x=>x!==w.fact);return list.map((ref,i)=>{const [p,b,c]=ref.split('.'),at=t(`חלק ${['א׳','ב׳','ג׳','ד׳','ה׳'][p-1]}, ספר ${b}, פרק ${c}`,`Part ${p}, Book ${b}, Chapter ${c}`);return `<a class="text-link" href="/${lang}/novel-journey/?focus=chapter%3Ap${p}-b${b}-c${c}">${i?at:t(`הרמזים באו מ${at}`,`The clues came from ${at}`)}</a>`}).join('')}
function bubbles(){const c=guest(S.night).c;return `<ol class="door-says">${c.slice(0,S.knocks).map((x,i)=>`<li class="${i===S.knocks-1?'is-new':''}"><span aria-hidden="true">✊</span><p>${esc(t(x[0],x[1]))}</p></li>`).join('')}</ol>`}
function choices(){return `<div class="door-names" role="group" aria-label="${t('מי דופק?','Who is knocking?')}">${suspects(S.night).map(k=>{const out=S.wrong.includes(k);return `<button type="button" data-door-guess="${k}" ${out?'disabled':''}><b>${esc(t(...P()[k].n))}</b><small>${esc(t(...P()[k].r))}</small></button>`}).join('')}</div>`}
function play(){const left=MAX-S.knocks;return `${bubbles()}${S.miss?`<p class="door-miss" role="status">${esc(S.miss)}</p>`:''}${choices()}<div class="door-more">${left?`<button type="button" class="btn secondary" data-door-knock>${t('לא יודעים? עוד דפיקה','Not sure? Another knock')}</button>`:`<p>${t('זה הרמז האחרון.','That was the last clue.')}</p>`}</div>`}
function after(){const w=guest(S.night),id=w.id,facts=window.BookFacts?.(id)||[],turn=w.visit-1,today=S.night===nightOf();w.fact=facts[turn%Math.max(1,facts.length)]?.at;return `<div class="door-result"><p class="door-score">${S.won?t('פתחתם אחרי ','You opened after ')+count(S.knocks):t('הדלת נשארה סגורה הלילה','The door stayed shut tonight')}</p><h2 id="door-title" tabindex="-1">${esc(t(...w.n))}</h2><p class="door-who">${esc(t(...w.w))}</p>
 <div class="door-share"><p class="door-grid" aria-label="${S.won?count(S.knocks):t('לא נפתח','Not opened')}">${grid(S)}</p>${window.ShareBar?.html({kind:'daily_door',lang,path:url(),text:shareText(),tone:'dark'})||''}</div>
 ${window.BookFact?.(lang,id,turn)||''}<p class="door-links">${chapter(w)}${CAST.includes(id)?`<a class="text-link" href="/${lang}/character-${id}/">${t('להכיר את ','Meet ')}${esc(t(...w.n))}</a>`:''}</p>
 <p class="door-next">${today?`${S.streak>1?`<b>${t(`${S.streak} לילות ברצף.`,`${S.streak} nights in a row.`)}</b> `:''}${t('מחר בלילה ידפוק מישהו אחר. מבעד לדלת כבר שומעים:','Tomorrow night, somebody else knocks. You can already hear them through the door:')} <q class="door-tomorrow">${esc(t(...guest(S.night+1).c[0]))}</q>`:''}${S.night>1?` <button type="button" class="text-button" data-door-night="${S.night-1}">${t('מי דפק אתמול?','Who knocked the night before?')}</button>`:''}${today?'':` <button type="button" class="text-button" data-door-night="0">${t('לדלת של הלילה','Tonight’s door')}</button>`}</p>${guests()}</div>`}
// Nights that were missed can still be opened; they fill the book and leave the run of nights alone.
// The first two nights were kept only in the book.
function missed(v=saved()){const out=[];for(let n=nightOf()-1;n>=1;n--)if(!v.done[n]&&!(n<3&&v.book.includes(visitor(n))))out.push(n);return out}
function guests(){const b=S.book||[],all=Object.values(P()).filter(p=>(p.from||1)<=Math.max(1,nightOf())).length,left=missed().filter(n=>n!==S.night);return b.length||left.length?`<details class="door-book"><summary>${t('ספר האורחים שלכם','Your guest book')} <b>${b.length} ${t('מתוך','of')} ${all}</b></summary>${b.length?`<ul>${b.map(k=>`<li>${esc(t(...P()[k].n))}</li>`).join('')}</ul>`:''}${left.length?`<p class="door-missed"><span>${t('לילות שעוד לא פתחתם:','Nights you haven’t opened yet:')}</span> ${left.slice(0,14).map(n=>`<button type="button" class="text-button" data-door-night="${n}" aria-label="${t('לילה','Night')} ${n}">${n}</button>`).join(' ')}</p>`:''}</details>`:''}
const CAST=['bishop','valjean','javert','fantine','thenardiers','cosette','marius','eponine','enjolras','gavroche'];
function stage(){const id=S?visitor(S.night):'valjean',w=P()[id]||{},img=w.shadow||id;return `<div class="door-stage ${S?.over?'is-open':''} ${S&&!S.won&&S.over?'is-lost':''}"><div class="door-street" aria-hidden="true"><img src="/assets/sets/night-t.webp" alt="" width="880" height="496"></div><img class="door-guest ${w.shadow?'is-shadow':''}" ${S?.over?`src="/assets/cast/${img}.webp"`:'hidden'} alt="" aria-hidden="true"><img class="door-leaf" src="/assets/door/leaf.webp" alt="" width="390" height="722"><img class="door-room" src="/assets/door/room.webp" alt="" width="1760" height="992" fetchpriority="high"></div>`}
function head(){return `<header class="door-head wrap"><nav class="breadcrumb" aria-label="${t('נתיב ניווט','Breadcrumb')}"><ol><li><a href="/${lang}/home/">${t('בית','Home')}</a></li><li><span aria-current="page">${t('מי בדלת?','Who’s at the door?')}</span></li></ol></nav><h1>${t('מי בדלת?','Who’s at the door?')}</h1><p>${t('הבישוף לא נועל. כל לילה דופק מישהו אחר מ״עלובי החיים״, והוא אותו אחד אצל כולם.','The bishop never locks up. Every night somebody else from Les Misérables knocks, and it’s the same visitor for everyone.')}</p></header>`}
function rules(){return `<section class="wrap door-rules"><h2>${t('איך משחקים','How it works')}</h2><ul><li>${t('על הדלת דופקים עד ארבע פעמים, ובכל פעם שומעים עוד משפט.','There are up to four knocks, and with each one you hear another line.')}</li><li>${t('מנחשים מתי שרוצים. טעיתם? הוא דופק שוב.','Guess whenever you like. Wrong? They knock again.')}</li><li>${t('אין ספוילרים. אחרי שהדלת נפתחת יש קישור לפרק שממנו באו הרמזים.','No spoilers. Once the door opens there’s a link to the chapter the clues came from.')}</li></ul>${window.SiteMemory?.line(t('הרצף וספר האורחים','Your streak and guest book'))||''}</section>`}
function room(){if(!S)return `<p class="door-wait">${t('מישהו דופק…','Somebody is knocking…')}</p><noscript><p>${t('כדי לשחק צריך JavaScript.','You need JavaScript to play.')}</p></noscript>`;return `<p class="door-night">${t('לילה','Night')} ${S.night}</p>${S.over?after():play()}`}
function page(o){lang=o.lang;if(!S&&!window.__PRERENDER_STATIC)begin(clampNight(0),false);return `<div class="door-page">${head()}<div class="door-play">${stage()}<div class="door-panel" id="door-panel">${room()}</div></div>${rules()}</div>`}
function begin(n,paintNow=true){const v=saved(),was=v.done[n];S={night:n,knocks:was?(was===9?MAX:was):1,wrong:[],over:!!was,won:!!was&&was!==9,miss:'',streak:v.streak,book:v.book};if(paintNow)paint(true)}
function paint(focus){if(!root)return;const box=root.querySelector('.door-stage'),panel=root.querySelector('#door-panel');panel.innerHTML=room();
 if(S.over&&!box.classList.contains('is-open')||!S.over&&box.classList.contains('is-open')){const tmp=document.createElement('div');tmp.innerHTML=stage();const fresh=tmp.firstElementChild,guest=box.querySelector('.door-guest'),next=fresh.querySelector('.door-guest');if(S.over){next.src=next.getAttribute('src');guest.replaceWith(next);requestAnimationFrame(()=>requestAnimationFrame(()=>{box.classList.add('is-open');box.classList.toggle('is-lost',!S.won)}))}else{box.classList.remove('is-open','is-lost');guest.hidden=true}}
 if(focus&&S.over)root.querySelector('#door-title')?.focus({preventScroll:true})}
// A knock on wood, made here: two short thumps.
let audio=null;
function thump(){try{audio||=new (window.AudioContext||window.webkitAudioContext)();const now=audio.currentTime;[0,.17].forEach((d,i)=>{const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(170-i*12,now+d);o.frequency.exponentialRampToValueAtTime(62,now+d+.09);g.gain.setValueAtTime(.0001,now+d);g.gain.exponentialRampToValueAtTime(.5,now+d+.006);g.gain.exponentialRampToValueAtTime(.0001,now+d+.13);o.connect(g).connect(audio.destination);o.start(now+d);o.stop(now+d+.15)})}catch{}
 const s=root?.querySelector('.door-stage');if(s){s.classList.remove('is-knocking');void s.offsetWidth;s.classList.add('is-knocking')}}
const missLine=(k,n)=>M()[k].no2&&n%2===0?M()[k].no2:M()[k].no;
function guess(k){if(S.over)return;if(k===visitor(S.night)){S.over=S.won=true;remember();paint(true);return}
 S.wrong.push(k);S.miss=M()[k]?t(...missLine(k,S.night)):t(`לא, זה לא ${P()[k].n[0]}.`,`No, not ${P()[k].n[1]}.`);if(S.knocks<MAX){S.knocks++;thump();paint()}else{S.over=true;remember();paint(true)}}
function click(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.doorGuess)guess(d.doorGuess);else if('doorKnock' in d){if(S.knocks<MAX){S.knocks++;S.miss='';thump();paint()}}else if('doorNight' in d){begin(clampNight(+d.doorNight));root.querySelector('.door-play').scrollIntoView({block:'start'})}}
function mount(el,o={}){cleanup();if(window.__PRERENDER_STATIC||!el.querySelector)return;root=el.querySelector('.door-page');if(!root)return;opts=o;begin(clampNight(0),false);paint(false);root.addEventListener('click',click)}
function cleanup(){root?.removeEventListener?.('click',click);root=null;S=null}
// For the home page: tonight's first line, without the answer.
function tonight(l,load){lang=l;if(load)opts={load};const n=clampNight(0),v=saved();return {night:n,line:t(...guest(n).c[0]),next:t(...guest(n+1).c[0]),done:!!v.done[n],streak:v.last>=n-1?v.streak:0}}
window.NightDoor={page,mount,cleanup,nightOf,visitor,guest,call,missed,missLine,suspects,tonight,dateOf,grid};
})();
