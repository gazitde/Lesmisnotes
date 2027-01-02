// Walk beside Hugo, year by year. The pages of Les Misérables grow next to him, stop in February 1848 and wait for twelve years.
// Dates and facts come from R.hugo and the site's own timeline page. The height of the pile is a drawing, not a measurement.
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// One stop for every year in which something happens to the book: [year, station, set, pages on the pile]. Station 7 is the wait itself.
const STOPS=[[1802,0,'garden',0],[1845,1,'study',5],[1846,1,'study',9],[1847,1,'study',13],[1848,1,'study',15],[1849,7,'bridge',15],[1850,7,'bridge',15],
 [1851,2,'sea',15],[1852,2,'sea',15],[1853,2,'sea',15],[1854,2,'sea',15],[1855,2,'sea',15],[1856,2,'sea',15],[1857,7,'sea',15],[1858,7,'sea',15],[1859,7,'sea',15],
 [1860,3,'study',19],[1861,3,'study',24],[1862,4,'theatre',-1],[1870,5,'bridge',-1],[1885,6,'night',-1]];
const DOORS=[0,1,7,16,18,19,20]; // the first stop of each of the seven stations
const NOTES={
 1802:['לפני עלובי החיים יבואו שירים ומחזות. הרנני יעלה ב־1830, והגיבן מנוטרדאם יופיע ב־1831.','Poems and plays come before Les Misérables. Hernani will be staged in 1830, and Notre-Dame de Paris will appear in 1831.'],
 1845:['הוא תומך במלוכה, ומתמנה לחבר בית האצילים.','He supports the monarchy and is made a peer of France.'],
 1846:['הוא ממשיך לכתוב, והערימה גדלה.','He goes on writing, and the pile grows.'],
 1847:['בספטמבר ז׳ולייט דרואה כותבת בשבילו את הזיכרונות שלה מהחיים במנזר. הם ייכנסו לרומן.','In September Juliette Drouet writes down her memories of convent life for him. They will go into the novel.'],
 1848:['בפברואר הוא מפסיק באמצע.','In February he stops in the middle.'],
 1849:['מהשנה הזאת העמדות הציבוריות שלו מתקדמות יותר ויותר.','From this year on, his public positions grow more and more progressive.'],
 1850:['הערימה לא זזה.','The pile hasn’t moved.'],
 1851:['הוא מתנגד להפיכה של לואי־נפוליאון בונפרטה, ויוצא לגלות.','He opposes Louis-Napoléon Bonaparte’s coup, and goes into exile.'],
 1852:['קודם בריסל, ואחריה האי ג׳רזי.','First Brussels, and after it the island of Jersey.'],
 1855:['הוא עובר לאי גרנזי.','He moves to the island of Guernsey.'],
 1856:['הוא קונה שם את הבית, Hauteville House, בכסף שהכניס ספר השירים Les Contemplations, ומעצב אותו בעצמו.','He buys a house there, Hauteville House, with what he earned from the poems of Les Contemplations, and designs the rooms himself.'],
 1857:['הגל שמאחוריו הוא ציור שלו מהשנה הזאת. הוא קרא לו ״גורלי״.','The wave behind him is his own drawing, from this year. He called it My Destiny.'],
 1858:['עשר שנים עברו מאז הדף האחרון.','Ten years have passed since the last page.'],
 1859:['יש חנינה, ומותר לו לחזור לצרפת. הוא בוחר להישאר.','There is an amnesty, and he may go back to France. He chooses to stay.'],
 1860:['אחרי שתים־עשרה שנה הוא פותח שוב את כתב היד.','After twelve years he opens the manuscript again.'],
 1861:['הכתיבה העיקרית גמורה. נשאר לתקן לקראת הדפוס.','The main writing is done. What remains is correcting it for print.'],
 1862:['עשרה כרכים, בפריז ובבריסל. הקוראים מתלהבים. מבקרים, וגם כמה ידידים שלו, פחות.','Ten volumes, in Paris and Brussels. Readers love it. Critics, and some of his own friends, are less sure.'],
 1870:['הוא יצא מצרפת תשע־עשרה שנה קודם.','He had left France nineteen years earlier.'],
 1885:['הוא היה בן 83.','He was 83.']};
NOTES[1853]=NOTES[1854]=NOTES[1852];
const WAIT={title:['כתב היד מחכה','The manuscript waits'],body:['מפברואר 1848 ועד 1860 הוגו לא ממשיך את הרומן. בשנים האלה משתנות הדעות שלו, והוא עובר לגור מחוץ לצרפת.','From February 1848 until 1860 Hugo does not go on with the novel. In these years his views change, and he moves away from France.'],sourceIds:['hugo-catalogue','hugo-politics']};
const waited=y=>y>1848&&y<1860?y-1848:0;

// What both views need: the words, the eight stations, their sources, and what the pile says in a given year.
function kit({lang,R}){const t=(a,b)=>lang==='he'?a:b,x=a=>Array.isArray(a)?t(a[0],a[1]):a?.[lang]||a?.en||'',src=Object.fromEntries((R.sources||[]).map(s=>[s.id,s]));
 return {t,x,all:[...R.hugo.timeline,WAIT],links:ids=>ids.filter(i=>src[i]).map(i=>`<a href="${esc(src[i].url)}" target="_blank" rel="noopener noreferrer">${esc(x(src[i].label))}<span class="sr-only">${t(' (נפתח בלשונית חדשה)',' (opens in a new tab)')}</span></a>`),
  say:([y,,,p])=>{const w=waited(y);return w===1?t('כתב היד מחכה כבר שנה','Waiting for a year'):w===2?t('כתב היד מחכה כבר שנתיים','Waiting for two years'):w?t(`כתב היד מחכה כבר ${w} ${w>10?'שנה':'שנים'}`,`Waiting for ${w} years`):y===1802?t('עוד אין אף דף','Not a single page yet'):y===1848?t('הכתיבה נפסקת','The writing stops'):y<1860?t('כתב היד גדל','The manuscript is growing'):y===1860?t('הכתיבה מתחדשת','The writing begins again'):y===1861?t('הרומן גמור','The novel is finished'):t('עשרה כרכים','Ten volumes')}}}

function html({lang,R}){const {t,x,all,links}=kit({lang,R});
 const sources=ids=>`<details class="hw-sources"><summary>${t('מקורות','Sources')}</summary><ul>${links(ids).map(a=>`<li>${a}</li>`).join('')}</ul></details>`;
 const scene=(e,i)=>`<article class="hw-station" ${i<7?`data-hugo-date="${i}"`:'data-hugo-wait'} ${i===1?'data-on':''}><span class="hw-years">${esc(e.year||'1848–1860')}</span><h3>${esc(x(e.title))}</h3><p>${esc(x(e.body))}</p><div class="hw-notes">${STOPS.filter(s=>s[1]===i).map(s=>`<p data-year="${s[0]}" ${s[0]===1845?'data-on':''}><b>${s[0]}</b> ${esc(x(NOTES[s[0]]))}</p>`).join('')}</div>${sources(e.sourceIds)}</article>`;
 const order=[0,1,7,2,3,4,5,6];
 return `<section class="hw" aria-labelledby="hw-title" data-now="study"><div class="hw-sets" aria-hidden="true"><i class="hw-set is-study" data-on></i><i class="hw-set"></i></div>
<header class="hw-head"><h2 id="hw-title">${t('הרומן שחיכה שתים־עשרה שנה','The novel that waited twelve years')}</h2><p>${t('לכו לצד הוגו, וראו מה קורה לדפים.','Walk beside Hugo and watch the pages.')}</p></header>
<div class="hw-scene" aria-hidden="true"><b class="hw-year">1845</b><div class="hw-road"><div class="hw-track">${STOPS.map((s,i)=>`<span class="${s[1]===7||waited(s[0])?'is-wait':s[3]?'is-work':''}" style="--i:${i}">${s[0]}</span>`).join('')}</div></div>
<img class="hw-hugo" src="/assets/cast/hugo.webp" width="433" height="1024" alt="" loading="lazy" decoding="async">
<div class="hw-desk"><p class="hw-state"></p><div class="hw-tally">${Array.from({length:12},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div><div class="hw-pile">${Array.from({length:24},(_,i)=>`<i style="--i:${i};--r:${((i*7)%5-2)*.45}deg;--x:${(i*11)%9-4}px" ${i<5?'data-on':''}></i>`).join('')}<u></u></div><div class="hw-books">${Array.from({length:10},(_,i)=>`<i style="--i:${i};--w:${(i*5)%4*3}px"></i>`).join('')}</div><div class="hw-candle"></div><div class="hw-table"></div></div></div>
<div class="hw-walk"><button type="button" class="hw-step" data-step="-1"><span>${t('לתחנה הקודמת','Previous station')}</span></button><div class="hw-line"><div class="hw-ticks" aria-hidden="true">${STOPS.map((s,i)=>`<i class="${waited(s[0])?'is-wait':''}${DOORS.includes(i)?' is-door':''}" style="--i:${i}">${DOORS.includes(i)?`<b>${s[0]}</b>`:''}</i>`).join('')}<span>${t('שתים־עשרה שנה בלי דף חדש','Twelve years without a new page')}</span><em></em></div><input type="range" min="0" max="${STOPS.length-1}" step="1" value="1" aria-label="${t('השנה בחיי הוגו','The year in Hugo’s life')}" aria-valuetext="1845"></div><button type="button" class="hw-step is-next" data-step="1"><span>${t('לתחנה הבאה','Next station')}</span></button></div>
<div class="hw-tell">${order.map(i=>scene(all[i],i)).join('')}</div><p class="sr-only" aria-live="polite"></p></section>${ViewBar.html({lang,how:['לחצו על הכפתורים כדי לעבור לתחנה הבאה בחיים של הוגו, או גררו את הנקודה האדומה כדי לעבור שנה אחר שנה. הערימה שלידו היא כתב היד של הרומן.','Press the buttons to reach the next station in Hugo’s life, or drag the red dot to go year by year. The pile beside him is the manuscript of the novel.']})}`}

// The classic view: the same years as plain text, in their order. One note speaks of the picture, so here it says it in words.
const WAVE=['הוא מצייר גל, וקורא לציור ״גורלי״. אפשר לראות אותו בהמשך העמוד.','He draws a wave and calls the drawing My Destiny. You can see it further down this page.'];
function plain(ctx,at){const {t,x,all,links,say}=kit(ctx),runs=[];STOPS.forEach((s,i)=>{const last=runs[runs.length-1];if(last?.st===s[1])last.on.push(i);else runs.push({st:s[1],on:[i],again:runs.some(r=>r.st===s[1])})});
 return `<h2>${t('חיי הוגו וכתב היד, שנה אחר שנה','Hugo’s life and the manuscript, year by year')}</h2><label class="classic-find">${t('לקפוץ לשנה','Go to a year')}<select>${STOPS.map((s,i)=>`<option value="${i}"${i===at?' selected':''}>${s[0]}</option>`).join('')}</select></label>
<ol class="classic-list">${runs.map(({st,on,again})=>{const e=all[st],y=i=>STOPS[i][0];return `<li${st<7?` data-hugo-date="${st}"`:''}><h3><bdi dir="ltr">${esc(e.year||y(on[0])+'–'+y(on[on.length-1]))}</bdi> · ${again?t('כתב היד עדיין מחכה','The manuscript is still waiting'):esc(x(e.title))}</h3>${again?'':`<p>${esc(x(e.body))}</p>`}${on.map(i=>`<p data-at="${i}"><b${i===at?' aria-current="true"':''}>${y(i)}</b> ${esc(x(y(i)===1857?WAVE:NOTES[y(i)]))}<small>${say(STOPS[i])}</small></p>`).join('')}${again?'':`<small>${t('מקורות: ','Sources: ')}${links(e.sourceIds).join(' · ')}</small>`}</li>`}).join('')}</ol>`}
function classic(room,ctx,at,stations=[]){room.innerHTML=plain(ctx,at);const back=ViewBar.lend(stations,'data-hugo-date');
 room.querySelector('select').addEventListener('change',e=>{room.querySelector('[aria-current]').removeAttribute('aria-current');at=+e.target.value;const p=room.querySelector(`[data-at="${at}"]`);p.querySelector('b').setAttribute('aria-current','true');p.scrollIntoView({block:'center'})});
 return {get:()=>at,end:back}}

function mount(el,ctx){const {say}=kit(ctx),q=s=>el.querySelector(s),all=s=>[...el.querySelectorAll(s)],root=q('.hw'),range=q('input'),live=q('[aria-live]'),year=q('.hw-year'),state=q('.hw-state'),sets=all('.hw-set'),pages=all('.hw-pile i'),ticks=all('.hw-ticks i'),marks=all('.hw-tally i'),slabs=all('.hw-track span'),notes=all('.hw-notes p'),stations=all('.hw-station');
 const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.hasAttribute('data-still'),on=(n,v)=>n.toggleAttribute('data-on',!!v);let at=1,timer=0,top=0;
 function draw(i){const s=STOPS[i],[y,st,set,n]=s;at=i;root.style.setProperty('--at',i);root.dataset.state=waited(y)?'wait':n<0?'book':y===1802?'before':y===1848?'stop':'work';root.toggleAttribute('data-end',y===1885);year.textContent=y;state.textContent=say(s);const gone=y>=1860?y<1862?12:0:waited(y);marks.forEach((m,k)=>on(m,k<gone));
  pages.forEach((p,k)=>on(p,k<n));root.style.setProperty('--pages',Math.max(0,n));slabs.forEach((p,k)=>on(p,k===i));ticks.forEach((p,k)=>on(p,k<=i));notes.forEach(p=>on(p,+p.dataset.year===y));
  stations.forEach(p=>on(p,p.hasAttribute('data-hugo-wait')?st===7:+p.dataset.hugoDate===st));range.value=i;range.setAttribute('aria-valuetext',`${y}. ${say(s)}`);
  if(root.dataset.now!==set){root.dataset.now=set;top^=1;sets[top].className=`hw-set is-${set}`;on(sets[top],1);on(sets[top^1],0)}
  const d=door(i);for(const b of all('[data-step]')){const j=d+ +b.dataset.step;b.setAttribute('aria-disabled',String(j<0||j>6&&i===20||j>6))}}
 const door=i=>{let d=0;DOORS.forEach((v,k)=>{if(i>=v)d=k});return d};
 function walk(to){clearTimeout(timer);to=Math.max(0,Math.min(STOPS.length-1,to));const end=()=>{root.removeAttribute('data-walking');const s=el.querySelector('.hw-station[data-on] h3');live.textContent=`${STOPS[at][0]}. ${s?.textContent||''}. ${say(STOPS[at])}`};
  if(still()||to===at){draw(to);end();return}
  root.toggleAttribute('data-back',to<at);root.setAttribute('data-walking','');const step=()=>{draw(at+Math.sign(to-at));timer=setTimeout(at===to?end:step,at===to?420:waited(STOPS[at][0])?330:380)};step()}
 const click=e=>{const b=e.target.closest('[data-step]');if(!b||b.getAttribute('aria-disabled')==='true')return;const d=door(at),back=b.dataset.step<0;walk(DOORS[back&&at>DOORS[d]?d:d+ +b.dataset.step]??at)};
 const input=()=>{clearTimeout(timer);root.toggleAttribute('data-back',+range.value<at);draw(+range.value);root.setAttribute('data-walking','');timer=setTimeout(()=>root.removeAttribute('data-walking'),420)};
 // Pull the road itself, with a finger or the mouse.
 const scene=q('.hw-scene');let from=null,start=0;const down=e=>{if(e.button)return;clearTimeout(timer);from=e.clientX;start=at;scene.setPointerCapture?.(e.pointerId);root.setAttribute('data-drag','')},move=e=>{if(from===null)return;const w=Math.max(46,scene.clientWidth/14),i=Math.max(0,Math.min(STOPS.length-1,start+Math.round((e.clientX-from)*(document.documentElement.dir==='rtl'?1:-1)/w)));if(i!==at){range.value=i;input()}},up=()=>{from=null;root.removeAttribute('data-drag')};
 el.addEventListener('click',click);range.addEventListener('input',input);scene.addEventListener('pointerdown',down);scene.addEventListener('pointermove',move);scene.addEventListener('pointerup',up);scene.addEventListener('pointercancel',up);
 const seen=window.IntersectionObserver&&new IntersectionObserver(([e])=>root.toggleAttribute('data-away',!e.isIntersecting));seen?.observe(root);
 const asked=new URLSearchParams(location.search).get('focus')?.match(/^author:([0-6])$/);draw(asked?DOORS[asked[1]]:1);
 const bar=ViewBar.mount(el,{stage:root,get:()=>at,set:draw,classic:(room,i)=>{clearTimeout(timer);root.removeAttribute('data-walking');return classic(room,ctx,i,stations)}});
 // Arriving from another page the scene is drawn late, so it brings a linked place into view by itself.
 if(asked)ViewBar.land(q(`[data-hugo-date="${asked[1]}"]`));
 return ()=>{bar();clearTimeout(timer);seen?.disconnect();el.removeEventListener('click',click)}}
Piece('hugo-walk',{html,mount,classic});
})();
