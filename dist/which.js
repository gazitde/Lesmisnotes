/* Which character are you? One street at night. Ten puppets stand in the half-dark; every answer draws some of them a step
   into the light and lets others fall back, until two or three stand close and one walks up to you.
   The moments themselves are in which-data.js, the pairs in which-pairs.js, the look in which.css.
   A friend's result travels in the link itself: /which-character/valjean/ opens with Valjean waiting, and the answer is a pair, /which-character/valjean-gavroche/. Your own result stays in this browser, so a friend's link can show the pair at once; so does the list of questions you have met, and the next round brings others. Nothing is sent. */
(()=>{'use strict';
let lang='en',root=null,answers=[],opts={},friend='',before='',beat=0,timer=0,lanes=[],seer=null;
const t=(he,en)=>lang==='he'?he:en,tt=p=>p?p[lang==='he'?0:1]:'',esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CAST=['bishop','valjean','javert','fantine','thenardiers','cosette','marius','eponine','enjolras','gavroche'];
const {sets:SETS,last:LAST}=window.WHICH_DATA,EIGHT=SETS[0].length;
const WHO={
 valjean:{n:['ז׳אן ולז׳אן','Jean Valjean'],x:['אתם לא מוותרים על אנשים, וגם לא על עצמכם. אתם סוחבים דברים כבדים בלי לספר, ומנסים להיות קצת יותר טובים מאתמול.','You don’t give up on people, or on yourself. You carry heavy things without mentioning it, and try to be a little better than yesterday.'],w:'bishop',v:'javert'},
 javert:{n:['ז׳אבר','Javert'],x:['אצלכם מילה היא מילה ושעה היא שעה. אפשר לסמוך עליכם בעיניים עצומות. רק תזכרו שמותר גם לטעות.','Your word is your word, and nine o’clock is nine o’clock. People can rely on you completely. Just remember that mistakes are allowed too.'],w:'bishop',v:'thenardiers'},
 bishop:{n:['הבישוף מיריאל','Bishop Myriel'],x:['הדלת אצלכם פתוחה, ותמיד אפשר להוסיף צלחת. אתם רואים באנשים משהו שהם עוד לא רואים בעצמם.','Your door is open and there’s always room for one more plate. You see something in people that they don’t see yet.'],w:'valjean',v:'thenardiers'},
 fantine:{n:['פנטין','Fantine'],x:['אתם נותנים הכול למי שאתם אוהבים, לפעמים יותר ממה שיש. גם בימים עייפים, החלום שלכם עדיין שם.','You give everything to the people you love, sometimes more than you have. Even on tired days, your dream is still there.'],w:'cosette',v:'thenardiers'},
 cosette:{n:['קוזט','Cosette'],x:['אתם סקרנים ועדינים, ושואלים את מה שאחרים מתחמקים ממנו. גם אחרי ימים קשים אתם מוצאים מה לגדל.','You’re curious and gentle, and you ask what others avoid. Even after hard days, you find something to grow.'],w:'marius',v:'thenardiers'},
 marius:{n:['מריוס','Marius'],x:['אתם מתאהבים מהר, ברעיון או באדם, ואז שוכחים לאכול. כשאתם בפנים, אתם בפנים עם כל הלב.','You fall fast, for an idea or a person, and then forget to eat. When you’re in, you’re all in.'],w:'enjolras',v:'javert'},
 eponine:{n:['אפונין','Éponine'],x:['אתם שמים לב לפני כולם, ונאמנים גם כשאף אחד לא רואה. העיר בלילה היא המקום שלכם.','You notice things before anyone else, and you’re loyal even when nobody sees it. The city at night belongs to you.'],w:'gavroche',v:'thenardiers'},
 thenardiers:{n:['בני הזוג תנרדייה','The Thénardiers'],x:['אתם תמיד נופלים על הרגליים, ובדרך כלל עם משהו ביד. לידכם אף פעם לא משעמם. כדאי רק לבדוק את החשבון.','You always land on your feet, usually with something in your hand. It’s never dull around you. People should just check the bill.'],w:'thenardiers',v:'javert'},
 enjolras:{n:['אנז׳ולרא','Enjolras'],x:['כשאתם מדברים, אנשים קמים מהכיסא. אתם רואים איך העולם צריך להיראות, ולא מבינים למה מחכים.','When you speak, people get out of their chairs. You can see how the world ought to be, and can’t understand what everyone is waiting for.'],w:'gavroche',v:'javert'},
 gavroche:{n:['גברוש','Gavroche'],x:['אתם מכירים כל קיצור דרך וכל שומר בשמו. הראשונים לצחוק, והראשונים לעזור.','You know every shortcut and every guard by name. First to laugh, first to help.'],w:'eponine',v:'javert'}
};

const PAIRS=()=>window.WHICH_PAIRS||{};
const key=(a,b)=>CAST.indexOf(a)<=CAST.indexOf(b)?a+'-'+b:b+'-'+a;
const two=id=>{const [a,b]=String(id||'').split('-');return WHO[a]&&WHO[b]&&key(a,b)===id?[a,b]:null};
const name=id=>t(...WHO[id].n),url=(id,l=lang)=>`/${l}/which-character/${id?id+'/':''}`;
// The round in play: eight places, each with one of its three moments. The first round is always the first set, in its own order.
const FIRST=SETS[0].map((_,s)=>({s,v:0}));let round=FIRST,places=[];
const ask=x=>SETS[x.v][x.s],FROM={5:0,6:1};
const memo=()=>{try{const m=JSON.parse(opts.loadSeen?.()||'null');return {n:Number.isSafeInteger(m?.n)&&m.n>0?m.n:0,q:m?.q&&typeof m.q==='object'?m.q:{}}}catch{return {n:0,q:{}}}};
const mixed=(list,rnd=Math.random)=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const k=Math.floor(rnd()*(i+1));[a[i],a[k]]=[a[k],a[i]]}return a};
// Moments this visitor has not met come first, then the ones met longest ago. What comes back later in the round (5 of 0, 6 of 1) follows its beginning, never at once; the last stays last.
function deal(m=memo(),rnd=Math.random){if(!Object.keys(m.q).length)return FIRST;
 const at=(s,v)=>+m.q[s+'.'+v]||0,pick=(...s)=>mixed([0,1,2],rnd).map(v=>({v,at:Math.max(...s.map(x=>at(x,v)))})).sort((a,b)=>a.at-b.at)[0].v,V={};
 V[0]=V[5]=pick(0,5);V[1]=V[6]=pick(1,6);for(const s of [2,3,4,7])V[s]=pick(s);
 let order;do{const [third,...rest]=mixed([2,3,4],rnd);order=[...mixed([0,1],rnd),third,...mixed([...rest,5,6],rnd),7]}while(order.some((s,i)=>i&&SETS[V[s]][s].kind===SETS[V[order[i-1]]][order[i-1]].kind));
 return order.map(s=>({s,v:V[s]}))}
function again(){stop();round=deal();places=round===FIRST?[]:round.map(x=>mixed(ask(x).a.map((_,i)=>i)));lanes=round===FIRST?[]:mixed(CAST)}
function met(done){const m=memo(),x=round[answers.length-1];if(x)m.q[x.s+'.'+x.v]=m.n+1;if(done)m.n++;opts.saveSeen?.(JSON.stringify(m))}
function scores(list=answers,qs=round){const s=Object.fromEntries(CAST.map(c=>[c,0]));list.forEach((a,i)=>{for(const [k,v] of Object.entries(ask(qs[i]).a[a][2]))s[k]+=v});return s}
// Equal totals go to whoever was chosen more recently.
function ranked(list=answers,qs=round){const s=scores(list,qs);list.forEach((a,i)=>{for(const c of Object.keys(ask(qs[i]).a[a][2]))s[c]+=.01*(i+1)});return CAST.slice().sort((a,b)=>s[b]-s[a]||CAST.indexOf(a)-CAST.indexOf(b))}
const winner=(list=answers,qs=round)=>ranked(list,qs)[0];
// Who came second: somebody who really stood close, or nobody.
function second(list=answers,qs=round){const c=ranked(list,qs)[1],s=scores(list,qs);return s[c]>=5?c:''}
// The two answers that settled it: first those that drew this character and not the runner-up, then the heavier, then the later. In the order they were given.
function decided(id,list=answers,qs=round){const r=ranked(list,qs),other=r[0]===id?r[1]:r[0];return list.map((a,i)=>({i,x:ask(qs[i]).a[a]})).filter(o=>o.x[2][id]).sort((a,b)=>(a.x[2][other]?1:0)-(b.x[2][other]?1:0)||b.x[2][id]-a.x[2][id]||b.i-a.i).slice(0,2).sort((a,b)=>a.i-b.i)}
function line(id,turn=0,list=answers,qs=round){const [a,b]=decided(id,list,qs).map(o=>tt(o.x[3].did)),end=LAST[id][turn%3][lang==='he'?0:1];return !a?end:b?t(`${a}, ו${b}. ${end}`,`You ${a}, and you ${b}. ${end}`):t(`${a}. ${end}`,`You ${a}. ${end}`)}

// Whoever speaks is the one in front: lit, nearest, and a step ahead of everybody else, whatever the count says. With the next question they all go back to their own places.
function speaking(at,who){const me=at[who],rest=Object.entries(at).filter(([c])=>c!==who).map(([,p])=>p),top=Math.max(...rest.map(p=>p.s));me.s=Math.max(.86,Math.min(1,top+.16));me.f=1;for(const p of rest){p.s=Math.min(p.s,me.s-.2);p.f=Math.min(p.f,.5)}me.x*=.72;return spread(at)}
/* The street. Where everybody stands: x across (in units of the street's width), s how close, f how lit. The same numbers serve the built page. */
const BACK=.27,NARROW=38,stagger=i=>i%2?.1:0;
const lane=()=>lanes.length?lanes:CAST;
function wide(){const r=root?.querySelector?.('.which-row');if(!r?.clientWidth)return NARROW;const u=Math.min(r.clientWidth/100,r.clientHeight*.0145);return Math.max(12,Math.min(NARROW+4,r.clientHeight*(r.clientWidth>860?.62:.5)*.42/u))}
function street(list=answers,qs=round){const n=list.length,sc=scores(list,qs),max=Math.max(1,...Object.values(sc)),order=ranked(list,qs),/* Until the sixth answer whoever is close is about equally close, so that the last two can still settle it. */close=n>=7?3:n>=5?4:n>=3?6:10,at={};
 lane().forEach((c,i)=>{const r=sc[c]/max,k=order.indexOf(c),near=n&&r>0&&k<close?(.34+.66*n/EIGHT)*Math.pow(r,n<6?.55:1.5):0;
  const s=n?r>0&&k<close?BACK+.05+.68*near:BACK+stagger(i)*.7-.006*n:BACK+.04+stagger(i);at[c]={x:-42+84*i/9,s,f:n?r>0?Math.min(1,.22+.5*r+.5*near):0:.1}});
 return spread(at)}
// The ones in front must not hide each other's faces.
function spread(at,W=wide()){const all=Object.entries(at).filter(([,p])=>p.s>.44).map(([c,p])=>Object.assign(p,{w:c==='thenardiers'?1.45:1}));for(let turn=0;turn<40;turn++)for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const [a,b]=all[i].x<=all[j].x?[all[i],all[j]]:[all[j],all[i]],need=.42*W*(a.s*a.w+b.s*b.w),gap=b.x-a.x;if(gap<need){const d=(need-gap)/2;a.x-=d;b.x+=d}for(const p of [a,b]){const m=49-W*p.s*p.w*.44;p.x=Math.max(-m,Math.min(m,p.x))}}return at}
// The last picture: one or two in front, and whoever came second a few steps behind.
function finale(a,b='',c=''){const at={};lane().forEach((who,i)=>{at[who]={x:-42+84*i/9,s:.22+stagger(i)*.5,f:0}});const gap=apart();at[a]={x:-gap,s:1,f:1,me:1};if(b&&b!==a)at[b]={x:gap,s:.95,f:1};if(c&&c!==a&&c!==b)at[c]={x:gap<20?-gap*2:0,s:.5,f:.62};return at}
const apart=()=>{const w=wide();return w<30?w*.95:Math.min(25,w*.72)};
const spot=p=>`--x:${p.x.toFixed(1)};--s:${p.s.toFixed(3)};--f:${p.f.toFixed(2)};z-index:${Math.round(p.s*100)}`;
const img=(id,cls='')=>`<img class="cast-figure ${cls}" src="/assets/cast/${id}-s.webp" srcset="/assets/cast/${id}-s.webp 1x, /assets/cast/${id}.webp 2x" alt="" decoding="async">`;
const row=(at,twin='')=>`<ul class="which-row" aria-hidden="true">${CAST.map((c,i)=>`<li data-who="${c}" style="--i:${i};${spot(at[c])}"${at[c].me?' class="is-me"':''}><span>${img(c,'is-dim')}${img(c,'is-lit')}</span></li>`).join('')}${twin?`<li data-twin class="is-twin" style="--i:3;${spot({x:apart(),s:.95,f:1})}"><span>${img(twin,'is-lit')}</span></li>`:''}</ul>`;
function move(at,says=''){root.querySelector('.which-stage').style.setProperty('--gap',apart().toFixed(1));const ul=root.querySelector('.which-row');ul.querySelectorAll('li').forEach(li=>{const p=at[li.dataset.who];if(!p)return;const was=parseFloat(li.style.getPropertyValue('--s'));li.style.setProperty('--x',p.x.toFixed(1));li.style.setProperty('--s',p.s.toFixed(3));li.style.setProperty('--f',p.f.toFixed(2));li.style.zIndex=Math.round(p.s*100);li.classList.toggle('is-me',!!p.me);li.classList.remove('is-walking','is-says');if(Math.abs(was-p.s)>.03){void li.offsetWidth;li.classList.add('is-walking')}if(li.dataset.who===says)li.classList.add('is-says')});twin('')}
// Two of the same: the second one is a copy.
function twin(id,x=apart()){const ul=root.querySelector('.which-row');ul.querySelector('[data-twin]')?.remove();if(id)ul.insertAdjacentHTML('beforeend',`<li data-twin class="is-twin" style="--i:3;${spot({x,s:.95,f:1})}"><span>${img(id,'is-lit')}</span></li>`)}

const last=()=>{const v=opts.load?.();return WHO[v]?v:''};
// How the moment opens: what became of an earlier answer, or of the thing that was picked up.
function opening(i,list=answers,qs=round){const x=qs[i],q=ask(x),from=FROM[x.s],j=qs.findIndex(y=>y.s===from);return q.then&&j>=0&&j<i?q.then[list[j]]:null}
const thing=at=>`<i class="which-thing is-${at}"></i>`;
function pocket(n){const j=round.findIndex(x=>x.s===1),x=j>=0&&j<n?ask(round[j]).a[answers[j]]:null,k=round.findIndex(y=>y.s===6);return x&&n<=k?`<span class="which-pocket">${thing(x[3].at)}<span class="sr-only">${t('אצלכם: ','With you: ')}${esc(t(x[0],x[1]))}</span></span>`:''}
function question(){const i=answers.length,q=ask(round[i]),order=places[i]||q.a.map((_,k)=>k),then=opening(i);
 return `<div class="which-moment is-${q.kind}"><div class="which-bar"><p class="which-count">${t(`${i+1} מתוך ${EIGHT}`,`${i+1} of ${EIGHT}`)}</p><span class="which-dots" aria-hidden="true">${round.map((_,k)=>`<i${k<i?' class="is-on"':k===i?' class="is-now"':''}></i>`).join('')}</span>${pocket(i)}${i?`<button type="button" class="which-back" data-which-back>${t('חזרה','Back')}<span class="sr-only"> ${t('לשאלה הקודמת','to the previous question')}</span></button>`:''}</div>
 <h2 id="which-title" tabindex="-1">${then?`<span class="which-then">${esc(tt(then))}</span> `:''}<span class="which-ask">${esc(tt(q.q))}</span></h2>
 <div class="which-said"></div>${!i&&last()?`<button type="button" class="which-back which-known" data-which-known>${t(`בפעם הקודמת יצא לכם ${name(last())}. לראות שוב`,`Last time you were ${mid(last())}. See it again`)}</button>`:''}
 <div class="which-answers" role="group" aria-labelledby="which-title">${q.open?`<p class="which-sent"><span>${esc(tt(q.open))}</span><small>${t('כבר אמרתם','Already said')} <i aria-hidden="true">✓✓</i></small></p>`:''}${order.map(k=>{const a=q.a[k],at=a[3].at;return `<button type="button" data-which="${k}">${q.kind==='pick'?thing(at):q.kind==='beside'?img(at):''}<span>${esc(t(a[0],a[1]))}</span></button>`}).join('')}</div></div>`}

// People from the novel you can stand beside: nobody says who they are until you have chosen.
const ASIDE={magloire:['מאדאם מגלואר','Madame Magloire'],courfeyrac:['קורפראק','Courfeyrac'],grantaire:['גרנטר','Grantaire'],mabeuf:['מר מאבף','Monsieur Mabeuf'],gervais:['ז׳רווה הקטן','Petit Gervais'],montparnasse:['מונפרנאס','Montparnasse'],hugo:['ויקטור הוגו','Victor Hugo'],fauchelevent:['פושלוון','Fauchelevent'],gillenormand:['מר ז׳ילנורמן','Monsieur Gillenormand'],simplice:['האחות סימפליס','Sister Simplice']};
// A name inside a sentence: “the Thénardiers”, not “The”.
const mid=id=>name(id).replace(/^The /,'the ');
const quote=x=>lang==='he'?`״${esc(x.replace(/״/g,'׳'))}״`:`“${esc(x.replace(/“/g,'‘').replace(/”/g,'’'))}”`;
const meet=id=>`<a class="text-link" href="/${lang}/character-${id}/">${t('להכיר את ','Meet ')}${esc(name(id))}</a>`;
const shareButton=(id,label)=>window.ShareBar?.html({kind:two(id)?'character_pair':'character_result',lang,path:url(id),text:shareText(id),label,tone:'dark'})||'';
const empty=(tag,label)=>`<${tag==='p'?'p':'button type="button" data-which-try'} class="which-empty"><b aria-hidden="true">?</b><span>${label}</span></${tag}>`;
// mine: you have just finished, or came back to see it. Otherwise the page was opened from a friend's link.
function result(id,mine){const w=WHO[id],played=mine&&answers.length;
 return `<div class="which-result${mine?' is-mine':' is-friend'}" data-result="${id}"><div class="which-words"><p class="which-count">${mine?before===id?t('ושוב יצא לכם…','And once again you are…'):before?t(`בפעם הקודמת יצא לכם ${name(before)}. הפעם…`,`Last time you were ${mid(before)}. This time…`):t('ויצא לכם…','And you are…'):t('מי ששלח לכם את זה יצא','Whoever sent you this is')}</p><h2 id="which-title" tabindex="-1">${esc(name(id))}</h2><p class="${played?'which-line':'which-text'}">${played?quote(line(id,turn())):mine?esc(t(...w.x)):t('עכשיו תורכם. שמונה שאלות, ותראו איזה צמד אתם.','Your turn. Eight questions, and you’ll see what pair you make.')}</p></div>
 ${mine?empty('button',t('מי לידכם?','Who’s next to you?')):empty('p',t('אתם','You'))}
 <div class="which-send">${mine?`<p class="which-try" role="status">${t('שלחו לחבר, והוא יעמוד כאן.','Send it, and your friend will stand here.')}</p>${shareButton(id)}<button type="button" class="which-back" data-which-again>${t('שוב, עם שאלות אחרות','Again, with other questions')}</button>`:`<button type="button" class="btn" data-which-again data-keep>${t('לגלות מי אני','Find out who I am')}</button>${last()?`<button type="button" class="btn secondary" data-which-known>${t(`כבר יצא לי ${name(last())}. איזה צמד אנחנו?`,`I’m already ${mid(last())}. What pair are we?`)}</button>`:''}`}</div></div>`}
// The pair: two puppets on one street. me is empty when the page was opened from a link.
function pair(a,b,me=''){const P=PAIRS()[key(a,b)]||['','','',''],[x,y]=me?[me,me===a?b:a]:[a,b];
 return `<div class="which-result which-duo" data-result="${key(a,b)}"><div class="which-words"><p class="which-count">${me?(x===y?t(`גם אתם יצאתם ${name(x)}`,`You’re ${x==='thenardiers'?'':'a '}${name(x)} too`):t(`אתם ${name(x)}, והחבר יצא ${name(y)}`,`You’re ${name(x)}, and your friend is ${name(y)}`)):x===y?t(`פעמיים ${name(x)}`,`${name(x)}, twice`):`${esc(name(x))} ${t('ו','and ')}${esc(name(y))}`}</p><h2 id="which-title" tabindex="-1">${esc(t(P[0],P[1]))}</h2><p class="which-text">${esc(t(P[2],P[3]))}</p></div>
 <div class="which-send">${me?shareButton(key(a,b),t('לשלוח לחבר את הצמד שלכם','Send your friend the two of you')):`<button type="button" class="btn" data-which-again>${t('ומי אתם?','And who are you?')}</button>`}${me?`<button type="button" class="which-back" data-which-again>${t('שוב, עם שאלות אחרות','Again, with other questions')}</button>`:''}</div></div>`}
const turn=()=>Math.max(0,memo().n-1);
// Under the street, for whoever wants more: what this character is like, and who stood near.
function more(id,mate='',mine=true){const w=WHO[id],s=mine&&answers.length?second():'';return `<div class="wrap which-more"><div><h2>${esc(name(id))}</h2><p class="which-text">${esc(t(...w.x))}</p>${s&&s!==mate?`<p class="which-pairs">${t(`וקרוב אליכם נשארה עוד דמות: `,'Somebody else stood close to you too: ')}<b>${esc(name(s))}</b>.</p>`:''}${!mate&&mine&&w.w!==id?`<p class="which-pairs">${t('תסתדרו עם ','You’d get along with ')}<b>${esc(name(w.w))}</b>.${w.v!==s?` ${t('קצת פחות עם ','Less so with ')}<b>${esc(name(w.v))}</b>.`:''}</p>`:''}${mine&&answers.length&&mate?`<p class="which-line">${quote(line(id,turn()))}</p>`:''}<p class="which-meets">${meet(id)}${mate&&mate!==id?meet(mate):''}</p>${mine&&mate?shareButton(id,t('עם מי עוד?','Who else?')):''}</div>${mine&&window.BookFact?.(lang,id,turn())||''}</div>`}
const HOW=['בוחרים תשובה אחת בכל פעם, שמונה פעמים, ואין תשובה נכונה. כל תשובה מקרבת כמה דמויות, ומי שהכי קרובה בסוף היא אתם.','Pick one answer at a time, eight times. None is the right one. Each answer brings a few characters closer, and whoever is closest at the end is you.'];
function page(o){lang=o.lang;const duo=two(o.who),shared=WHO[o.who]?o.who:'';answers=[];round=FIRST;places=[];lanes=[];friend=shared;beat=0;
 return `<div class="which-page"><section class="which-stage${shared||duo?' is-done':' is-first'}" style="--c:${opts.colors?.[shared||duo?.[0]]||'#8a4526'}"><div class="which-sky" aria-hidden="true"></div>${row(duo?finale(...duo):shared?finale(shared):street(),duo&&duo[0]===duo[1]?duo[0]:'')}
 <nav class="breadcrumb wrap" aria-label="${t('נתיב ניווט','Breadcrumb')}"><ol><li><a href="/${lang}/home/">${t('בית','Home')}</a></li>${shared||duo?`<li><a href="${url()}">${t('איזו דמות אתם?','Which character are you?')}</a></li><li><span aria-current="page">${duo?esc(t(...(PAIRS()[o.who]||['','']))):esc(name(shared))}</span></li>`:`<li><span aria-current="page">${t('איזו דמות אתם?','Which character are you?')}</span></li>`}</ol></nav>
 <div class="wrap which-head"><h1>${t('איזו דמות אתם?','Which character are you?')}</h1><p>${t('עשר דמויות מחכות בחושך. ענו, ותראו מי מתקרב.','Ten characters are waiting in the dark. Answer, and see who comes closer.')}</p></div>
 <div class="wrap" id="which-room">${duo?pair(...duo):shared?result(shared,false):question()}</div><noscript><p class="wrap">${t('כדי לשחק צריך JavaScript.','You need JavaScript to play.')}</p></noscript></section>${window.ViewBar?.html({lang,how:HOW})||''}<div id="which-more"></div>${about()}</div>`}
// What the game is, in plain sight: for visitors who scroll, and for anyone reading without JavaScript.
function about(){return `<section class="wrap door-rules which-about"><h2>${t('איך זה עובד','How it works')}</h2><ul><li>${t('שמונה רגעים מהחיים של היום: ארנק שמצאתם, מסיבה שאתם לא מכירים בה אף אחד, הודעה שעוד לא שלחתם.','Eight moments from everyday life: a wallet in the street, a party where you know nobody, a message you haven’t sent yet.')}</li><li>${t('כל תשובה מקרבת שתיים או שלוש דמויות ומרחיקה אחרות. מי שהתקרבה הכי הרבה היא אתם, והיא תגיד לכם מה הכריע. בלי ספוילרים.','Every answer draws two or three characters closer and lets others fall back. Whoever came closest is you, and will tell you what settled it. No spoilers.')}</li><li>${t('במשחק הבא מחכות שאלות אחרות, ואפשר לבדוק איזה צמד אתם עם חבר.','The next game brings different questions, and you can see what pair you make with a friend.')}</li></ul><h2>${t('מי יכול לצאת לכם','Who you might be')}</h2><p class="which-names">${CAST.map(c=>`<a href="/${lang}/character-${c}/">${esc(name(c))}</a>`).join(' ')}</p></section>`}

const still=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.still!==undefined;
const stop=()=>{clearTimeout(timer);beat=0};
function show(focus){const stage=root.querySelector('.which-stage'),done=stage.classList.contains('is-done');if(!focus)return;root.querySelector('#which-title').focus({preventScroll:true});const top=stage.getBoundingClientRect().top;if(top<(done?-8:-60))stage.scrollIntoView({block:'start'})}
function paint(focus=true,known=''){stop();const done=!!known||answers.length===round.length,room=root.querySelector('#which-room'),stage=root.querySelector('.which-stage');
 const me=known||(done?winner():'');before=done&&!known?last():'';if(done&&!known)opts.save?.(me);
 stage.classList.toggle('is-done',done);stage.classList.toggle('is-first',!done&&!answers.length);stage.classList.remove('is-beat');
 room.innerHTML=done?(friend?pair(friend,me,me):result(me,true)):question();root.querySelector('#which-more').innerHTML=done?more(me,friend):'';
 move(done?finale(me,friend,friend?'':answers.length?second():''):street());if(done&&friend===me)twin(me);
 if(done){stage.style.setProperty('--c',opts.colors?.[me]||'#8a4526');tried=mixed(CAST.filter(c=>c!==me));tried.unshift(tried.splice(tried.indexOf(WHO[me].w===me?tried[0]:WHO[me].w),1)[0]);tried.push(me);if(friend)history.replaceState(history.state,'',url(key(friend,me)))}
 show(focus)}
// An answer: the choice stays, the rest lets go, somebody answers from the dark, and the street moves. The line waits until you go on, by the button or by a touch anywhere on the street.
function choose(b){const k=+b.dataset.which,i=answers.length,a=ask(round[i]).a[k];answers.push(k);met(answers.length===round.length);const end=answers.length===round.length,stage=root.querySelector('.which-stage'),moment=root.querySelector('.which-moment'),[who,he,en]=a[3].say;
 stage.classList.add('is-beat');stage.classList.remove('is-first');moment.classList.add('is-said');b.classList.add('is-chosen');const side=ASIDE[a[3].at];if(side)b.querySelector('span').insertAdjacentHTML('beforeend',`<small>${esc(tt(side))}</small>`);moment.querySelector('.which-answers').inert=true;moment.querySelectorAll('[data-which-back],[data-which-known]').forEach(x=>{x.hidden=true});
 moment.querySelector('.which-said').innerHTML=`<p class="which-says" id="which-says"><b class="which-voice">${esc(name(who))}</b> ${quote(t(he,en))}</p><button type="button" class="which-next" data-which-next aria-describedby="which-says">${end?t('לראות מי הגיע','See who has come'):t('הלאה','Go on')}</button>`;
 move(speaking(street(),who),who);moment.querySelector('.which-next').focus({preventScroll:true});beat=Date.now()}
// One tap in the last scene: somebody stands next to you, and you see what the two of you would be.
let tried=[];
function tryOne(){const box=root.querySelector('.which-result'),me=box.dataset.result,id=tried.shift();tried.push(id);const P=PAIRS()[key(me,id)]||['',''];box.classList.add('is-trying');const at=finale(me,id);if(id===me)at[me].me=1;move(at);if(id===me)twin(me);root.querySelector('.which-try').innerHTML=`${t('אם ייצא לחבר ','If your friend is ')}${esc(mid(id))}: <b>${esc(t(P[0],P[1]))}</b>`;box.querySelector('.which-empty span').textContent=t('ואם מישהו אחר?','And if it’s someone else?')}
function shareText(id){const d=two(id);if(d){const P=PAIRS()[id];return t(`${name(d[0])} ו${name(d[1])}: ${P[0]}. זה אנחנו`,`${name(d[0])} and ${name(d[1])}: ${P[1]}. That’s us`)}
 return t(`${id==='thenardiers'?'יצאנו':'יצאתי'} ${name(id)} מ״עלובי החיים״. תענו על שמונה שאלות ונראה איזה צמד אנחנו`,`${id==='thenardiers'?'We’re the Thénardiers':'I’m '+name(id)} from Les Misérables. Answer eight questions and let’s see what pair we make`)}
function click(e){const b=e.target.closest('button,a');if(!b||!root.contains(b)){if(beat&&!window.ViewBar?.on()&&Date.now()-beat>250&&e.target.closest('.which-stage'))paint();return}const d=b.dataset;
 if('which' in d){if(!beat)choose(b)}else if('whichNext' in d)paint();else if('whichTry' in d)tryOne();else if('whichKnown' in d){answers=[];paint(true,last())}else if('whichBack' in d){answers.pop();paint()}
 else if('whichAgain' in d){answers=[];again();if(!('keep' in d))friend='';if(location.pathname!==url()&&location.pathname+'/'!==url())history.pushState(null,'',url());paint()}}
// The hand is a lantern: whoever it passes can be seen for a moment. Touch somebody in the dark and they start.
let hand=0,unbar=null;
function nearest(e){let best=null,d=1e9;root.querySelectorAll('.which-row li[data-who]').forEach(li=>{const r=li.getBoundingClientRect(),x=Math.abs(e.clientX-(r.left+r.width/2)),y=Math.abs(e.clientY-(r.top+r.height*.5));li._d=Math.hypot(x,y*.6)/Math.max(46,r.width);if(li._d<d&&y<r.height*.6){d=li._d;best=li}});return d<.9?best:null}
function lantern(e){if(hand||still())return;hand=requestAnimationFrame(()=>{hand=0;if(!root)return;nearest(e);root.querySelectorAll('.which-row li[data-who]').forEach(li=>li.style.setProperty('--n',Math.max(0,.85*(1-li._d/1.9)).toFixed(2)))})}
function dark(){root?.querySelectorAll('.which-row li[data-who]').forEach(li=>li.style.setProperty('--n',0))}
function touch(e){if(e.target.closest('button,a')||beat||still())return;const li=nearest(e);if(li){li.classList.remove('is-hop');void li.offsetWidth;li.classList.add('is-hop')}lantern(e)}
function mount(el,o={}){cleanup();if(window.__PRERENDER_STATIC||!el.querySelector)return;root=el.querySelector('.which-page');if(!root)return;opts=o;again();root.addEventListener('click',click);const stage=root.querySelector('.which-stage');
 stage.addEventListener('pointermove',lantern);stage.addEventListener('pointerdown',touch);stage.addEventListener('pointerleave',dark);
 if(window.IntersectionObserver){seer=new IntersectionObserver(x=>stage.classList.toggle('is-away',!x[0].isIntersecting));seer.observe(stage)}known();unbar=window.ViewBar?.same?.(root,()=>stage)}
// The page is drawn before the browser's memory is at hand, so the way back to your own result, and everybody's place on this screen, are added here.
function known(){const room=root.querySelector('#which-room'),id=WHO[friend]?friend:'',duo=two(root.querySelector('.which-result')?.dataset.result);if(id){if(last())room.innerHTML=result(id,false);place(finale(id))}else if(duo){place(finale(...duo));if(duo[0]===duo[1])twin(duo[0])}else{if(last()||round!==FIRST)room.innerHTML=question();place(street())}}
function place(at){const ul=root.querySelector('.which-row');ul.classList.add('is-set');move(at);ul.querySelectorAll('.is-walking').forEach(x=>x.classList.remove('is-walking'));void ul.offsetWidth;ul.classList.remove('is-set')}
function cleanup(){stop();unbar?.();unbar=null;seer?.disconnect();seer=null;root?.removeEventListener?.('click',click);root=null}
const trail=(id,label)=>l=>[{label:l==='he'?'בית':'Home',href:`/${l}/home/`},{label:l==='he'?'איזו דמות אתם?':'Which character are you?',href:`/${l}/which-character/`},{label:label[l==='he'?0:1],href:`/${l}/which-character/${id}/`}];
const picture=(id,alt)=>({path:`/assets/share/which/${id}.jpg`,width:1200,height:630,type:'image/jpeg',alt});
function metadata(id){const d=two(id);if(d){const P=PAIRS()[id],[a,b]=d.map(k=>WHO[k].n);return {title:{he:`${a[0]} ו${b[0]}: ${P[0]}`,en:`${a[1]} and ${b[1]}: ${P[1]}`},description:{he:P[2],en:P[3]},canonicalRoute:'which-character/'+id,socialImage:picture(id,{he:`הבובות של ${a[0]} ושל ${b[0]} זו לצד זו על במה`,en:`The puppets of ${a[1]} and ${b[1]} side by side on a stage`}),trail:trail(id,P)}}
 if(!WHO[id])return null;const n=WHO[id].n;return {title:{he:`${id==='thenardiers'?'יצאנו':'יצאתי'} ${n[0]}. ומי אתם? נראה איזה צמד אנחנו`,en:`${id==='thenardiers'?'We’re the Thénardiers':'I’m '+n[1]}. Who are you? Let’s see what pair we make`},description:{he:'שמונה שאלות על עלובי החיים, בלי ספוילרים. בסוף רואים איזו דמות אתם, ואיזה צמד יצא לכם עם מי ששלח.',en:'Eight spoiler-free questions about Les Misérables. At the end you see who you are, and what pair you make with whoever sent this.'},canonicalRoute:'which-character/'+id,socialImage:picture(id,{he:`בובה של ${n[0]} על במה, והשאלה ומי אתם`,en:`A puppet of ${n[1]} on a stage, with the question and you?`}),trail:trail(id,n)}}
window.WhichCharacter={page,speaking:(who,list,qs)=>speaking(street(list,qs),who),mount,cleanup,metadata,has:id=>!!WHO[id]||!!two(id),two,key,shareText,cast:CAST,names:WHO,questions:SETS[0],sets:SETS,deal,winner,ranked,second,decided,line:(id,turn,list,qs,l)=>{const was=lang;lang=l;try{return line(id,turn,list,qs)}finally{lang=was}},opening,setColors:c=>{opts.colors=c}};
})();
