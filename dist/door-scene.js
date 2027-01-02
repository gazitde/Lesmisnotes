/* Who's at the door? The scene. A night in the bishop's house: somebody knocks, the player listens, lifts the lantern or asks,
   guesses, and the guest sits down with everybody this player has let in. All of it is worked out here; every sound is made on the spot, and only when asked for. */
(()=>{'use strict';
const D=window.NightDoor;if(!D)return;
let lang='he',root=null,S=null,snd=null,timers=[],seen=null;
const t=(he,en)=>lang==='he'?he:en,T=x=>x[lang==='he'?0:1],esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const P=()=>window.DOOR_PEOPLE||{},R=()=>window.DOOR_ROOM||{},M=()=>window.DOOR_MORE||{},ASK=()=>window.DOOR_ASK||{},MEET=()=>window.DOOR_MEET||[];
const MAX=4,TRIES=3,SEATS=9,ACTS=['listen','light','ask'];
const plain=()=>!!window.ViewBar?.on(),still=()=>plain()||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||document.documentElement.hasAttribute?.('data-still');
// With movement off there is nothing to wait for.
const later=(f,ms)=>{if(still())f();else timers.push(setTimeout(f,ms))},hush=()=>{timers.forEach(clearTimeout);timers=[]};
const $=s=>root?.querySelector(s);
// Those who barely reach the window.
const SMALL=w=>w.id==='gavroche'||w.id==='gervais'||w.id==='cosette'&&w.visit<2||w.id==='azelma';
const ART={valjean:1,cosette:1,joly:1,feuilly:1,bossuet:1,prouvaire:1,bahorel:1,combeferre:1,tholomyes:1,babet:1,cravatte:1,claquesous:1,boulatruelle:1,scaufflaire:1,labarre:1,hucheloup:1,gribier:1,barber:1,pontmercy:1,napoleon:1,baptistine:1,toussaint:1,favourite:1,innocente:1,centenarian:1,azelma:1,plutarque:1,victurnien:1,bougon:1,aunt:1};
// Cosette comes as a child, and again as a young woman. Valjean has a stick, not the candlestick he has yet to be given.
const pic=(id,visit=1,small=false)=>ART[id]&&!(id==='cosette'&&visit>1)?`/assets/guests/${id}.webp`:`/assets/cast/${id}${small?'-s':''}.webp`;

// The round pictures of the guest book show a face: the face picture where there is one, and otherwise the puppet moved up to it. Little Cosette and Valjean with his stick keep their own.
const FACE={gavroche:1,enjolras:1,thenardiers:1,bishop:1,eponine:1,fantine:1,marius:1,javert:1},LOW={cosette:1,gervais:1,azelma:1,centenarian:1};
const plate=id=>FACE[id]?`<img class="is-face" src="/assets/cast/${id}-face.webp" width="400" height="400" alt="" loading="lazy" decoding="async">`:`<img${LOW[id]?' class="is-low"':''} src="${pic(id,1,true)}" alt="" loading="lazy" decoding="async">`;

/* ---------- the riddle ---------- */
function seeded(seed){seed=Math.abs(seed)||1;return()=>{seed=(seed*48271+11)%2147483647;return seed/2147483647}}
const JOKES=['bishop','magloire','hugo','napoleon'];
// Six names, the same for everyone that night: the visitor, and five who could have said the same thing. Every fourth night one of them is a joke.
function suspects(n){const {id:who,visit}=D.call(n),r=seeded(n*7919+17),ok=k=>P()[k]&&k!==who&&(P()[k].from||1)<=Math.max(n,1),room=R()[who]||{};
 const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const out=mix(((visit>1&&room.like2)||room.like||'').split(' ').filter(ok)).slice(0,5);
 for(const k of mix(Object.keys(P()).filter(k=>ok(k)&&!JOKES.includes(k))))if(out.length<5&&!out.includes(k))out.push(k);
 if(n%4===0){const j=mix(JOKES.filter(k=>ok(k)&&!out.includes(k)))[0];if(j)out[4]=j}
 out.splice(Math.floor(r()*6),0,who);return out}
// Nights opened on the first knock, counted back from the newest. Whoever keeps doing it gets the easier helps later. Nothing is said about it.
function level(v=D.saved()){let run=0;for(const n of Object.keys(v.done).map(Number).sort((a,b)=>b-a)){if(v.done[n]!==1)break;run++}return run>=4?2:run>=2?1:0}
// What is used up, by the player or by a guest who spoke unasked.
const used=(k,s=S)=>s.acts.includes(k)||!!s.spent?.includes(k);
function helps(s=S){if(!s)return ACTS;if(s.level===2)return ['light','listen','ask'].slice(0,1+s.acts.length);if(s.level===1)return s.acts.length?ACTS:ACTS.slice(0,2);return ACTS}
const knocks=s=>Math.min(MAX,1+s.acts.length+2*s.wrong.length);
const see=w=>(w.visit>1&&R()[w.id]?.see2)||R()[w.id]?.see||['',''];
// One question out of two or three; the night decides in what order they stand.
function asks(w){const [first,...more]=ASK()[w.visit>1?w.id+':2':w.id]||['why'],a=[[first,w.c[2]],...more.map(([k,he,en])=>[k,[he,en]])],by=Math.abs(w.night||0)%a.length;return [...a.slice(by),...a.slice(0,by)].map(([k,line])=>({k,q:window.DOOR_QUESTIONS?.[k]||['מי שם?','Who is there?'],line}))}
const tonights=(s=S)=>asks({...D.guest(s.night),night:s.night}),unasked=(s=S)=>tonights(s).filter(x=>x.k!==s.ask?.k&&x.k!==s.free?.k);
// Every way of finding out tells a different kind of thing. Only the last, after a second wrong name, all but says who it is.
function clues(s=S){const w=D.guest(s.night),L={knock:['נשמע מבחוץ:','From outside:'],listen:['כשהקשבתם:','When you listened:'],light:['בחלון:','At the window:'],ask:s.ask?.q,free:['מבחוץ, בלי ששאלתם:','From outside, unasked:'],last:['ועוד דבר אחד:','And one more thing:']};
 const line={knock:w.c[0],listen:w.c[1],light:see(w),ask:s.ask?.line,free:s.free?.line,last:w.c[3]};return ['knock',...s.heard].map(k=>({k,label:L[k],line:line[k]}))}
// After a wrong name the guest says something more: what you would have heard by listening, or the answer to a question you did not ask.
function volunteer(s=S){if(!used('listen',s)){s.spent.push('listen');s.free={line:D.guest(s.night).c[1]}}else s.free=unasked(s).pop();s.heard.push('free')}
const missLine=(k,n)=>M()[k]?.no2&&n%2===0?M()[k].no2:M()[k]?.no;
const clampNight=n=>{const last=Math.max(1,D.nightOf());return Number.isInteger(n)&&(n>=1&&n<=last||D.EARLY.includes(n))?n:last};
const isTonight=()=>S.night===Math.max(1,D.nightOf());
function begin(n){const v=D.saved(),was=v.done[n],over=!!was&&!(was===9&&n!==Math.max(1,D.nightOf()));S={night:n,acts:[],spent:[],heard:[],ask:null,free:null,asking:false,wrong:[],out:[],over,won:over&&was!==9,knocks:over?(was===9?MAX:was):1,level:level(v),book:v.book,streak:v.streak,miss:null,stage:over?'table':'door',fresh:false}}
// Everybody you let in has a chair at the table, on old nights too. Only tonight counts for the run of nights.
function remember(){const v=D.saved(),who=D.visitor(S.night),today=isTonight()&&!v.done[S.night];S.known=v.book.includes(who);if(S.won&&!S.known)v.book.push(who);S.book=v.book;v.done[S.night]=S.won?S.knocks:9;
 if(today){v.streak=S.won?(v.last===S.night-1?v.streak+1:1):0;if(S.won)v.last=S.night;v.best=Math.max(v.best,v.streak)}S.streak=v.streak;D.save(v)}
const grid=s=>s.won?'✊'.repeat(s.knocks)+'🚪':'✊'.repeat(MAX)+'🌙';
const total=()=>Object.values(P()).filter(p=>(p.from||1)<=Math.max(1,D.nightOf())).length;
function shareText(s=S){const n=s.book?.length||0;return `${t('מי בדלת?','Who’s at the door?')}${s.night>0?' #'+s.night:''}\n${grid(s)}${n>1?'\n'+t(`ליד השולחן שלי כבר יושבים ${n}`,`${n} guests at my table so far`):''}`}
const count=n=>t(['דפיקה אחת','שתי דפיקות','שלוש דפיקות','ארבע דפיקות'][n-1],['one knock','two knocks','three knocks','four knocks'][n-1]);
const WARM=[['דפיקה אחת, וכבר פתחתם. המרק עוד רותח.','One knock, and you opened. The soup is still boiling.'],['שתי דפיקות. המעיל רק קצת רטוב.','Two knocks. The coat is only a little wet.'],['שלוש דפיקות. המעיל מטפטף ליד האש.','Three knocks. The coat is dripping by the fire.'],['ארבע דפיקות. המרק כבר קר, ובכל זאת נגמר.','Four knocks. The soup had gone cold, and was finished all the same.']];
const LOST=['לא ניחשתם, אבל הדלת אף פעם לא נעולה. בסוף נכנסו לבד, אכלו והלכו בלי לחתום בספר.','You didn’t guess, but this door is never locked. In the end they let themselves in, ate, and left without signing the book.'];
const dateText=n=>D.dateOf(n).toLocaleDateString(lang==='he'?'he-IL':'en-GB',{day:'numeric',month:'long',timeZone:'UTC'});
const nightName=n=>n>0?`${t('לילה','Night')} ${n}`:dateText(n);

/* ---------- the table ---------- */
// The newest guest in the middle; beside them whoever they know from the novel, then the latest to come.
function friendOf(who,book){const m=MEET().filter(x=>(x[0]===who&&book.includes(x[1]))||(x[1]===who&&book.includes(x[0])));if(!m.length)return null;const x=m[Math.abs(S?.night||0)%m.length];return {id:x[0]===who?x[1]:x[0],lines:[[x[0],x[2]],[x[1],x[3]]]}}
function seating(){const who=D.visitor(S.night),others=S.book.filter(k=>k!==who).reverse(),f=S.won?friendOf(who,others):null,near=others.filter(k=>k!==f?.id),line=f?[f.id,...near]:near,seats=Array(SEATS).fill(null),mid=(SEATS-1)/2;seats[mid]={id:who,visit:D.call(S.night).visit,now:true};
 for(let i=0;i<SEATS-1&&i<line.length;i++){const k=i%2?mid-(i+1)/2:mid+1+i/2;seats[k]={id:line[i],visit:1}}return {seats,friend:f}}
const name=id=>T(P()[id].n);
function table(){const {seats}=seating();return `<div class="dr-hall" ${S.over?'':'hidden'}><div class="dr-along" dir="ltr" tabindex="-1"><div class="dr-set"><img class="dr-back" src="/assets/door/hall.webp" width="1764" height="752" alt="" decoding="async">${seats.map((s,i)=>s?`<button type="button" class="dr-seat${s.now?' is-now':''}" style="--i:${i}" data-door-seat="${s.id}" dir="${lang==='he'?'rtl':'ltr'}" aria-label="${esc(t('לשמוע את ','Hear '))}${esc(name(s.id))}"><img src="${pic(s.id,s.visit,!s.now)}" alt="" decoding="async"></button>`:'').join('')}<img class="dr-front" src="/assets/door/table.webp" width="1764" height="752" alt="" decoding="async"><span class="dr-steam" aria-hidden="true">${'<i></i>'.repeat(S.won?Math.max(0,5-S.knocks):0)}</span></div></div><p class="dr-talk" aria-live="polite"></p></div>`}

/* ---------- what is on the screen ---------- */
const ICON={sound:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="on" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/><path class="off" d="m16 9 6 6m0-6-6 6"/></svg>'};
const ACT={listen:{n:['להקשיב','Listen'],img:'<img src="/assets/door/horn.webp" width="210" height="160" alt="" decoding="async">'},light:{n:['להאיר','Light'],img:'<img src="/assets/door/lamp.webp" width="180" height="240" alt="" decoding="async">'},ask:{n:['לשאול','Ask'],img:'<span class="dr-note">?</span>'}};
function act(k){const a=ACT[k],on=!S||helps().includes(k),gone=!!S&&used(k);return `<button type="button" class="dr-act dr-${k}${gone?' is-used':''}" data-door-act="${k}" ${on?'':'hidden'} ${gone?'aria-disabled="true"':''}>${a.img}<b>${T(a.n)}</b></button>`}
// The note opens where it hangs, into the questions themselves.
function notes(){return S?.asking?unasked().map(x=>`<button type="button" data-door-ask="${x.k}">${esc(T(x.q))}</button>`).join(''):''}
function says(){return `<ol class="dr-says door-says">${(S?clues():[]).map((c,i,a)=>`<li class="is-${c.k}${i===a.length-1?' is-new':''}"><small>${T(c.label)}</small> <span>${c.k==='light'?esc(T(c.line)):`${t('״','“')}${esc(T(c.line))}${t('״','”')}`}</span></li>`).join('')}</ol>`}
const RULE=['מי זה? נחשו, או בררו קודם. מי שפותח מהר מקבל מרק חם.','Who is it? Guess, or find out more first. The sooner you open, the hotter the soup.'];
function word(){if(!S)return t('מישהו דופק…','Somebody is knocking…');if(S.miss)return S.miss;if(ACTS.every(k=>used(k))||S.out.length)return t('זה כל מה שאפשר לברר. מי זה?','That’s all there is to find out. Who is it?');if(S.asking)return t('שאלה אחת. מה לשאול?','One question. Which one?');return S.acts.length?t('אז מי זה?','So who is it?'):T(RULE)}
function names(){if(!S)return '<div class="dr-names"></div>';return `<div class="dr-names door-names" role="group" aria-label="${t('מי דופק?','Who is knocking?')}">${suspects(S.night).map(k=>{const no=S.wrong.includes(k)||S.out.includes(k);return `<button type="button" data-door-guess="${k}" class="${S.wrong.includes(k)?'is-wrong':S.out.includes(k)?'is-out':''}" ${no?'disabled':''}><b>${esc(name(k))}</b><small>${esc(T(P()[k].r))}</small></button>`}).join('')}</div>`}
function scene(){const w=S?D.guest(S.night):null;return `<div class="dr-room" aria-hidden="true"><div class="dr-street"><img src="/assets/sets/night-t.webp" alt="" width="880" height="496"><i class="dr-rain"></i><i class="dr-rain is-near"></i></div><img class="dr-guest ${w&&SMALL(w)?'is-small':''}" ${w?`src="${pic(w.id,w.visit)}"`:'hidden'} alt=""><span class="dr-pane"><i></i></span><div class="dr-leaf"><img src="/assets/door/door.webp" alt="" width="546" height="1010" fetchpriority="high"></div><img class="dr-wall" src="/assets/door/room.webp" alt="" width="1760" height="992" fetchpriority="high"></div><div class="dr-dark" aria-hidden="true"></div><span class="dr-gap" aria-hidden="true"><i></i><i></i></span>`}
const candle=()=>`<span class="dr-candle" style="--k:${S?S.knocks:1}" aria-hidden="true"><i></i><b></b></span>`;
const HOW=['מקשיבים, מאירים או שואלים, ואז בוחרים שם. כל בירור עולה בדפיקה אחת, וכל ניחוש לא נכון בשתיים.','Listen, light the window or ask, then pick a name. Each way of finding out costs one knock, and each wrong name two.'];
// How many knocks so far, for whoever does not see the candle burn down.
const sofar=()=>S?t(`עד עכשיו: ${count(S.knocks)}.`,`So far: ${count(S.knocks)}.`):'';
function page(o){lang=o.lang;if(!S&&!window.__PRERENDER_STATIC)begin(clampNight(NaN));
 return `<div class="dr-page door-page"><section class="dr-stage" data-at="${S?S.stage:'door'}" style="--k:${S?S.knocks:1}" aria-label="${t('מי בדלת?','Who’s at the door?')}">${scene()}
<div class="dr-top"><h1>${t('מי בדלת?','Who’s at the door?')}</h1><p class="dr-night door-night">${S?esc(nightName(S.night)):''}</p><button type="button" class="dr-sound" data-door-sound aria-pressed="false" aria-label="${t('קול','Sound')}">${ICON.sound}</button></div>
<div class="dr-play" ${S?.over?'hidden':''}><p class="dr-sofar">${sofar()}</p><div class="dr-acts" role="group" aria-label="${t('לברר מי זה','Find out who it is')}">${candle()}${ACTS.map(act).join('')}<div class="dr-asks" role="group" aria-label="${t('מה לשאול?','What to ask?')}" hidden></div></div><div class="dr-heard" aria-live="polite">${says()}</div><div class="dr-sill"><p class="dr-word door-miss" role="status">${esc(word())}</p>${names()}</div></div>
<p class="dr-enter" aria-hidden="true"></p>
<div class="dr-evening">${S?.over?table():''}</div></section>${window.ViewBar?.html({lang,how:HOW})||''}
<div class="dr-after">${S?.over?after():''}</div>${rules()}</div>`}
function rules(){return `<section class="wrap dr-rules door-rules"><nav class="breadcrumb" aria-label="${t('נתיב ניווט','Breadcrumb')}"><ol><li><a href="/${lang}/home/">${t('בית','Home')}</a></li><li><span aria-current="page">${t('מי בדלת?','Who’s at the door?')}</span></li></ol></nav><h2>${t('איך משחקים','How it works')}</h2><p>${t('הבישוף לא נועל. כל לילה דופק מישהו אחר מ״עלובי החיים״, והוא אותו אחד אצל כולם.','The bishop never locks up. Every night somebody else from Les Misérables knocks, and it’s the same visitor for everyone.')}</p><ul><li>${t('אפשר להקשיב ליד הדלת, להרים את העששית לחלון ולבחור שאלה אחת. בכל פעם מגלים משהו אחר.','Listen at the door, lift the lantern to the window, pick one question. Each tells you something different.')}</li><li>${t('מנחשים מתי שרוצים. יש שלושה ניסיונות.','Guess whenever you like. You have three tries.')}</li><li>${t('מי שנכנס מתיישב ליד השולחן ונשאר. אורחים שמכירים מהספר מדברים ביניהם.','Whoever comes in sits down at the table and stays. Guests who know each other from the novel talk.')}</li><li>${t('אין ספוילרים. אחרי שהדלת נפתחת יש קישור לפרק שממנו באו הרמזים.','No spoilers. Once the door opens there’s a link to the chapter the clues came from.')}</li></ul><noscript><p>${t('כדי לשחק צריך JavaScript.','You need JavaScript to play.')}</p></noscript><div class="dr-memory">${memory()}</div></section>`}
// Clearing starts with this game alone. Everything else the site remembers is one more button away.
function memory(ask){return ask?`<p class="memory-line" role="group" aria-label="${t('למחוק את המשחק הזה','Clear this game')}">${t('לשכוח את הלילות ואת ספר האורחים? שאר האתר נשאר כמו שהוא.','Forget the nights and the guest book? The rest of the site stays as it is.')} <button type="button" class="text-button" data-door-memory="clear">${t('כן, למחוק את המשחק הזה','Yes, clear this game')}</button> <button type="button" class="text-button" data-door-memory="keep">${t('לא, להשאיר','No, keep it')}</button> <button type="button" class="text-button" data-action="privacy-erase-open">${t('למחוק את כל מה שהאתר זוכר','Clear everything the site remembers')}</button></p>`:(window.SiteMemory?.line(t('הרצף וספר האורחים','Your streak and guest book'))||'').replace('data-action="privacy-erase-open"','data-door-memory="ask"')}
function forget(k){const box=$('.dr-memory');if(k==='clear'){D.clear();talk={};go(NaN);const w=$('.dr-word');if(w&&!S.over)w.textContent=t('נמחק. השולחן ריק, ומישהו דופק.','Cleared. The table is empty, and somebody is knocking.')}box.innerHTML=memory(k==='ask');if(k!=='clear')(box.querySelector('[data-door-memory="keep"]')||box.querySelector('button'))?.focus({preventScroll:true})}
const CAST=['bishop','valjean','javert','fantine','thenardiers','cosette','marius','eponine','enjolras','gavroche'];
function chapter(ref,text){const [p,b,c]=ref.split('.'),at=t(`חלק ${['א׳','ב׳','ג׳','ד׳','ה׳'][p-1]}, ספר ${b}, פרק ${c}`,`Part ${p}, Book ${b}, Chapter ${c}`);return `<a class="text-link" href="/${lang}/novel-journey/?focus=chapter%3Ap${p}-b${b}-c${c}">${text?text(at):at}</a>`}
function links(w,fact){return [].concat(w.ref).filter(x=>x!==fact).map((r,i)=>chapter(r,at=>i?at:t(`הרמזים באו מ${at}`,`The clues came from ${at}`))).join('')}
function onward(){const v=D.saved(),n=D.next(v),today=isTonight(),young=Object.keys(v.done).length<4;const tease=`<p class="dr-next door-next">${t('מחר בלילה ידפוק מישהו אחר. מבעד לדלת כבר שומעים:','Tomorrow night, somebody else knocks. You can already hear them through the door:')} <q class="door-tomorrow">${esc(T(D.guest(Math.max(1,D.nightOf())+1).c[0]))}</q></p>`;
 const open=n!==null&&n!==S.night?`<button type="button" class="btn dr-more" data-door-night="${n}">${young?t('עוד מישהו עומד בגשם. לפתוח גם לו?','Somebody else is out in the rain. Open up?'):t('לפתוח לילה שפספסתם','Open a night you missed')} <small>${esc(n>0?`${nightName(n)}, ${dateText(n)}`:dateText(n))}</small></button>`:'';
 const back=!v.done[Math.max(1,D.nightOf())]?`<button type="button" class="btn dr-more" data-door-night="today">${t('לדלת של הלילה','Tonight’s door')}</button>`:today?'':`<button type="button" class="text-button" data-door-night="today">${t('לחזור לאורח של הלילה','Back to tonight’s guest')}</button>`;
 return {open:open||back,tease:tease,back:open?back:''}}
function after(){const w=D.guest(S.night),facts=window.BookFacts?.(w.id)||[],turn=w.visit-1,fact=facts[turn%Math.max(1,facts.length)]?.at,o=onward(),today=isTonight();
 return `<div class="wrap door-result dr-result"><div class="dr-who"><p class="door-score">${S.won?esc(T(WARM[S.knocks-1])):esc(T(LOST))}</p><h2 id="door-title" tabindex="-1">${esc(T(w.n))}</h2><p>${esc(T(w.w))}</p></div>
<div class="dr-on">${o.open}${today&&S.streak>1?`<p class="dr-streak">${t(`${S.streak} לילות ברצף.`,`${S.streak} nights in a row.`)}</p>`:''}</div>
<div class="dr-true">${window.BookFact?.(lang,w.id,turn)||''}<p class="door-links">${links(w,fact)}${CAST.includes(w.id)?`<a class="text-link" href="/${lang}/character-${w.id}/">${t('להכיר את ','Meet ')}${esc(T(w.n))}</a>`:''}</p></div>
<div class="dr-soon">${o.tease}<div class="door-share"><p class="door-grid" aria-label="${S.won?count(S.knocks):t('לא ניחשתם','Not guessed')}">${grid(S)}</p>${window.ShareBar?.html({kind:'daily_door',lang,path:`/${lang}/door/`,text:shareText(),tone:'dark'})||''}</div></div>
${guests()}${o.back?`<p class="dr-back-tonight">${o.back}</p>`:''}</div>`}
function guests(){const b=S.book||[],left=D.missed().filter(n=>n!==S.night);if(!b.length&&!left.length)return '';const n=total()-b.length;
 return `<details class="door-book dr-book"><summary>${t('ספר האורחים שלכם','Your guest book')} <b>${b.length} ${t('מתוך','of')} ${total()}</b></summary>${b.length?`<ul>${b.map(k=>`<li><span class="dr-plate">${plate(k)}</span>${esc(name(k))}</li>`).join('')}${n>0?`<li class="is-empty"><span class="dr-plate" aria-hidden="true">?</span>${t(n===1?'עוד כיסא אחד ריק':`עוד ${n} כיסאות ריקים`,n===1?'One more empty chair':`${n} more empty chairs`)}</li>`:''}</ul>`:''}${left.length?`<p class="door-missed"><span>${t('לילות שעוד לא פתחתם:','Nights you haven’t opened yet:')}</span> ${left.slice(0,14).map(n=>`<button type="button" class="text-button" data-door-night="${n}" aria-label="${t('לילה','Night')} ${n}, ${esc(dateText(n))}">${n}</button>`).join(' ')}</p>`:''}</details>`}

/* ---------- bringing it to life ---------- */
const stage=()=>$('.dr-stage');
function bump(cls,ms=700){const s=stage();if(!s)return;s.classList.remove(cls);void s.offsetWidth;s.classList.add(cls);setTimeout(()=>s.classList.remove(cls),ms)}
function knock(twice){bump('is-knocking',520);snd?.knock();if(twice)later(()=>{bump('is-knocking',520);snd?.knock()},620)}
function paint(){if(!root)return;const s=stage(),f=document.activeElement?.dataset;S.knocks=S.over?S.knocks:knocks(S);s.style.setProperty('--k',S.knocks);s.dataset.heard=S.heard.join(' ');$('.dr-sofar').textContent=sofar();$('.dr-heard').innerHTML=says();$('.dr-heard').scrollTop=9999;steady();$('.dr-word').textContent=word();$('.dr-word').classList.toggle('is-miss',!!S.miss);$('.dr-names').outerHTML=names();
 for(const k of ACTS){const b=$('.dr-'+k);b.hidden=!helps().includes(k);const u=used(k);b.classList.toggle('is-used',u);u?b.setAttribute('aria-disabled','true'):b.removeAttribute('aria-disabled')}
 $('.dr-asks').innerHTML=notes();$('.dr-asks').hidden=!S.asking;$('.dr-ask').classList.toggle('is-open',S.asking);
 s.classList.toggle('is-lit',S.acts.includes('light'));fit();if(f?.doorGuess)$('.dr-names button:not(:disabled)')?.focus({preventScroll:true})}
// The room, the dark and the rain are wider than the stage that cuts them off. A browser that brings a button into view (Tab, a screen reader,
// a switch) may scroll that hidden part, and nothing would scroll it back. So it is always put back.
function steady(){for(const e of [stage(),$('.dr-play'),$('.dr-evening'),$('.dr-hall')])if(e&&(e.scrollLeft||e.scrollTop))e.scrollLeft=e.scrollTop=0}
// Long names on a narrow screen make the table edge taller; the door moves up with it.
function fit(){const s=stage(),e=$('.dr-sill');if(!s||!e||!S||S.over)return;s.style.removeProperty('--sill');s.style.setProperty('--sill',e.offsetHeight+'px');lamp()}
// Once lifted, the lantern stays by the window.
function lamp(){const l=$('.dr-light'),p=$('.dr-pane');if(!l||!p||!S||S.over)return;if(!S.acts.includes('light')){l.style.translate='';return}const q=p.getBoundingClientRect(),a=l.parentElement.getBoundingClientRect();l.style.translate=`${Math.round(q.right-a.left-l.offsetLeft-l.offsetWidth*.2)}px ${Math.round(q.top-a.top-l.offsetTop-l.offsetHeight*.1)}px`}
function doAct(k,ask){if(S.over||used(k)||!helps().includes(k)){if(used(k))bump('is-shy');return}
 if(k==='ask'&&!ask){const left=unasked();if(left.length>1){S.asking=!S.asking;S.miss=null;paint();if(S.asking)$('.dr-asks button')?.focus({preventScroll:true});return}ask=left[0]}
 if(k==='ask')S.ask=ask;S.asking=false;S.acts.push(k);S.heard.push(k);S.miss=null;
 if(k==='listen'){bump('is-listening',1500);snd?.hear(D.visitor(S.night))}else if(k==='light'){snd?.clink()}else{bump('is-asking',900);snd?.murmur()}paint();if(k==='ask')$('.dr-ask')?.focus({preventScroll:true})}
function guess(k){if(S.over)return;if(k===D.visitor(S.night)){S.over=S.won=true;S.knocks=knocks(S);remember();open();return}
 S.asking=false;S.wrong.push(k);const no=missLine(k,S.night);S.miss=no?T(no):t(`לא, זה לא ${name(k)}.`,`No, not ${name(k)}.`);
 if(S.wrong.length>=TRIES){S.over=true;S.knocks=MAX;remember();open();return}
 if(S.wrong.length===1)volunteer();else{S.heard.push('last');const left=suspects(S.night).filter(x=>x!==D.visitor(S.night)&&!S.wrong.includes(x));S.out=left.slice(1);S.miss+=' '+t('נשארו שניים.','That leaves two.')}
 knock(true);paint()}
// The door swings, the guest comes in out of the rain, and then the table.
function open(){hush();if(window.Image)for(const f of ['hall','table'])new Image().src=`/assets/door/${f}.webp`;const s=stage();$('.dr-play').hidden=true;s.dataset.at='open';s.classList.add('is-open');snd?.creak();const w=D.guest(S.night);$('.dr-enter').innerHTML=S.won?`<b>${esc(T(w.n))}</b><span>${esc(T(WARM[S.knocks-1]).split('. ')[0])}</span>`:`<b>${esc(T(w.n))}</b><span>${t('נכנסו לבד','They let themselves in')}</span>`;later(()=>{S.stage='table';S.fresh=true;sit(true)},2300)}
function sit(focus){const s=stage();if(!s)return;s.dataset.at='table';$('.dr-night').textContent=nightName(S.night);$('.dr-evening').innerHTML=table();$('.dr-after').innerHTML=after();centre();chat();if(focus)$('#door-title')?.focus({preventScroll:true})}
// Up to four guests are all in view: the table steps back a little on a narrow screen. A longer table is centred on the newest.
function centre(){const a=$('.dr-along'),set=$('.dr-set');if(!a||!set)return;set.style.removeProperty('--zoom');const at=[...root.querySelectorAll('.dr-seat')].map(b=>+b.style.getPropertyValue('--i')),lo=Math.min(...at),hi=Math.max(...at),few=at.length<5,need=(hi-lo+1.05)*.1111;
 if(few&&set.offsetWidth*need>a.clientWidth){const z=parseFloat(getComputedStyle(set).getPropertyValue('--zoom'))||1;set.style.setProperty('--zoom',Math.max(.72,z*a.clientWidth/(set.offsetWidth*need)).toFixed(3))}
 const mid=few?.5+((lo+hi)/2-(SEATS-1)/2)*.1111:.5;a.scrollLeft=set.offsetWidth*mid-a.clientWidth/2;steady()}
// The newcomer says a word, and whoever knows them answers.
function speak(id,line,quote=true){const p=$('.dr-talk');if(!p)return;root.querySelectorAll('.dr-seat').forEach(b=>b.classList.toggle('is-talking',b.dataset.doorSeat===id));p.innerHTML=`<b>${esc(name(id))}</b><q>${esc(T(line))}</q>`;p.classList.remove('is-new');void p.offsetWidth;p.classList.add('is-new');snd?.murmur()}
function chat(){const {friend:f}=seating(),{id:who,visit}=D.call(S.night),say=(visit>1&&R()[who]?.say2)||R()[who]?.say;if(!say)return;const first=()=>speak(who,say);
 const rest=ms=>{if(!still())later(()=>{const p=$('.dr-talk');if(p)p.innerHTML=`<i>${root.querySelectorAll('.dr-seat').length>1?t('אפשר לגעת באורחים ולשמוע אותם שוב.','Touch a guest to hear them again.'):t('השולחן ארוך. יש מקום לעוד הרבה.','It’s a long table. There’s room for many more.')}</i>`},ms)};
 if(!S.won||!f){first();rest(6500);return}
 const [a,b]=f.lines;if(!S.fresh||still()){const p=$('.dr-talk');p.innerHTML=[a,b].map(x=>`<span><b>${esc(name(x[0]))}</b><q>${esc(T(x[1]))}</q></span>`).join('');p.classList.add('is-two');return}
 first();later(()=>speak(...a),3600);later(()=>speak(...b),6800);rest(11500)}
let talk={};
function seat(id){hush();const p=P()[id],c=[R()[id].say,...p.c.slice(1)];talk[id]=((talk[id]??0)+1)%c.length;$('.dr-talk').classList.remove('is-two');speak(id,c[talk[id]]);const b=$(`[data-door-seat="${id}"]`),a=$('.dr-along');if(b&&a)a.scrollTo?.({left:b.offsetLeft+b.offsetWidth/2-a.clientWidth/2,behavior:still()?'auto':'smooth'})}
function go(n){hush();steady();S=null;begin(clampNight(n));const s=stage();s.classList.remove('is-open','is-lit');s.dataset.at=S.stage;$('.dr-night').textContent=nightName(S.night);const w=D.guest(S.night),g=$('.dr-guest');g.hidden=false;g.src=pic(w.id,w.visit);g.classList.toggle('is-small',SMALL(w));g.classList.toggle('is-flag',w.id==='enjolras');$('.dr-after').innerHTML='';$('.dr-evening').innerHTML='';
 if(S.over){$('.dr-play').hidden=true;sit(true)}else{$('.dr-play').hidden=false;paint();arrive();$('.dr-listen')?.focus({preventScroll:true})}s.scrollIntoView?.({block:'start',behavior:'instant'})}
function arrive(){later(()=>knock(true),700);const again=()=>later(()=>{if(S&&!S.over&&seen!==false&&!document.hidden)knock(false);again()},11000);if(!still())again()}
function click(e){if(e.target.closest('[data-door-sound]')){const b=e.target.closest('[data-door-sound]');snd=snd||sounds();b.setAttribute('aria-pressed',String(snd.toggle()));return}
 const b=e.target.closest('button');if(!b){if(S.asking){S.asking=false;paint();return}if(!S.over&&e.target.closest('.dr-stage')&&e.target.closest('.dr-heard,.dr-dark,.dr-room')){bump('is-shy');knock(false)}return}
 const d=b.dataset;if(d.doorGuess)guess(d.doorGuess);else if(d.doorAsk)doAct('ask',unasked().find(x=>x.k===d.doorAsk));else if(d.doorMemory)forget(d.doorMemory);else if(d.doorAct){if(!(d.doorAct==='light'&&drag?.moved))doAct(d.doorAct)}else if(d.doorSeat)seat(d.doorSeat);else if('doorNight' in d)go(d.doorNight==='today'?NaN:+d.doorNight)}
// The light follows the hand, and the lantern itself can be carried up to the window.
let drag=null,pend=0;
function glow(x,y){const s=stage();if(!s||pend)return;pend=requestAnimationFrame(()=>{pend=0;const r=s.getBoundingClientRect(),dk=$('.dr-dark');if(dk)dk.style.translate=`${Math.round(x-r.left-r.width/2)}px ${Math.round(y-r.top-r.height*.3)}px`})}
function down(e){const l=e.target.closest('.dr-light');if(!l||S.over||S.acts.includes('light'))return;drag={x:e.clientX,y:e.clientY,l,moved:false};l.setPointerCapture?.(e.pointerId)}
function move(e){if(S?.over)return;if(!still())glow(e.clientX,e.clientY);if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<8)return;drag.moved=true;drag.l.classList.add('is-carried');drag.l.style.translate=`${dx}px ${dy}px`;const p=$('.dr-pane').getBoundingClientRect(),m=26;if(e.clientX>p.left-m&&e.clientX<p.right+m&&e.clientY>p.top-m&&e.clientY<p.bottom+m+30){const l=drag.l;drag=null;l.classList.remove('is-carried');doAct('light')}}
function up(){if(!drag)return;const d=drag;d.l.classList.remove('is-carried');d.l.style.translate='';if(!d.moved)drag=null;else setTimeout(()=>{if(drag===d)drag=null},60)}
const keys=e=>{if(e.key==='Escape'&&S?.asking){e.stopPropagation();S.asking=false;paint();$('.dr-ask')?.focus({preventScroll:true})}};
const hide=()=>{if(document.hidden)snd?.quiet()};
// From the scene to the plain page and back: the same night, the same clues, the same table.
function turn(){if(!S)return;hush();if(S.over){if(stage().dataset.at==='table'){centre();chat()}else{S.stage='table';sit(false)}}else{paint();if(!plain())arrive()}}
let watch=null,sizes=null,unbar=null;
function mount(el,o={}){cleanup();if(window.__PRERENDER_STATIC||!el.querySelector)return;root=el.querySelector('.dr-page');if(!root)return;D.use(o);begin(clampNight(NaN));const s=stage();s.dataset.at=S.stage;s.classList.add('is-live');const w=D.guest(S.night),g=$('.dr-guest');g.hidden=false;g.src=pic(w.id,w.visit);g.classList.toggle('is-small',SMALL(w));g.classList.toggle('is-flag',w.id==='enjolras');$('.dr-night').textContent=nightName(S.night);
 if(S.over){$('.dr-play').hidden=true;sit(false)}else{$('.dr-play').hidden=false;$('.dr-after').innerHTML='';$('.dr-evening').innerHTML='';paint();arrive()}
 root.addEventListener('click',click);s.addEventListener('dragstart',e=>e.preventDefault());s.addEventListener('scroll',steady);s.addEventListener('keydown',keys);s.addEventListener('pointerdown',down);s.addEventListener('pointermove',move);s.addEventListener('pointerup',up);s.addEventListener('pointercancel',up);document.addEventListener('visibilitychange',hide);
 if(window.IntersectionObserver){watch=new IntersectionObserver(l=>{seen=l[0].isIntersecting;s.classList.toggle('is-away',!seen)});watch.observe(s)}if(window.ResizeObserver){sizes=new ResizeObserver(()=>{if(S?.over)centre();else fit()});sizes.observe(s)}unbar=window.ViewBar?.same?.(root,stage,turn)}
function cleanup(){hush();unbar?.();unbar=null;watch?.disconnect();sizes?.disconnect();watch=sizes=null;document.removeEventListener?.('visibilitychange',hide);root?.removeEventListener?.('click',click);snd?.quiet();snd=null;drag=null;root=null;S=null}

/* ---------- sound, all of it made here, off until asked for ---------- */
function sounds(){let c=null,out,on=false;
 const make=()=>{c=new (window.AudioContext||window.webkitAudioContext)();out=c.createGain();out.gain.value=.0001;out.connect(c.destination);const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const r=c.createBufferSource();r.buffer=b;r.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=2600;f.Q.value=.35;const g=c.createGain();g.gain.value=.035;r.connect(f).connect(g).connect(out);r.start();c.noise=b};
 const tone=(f0,f1,at,len,vol,type='sine')=>{const o=c.createOscillator(),g=c.createGain(),n=c.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+len*.8);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.008);g.gain.exponentialRampToValueAtTime(.0001,n+len);o.connect(g).connect(out);o.start(n);o.stop(n+len+.02)};
 const puff=(f,at,len,vol)=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),n=c.currentTime+at;s.buffer=c.noise;b.type='lowpass';b.frequency.value=f;g.gain.setValueAtTime(vol,n);g.gain.exponentialRampToValueAtTime(.0001,n+len);s.connect(b).connect(g).connect(out);s.start(n,Math.random());s.stop(n+len)};
 const run=f=>(...a)=>{if(on&&c)try{f(...a)}catch{}};
 const bell=()=>[0,.3,.6].forEach(a=>{tone(1900,1880,a,.5,.09);tone(2850,2830,a,.3,.04)}),step=()=>[0,.5,1].forEach(a=>{puff(320,a,.16,.5);tone(90,60,a,.1,.2)});
 const SOUND={fauchelevent:bell,innocente:()=>{bell()},javert:()=>[0,.7].forEach(a=>{tone(240,180,a,.06,.25,'triangle');puff(900,a,.05,.3)}),gillenormand:()=>[0,.25,.5].forEach(a=>tone(260,190,a,.06,.25,'triangle')),gervais:()=>[392,440,523,440].forEach((f,i)=>tone(f,f,i*.16,.2,.07,'sawtooth'))};
 return {toggle(){try{if(!c)make();on=!on;c.resume?.();out.gain.cancelScheduledValues(c.currentTime);out.gain.setTargetAtTime(on?.9:.0001,c.currentTime,.12)}catch{on=false}return on},quiet(){if(on){on=false;out.gain.setTargetAtTime(.0001,c.currentTime,.05);root?.querySelector('[data-door-sound]')?.setAttribute('aria-pressed','false')}},
  knock:run(()=>[0,.17].forEach((d,i)=>{tone(170-i*12,62,d,.13,.55);puff(500,d,.05,.3)})),creak:run(()=>{for(let i=0;i<7;i++)tone(190+i*22+Math.random()*30,170+i*25,i*.13,.13,.03,'sawtooth')}),clink:run(()=>{tone(2100,2000,0,.2,.05);tone(3100,3000,.04,.15,.03)}),murmur:run(()=>[0,.13,.24,.4].forEach(a=>tone(150+Math.random()*60,130,a,.1,.05,'triangle'))),hear:run(id=>(SOUND[id]||step)())}}
Object.assign(D,{page,mount,cleanup,asks:n=>tonights({night:n}),clues,volunteer,suspects,missLine,grid,level,helps,knocks,friendOf:(a,b)=>friendOf(a,b),see:n=>see(D.guest(n)),pic,shareText});
})();
