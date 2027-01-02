// Who rules France? A strip of the years 1789 to 1862, drawn to scale. Choosing a year hangs its banner and sets the stage:
// what happened in France on one side, what happens in the novel on the other. All the facts come from R.history.
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SIGN={revolution:'M14 44V8m0 2c13-9 20 10 34 1v21c-14 9-21-10-34-1',empire:'M22 45c-21-9-18-26-7-34m27 34c21-9 18-26 7-34M18 38l-9-2m7-9-9-5m10-3-5-9m34 28 9-2m-7-9 9-5m-10-3 5-9M27 26h10m-5-8v22',king:'M8 17l9 24h30l9-24-16 10-8-15-8 15zM18 47h28',book:'M32 17c-8-7-17-7-25-4v34c8-3 17-3 25 4m0-34c8-7 17-7 25-4v34c-8-3-17-3-25 4z',later:'M21 24c0-15 22-15 22-2 0 9-11 9-11 18m0 9v2'};
const sign=k=>`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${SIGN[k]}"/></svg>`;
// cloth, sign, who rules, name under it, set behind, who stands there from the novel
const YEAR={
 1789:['three','revolution',['מהפכה','Revolution'],['הסדר הישן מתערער','The old order is challenged'],'theatre',[]],
 1804:['empire','empire',['קיסר','An emperor'],['נפוליאון','Napoleon'],'theatre',[]],
 1814:['king','king',['מלך','A king'],['לואי השמונה־עשר','Louis XVIII'],'bridge',['valjean']],
 1815:['king','king',['שוב מלך','A king again'],['אחרי מאה הימים של נפוליאון','After Napoleon’s Hundred Days'],'inn',['marius','valjean']],
 1830:['july','king',['מלך אחר','Another king'],['לואי־פיליפ','Louis-Philippe'],'night',['courfeyrac','enjolras','grantaire']],
 1832:['july','king',['עדיין מלך','Still a king'],['לואי־פיליפ','Louis-Philippe'],'barricade',['marius','courfeyrac','enjolras','gavroche','grantaire']],
 1848:['three','revolution',['רפובליקה','A republic'],['הרפובליקה השנייה','The Second Republic'],'study',['hugo']],
 1862:['book','book',['הספר יוצא','The book is out'],['הוגו עדיין בגלות','Hugo is still in exile'],'study',['hugo']]};
let kept=null;
const at=y=>((y-1789)/73*100).toFixed(2);

// What both views share, the closed year included.
function kit({lang,R,spoiler}){const t=(a,b)=>lang==='he'?a:b,x=a=>Array.isArray(a)?t(a[0],a[1]):a?.[lang]||a?.en||'',H=R.history,src=Object.fromEntries([...(R.sources||[]),...(R.extraSources||[])].map(s=>[s.id,s]));
 const sources=ids=>`<div class="source-links">${ids.filter(i=>src[i]).map(i=>`<a href="${esc(src[i].url)}" target="_blank" rel="noopener noreferrer">${esc(x(src[i].label))}<span class="sr-only">${t(' (נפתח בלשונית חדשה)',' (opens in a new tab)')}</span></a>`).join('')}</div>`,shut=e=>e.spoilerLevel>=2&&!spoiler;
 return {t,x,H,sources,shut,
  bands:[[1789,1804,'three','revolution',t('מהפכה','Revolution')],[1804,1814,'empire','empire',t('קיסר','Emperor')],[1814,1830,'king','king',t('מלך','King')],[1830,1848,'july','king',t('מלך אחר','Another king')],[1848,1862,spoiler?'late':'shut',spoiler?'revolution':'later',spoiler?t('רפובליקה, ואז שוב קיסרות','A republic, then an empire again'):t('ההמשך','What came later')]],
  title:t('זו לא המהפכה של 1789','This is not the Revolution of 1789'),lead:t('המתרס של עלובי החיים קם ביוני 1832. מי שנולד כשהמהפכה התחילה כבר היה אז בערך בן 43.','The barricade of Les Misérables goes up in June 1832. Someone born when the Revolution began was about 43 by then.'),
  ask:`<h3>${t('מה קרה בהמשך?','What happened later?')}</h3><p>${t('כאן ההיסטוריה ממשיכה מעבר למרד שבסיפור.','Here history moves beyond the uprising in the story.')}</p>`,open:`<button type="button" class="btn" data-action="enable-spoilers">${t('פתיחת המשך ההיסטוריה','Reveal the historical aftermath')}</button>`,
  more:(e,h)=>`<${h}>${t('מה משתנה בצרפת?','What changes in France?')}</${h}><p>${esc(x(e.importance))}</p>${e.context?`<div class="history-depth"><${h}>${esc(x(e.context.title))}</${h}><p>${esc(x(e.context.body))}</p></div>`:''}${sources(e.sourceIds)}`,
  inNovel:e=>e.id==='1832'?t('בספר: כאן קם המתרס','In the novel: the barricade goes up here'):t('בספר','In the novel')}}

function html(ctx){const {lang,spoiler}=ctx,{t,x,H,shut,title,lead,ask,open,more,inNovel,bands}=kit(ctx);
 const visual=(e,y)=>shut(e)?`<div class="rg-show is-shut" aria-hidden="true"><div class="rg-cloth is-shut">${sign('later')}<b>${e.date}</b></div></div>`:`<div class="rg-show" aria-hidden="true"><div class="rg-cloth is-${y[0]}">${sign(y[1])}<b>${e.id}</b><strong>${esc(x(y[2]))}</strong><span>${esc(x(y[3]))}</span></div><div class="rg-cast is-${y[5].length}">${y[5].length?y[5].map(n=>`<img class="is-${n}" src="/assets/cast/${n}.webp" alt="" height="1024" loading="lazy" decoding="async">`).join(''):`<i></i><em>${t('הסיפור עוד לא התחיל','The story hasn’t started yet')}</em>`}</div></div>`;
 const event=e=>{const y=YEAR[e.id],on=e.id==='1789'?' data-on':'';return shut(e)?`<article class="rg-year history-event locked-history" id="history-${e.id}" tabindex="-1" data-set="theatre"${on}>${visual(e,y)}<div class="rg-side is-france"><p class="rg-tag">${t('בצרפת','In France')}</p>${ask}</div><div class="rg-side is-novel">${open}</div></article>`
  :`<article class="rg-year history-event" id="history-${e.id}" tabindex="-1" data-history-event="${esc(e.id)}" data-set="${y[4]}"${on}>${visual(e,y)}<div class="rg-side is-france"><p class="rg-tag">${t('בצרפת','In France')}, <bdi>${esc(e.date)}</bdi></p><h3>${esc(x(e.title))}</h3><p>${esc(x(e.body))}</p><details class="rg-more"><summary>${t(`עוד על ${e.id}, ומקורות`,`More on ${e.id}, and sources`)}</summary><div>${more(e,'h4')}</div></details></div><div class="rg-side is-novel"><p class="rg-tag${e.id==='1832'?' history-story-tag':''}">${inNovel(e)}</p><p>${esc(x(e.storyConnection))}</p></div></article>`};
 return `<section class="rg" aria-labelledby="rg-title" data-now="theatre"><div class="rg-sets" aria-hidden="true"><i class="is-theatre" data-on></i><i></i></div>
<header class="rg-head history-date-contrast"><h2 id="rg-title">${title}</h2><p>${lead}</p></header>
<nav class="rg-strip" aria-label="${t('בחירת שנה, מ־1789 עד 1862','Choose a year, from 1789 to 1862')}"><span class="rg-arc" aria-hidden="true"><b>${t('43 שנה','43 years')}</b></span><div class="rg-bands" aria-hidden="true">${bands.map(([a,b,c,s,n])=>`<span class="is-${c}" style="--a:${at(a)}%;--b:${at(b)}%">${sign(s)}<b>${n}</b></span>`).join('')}</div><span class="rg-story" aria-hidden="true"><b>${t('הסיפור של הספר','The novel’s story')}</b></span>${H.timeline.map((e,i)=>`<a href="#history-${e.id}" data-history-jump="${e.id}" class="${/1804|1815|1830|1862/.test(e.id)?'is-low':''}${/1789|1832/.test(e.id)?' is-big':''}" style="--a:${at(+e.id)}%" ${e.id==='1789'?'aria-current="true"':''}><b>${e.id}</b><span class="sr-only"> ${shut(e)?t('ההמשך','Later history'):esc(x(e.title))}</span></a>`).join('')}</nav>
<div class="rg-stage">${H.timeline.map(event).join('')}<button type="button" class="rg-step" data-go="-1" aria-label="${t('לשנה הקודמת','Previous year')}"></button><button type="button" class="rg-step is-next" data-go="1" aria-label="${t('לשנה הבאה','Next year')}"></button></div><p class="sr-only" aria-live="polite"></p></section>${ViewBar.html({lang,how:['לחצו על שנה בפס כדי לראות מי שלט אז בצרפת, מה קרה שם ומה קורה בספר. אפשר גם להתקדם עם החצים שליד הדגל.','Press a year on the strip to see who ruled France, what happened there and what happens in the novel. The arrows beside the banner also move you on.']})}`}

// The classic view: all eight years open, one under the other. What is closed in the scene stays closed here.
function plain(ctx,at){const {t,x,H,shut,title,lead,ask,open,more,inNovel,bands}=kit(ctx);
 return `<h2>${title}</h2><p>${lead}</p><h3>${t('מי שלט בצרפת','Who ruled France')}</h3><ul>${bands.map(([a,b,,,n])=>`<li><bdi dir="ltr">${a}–${b}</bdi>: ${n}</li>`).join('')}</ul>${ViewBar.chips('rg-go',t('לקפוץ לשנה','Go to a year'),H.timeline.map((e,i)=>[i,e.id]),at)}<ol class="classic-list">${H.timeline.map((e,i)=>{const y=YEAR[e.id];return `<li id="history-${e.id}" tabindex="-1" data-at="${i}"${shut(e)?`><p><b>${e.id}</b></p>${ask}${open}`:` data-history-event="${e.id}"><h3><bdi>${esc(e.date)}</bdi> · ${esc(x(e.title))}</h3><small>${esc(x(y[2]))}: ${esc(x(y[3]))}</small><p>${esc(x(e.body))}</p><h4>${inNovel(e)}</h4><p>${esc(x(e.storyConnection))}</p>${more(e,'h4')}`}</li>`}).join('')}</ol>`}
function classic(room,ctx,at,years=[],show){room.innerHTML=plain(ctx,at);const back=ViewBar.lend(years,'id','data-history-event');
 room.addEventListener('change',e=>{show?.(at=+e.target.value);room.querySelector(`[data-at="${at}"]`).scrollIntoView({block:'start'})});
 // The page is drawn again when the later history opens, and lands on the year that asked for it.
 room.addEventListener('click',e=>{const li=e.target.closest('[data-action]')&&e.target.closest('[data-at]');if(li)show?.(at=+li.dataset.at)});
 return {get:()=>at,end:back}}

function mount(el,ctx){const {url}=ctx,q=s=>el.querySelector(s),all=s=>[...el.querySelectorAll(s)],root=q('.rg'),links=all('[data-history-jump]'),years=all('.rg-year'),steps=all('[data-go]'),sets=all('.rg-sets i'),stage=q('.rg-stage'),live=q('[aria-live]');let at=0,top=0;
 function show(i,{keep=true,speak=true}={}){at=Math.max(0,Math.min(years.length-1,i));const y=years[at];years.forEach((n,k)=>{n.toggleAttribute('data-on',k===at);if(k!==at)n.querySelector('details')?.removeAttribute('open')});links.forEach((n,k)=>k===at?n.setAttribute('aria-current','true'):n.removeAttribute('aria-current'));
  steps.forEach(b=>{const j=at+ +b.dataset.go;b.setAttribute('aria-disabled',String(j<0||j>=years.length))});root.style.setProperty('--y',links[at].style.getPropertyValue('--a'));
  const set=y.dataset.set;if(root.dataset.now!==set){root.dataset.now=set;top^=1;sets[top].className='is-'+set;sets[top].setAttribute('data-on','');sets[top^1].removeAttribute('data-on')}
  const id=links[at].dataset.historyJump;if(keep)history.replaceState(history.state,'',url('history')+'#history-'+id);if(speak)live.textContent=`${id}. ${y.querySelector('h3').textContent}`}
 const plain=e=>!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey;
 const click=e=>{const a=e.target.closest('[data-history-jump]');if(a){if(!plain(e))return;e.preventDefault();e.stopPropagation();show(links.indexOf(a));return}const b=e.target.closest('[data-go]');if(b&&b.getAttribute('aria-disabled')!=='true')show(at+ +b.dataset.go)};
 const key=e=>{const i=links.indexOf(e.target.closest?.('[data-history-jump]'));if(i<0||!plain(e))return;const f=document.documentElement.dir==='rtl'?-1:1,to={ArrowRight:i+f,ArrowLeft:i-f,ArrowDown:i+1,ArrowUp:i-1,Home:0,End:links.length-1}[e.key];if(to===undefined||!links[to])return;e.preventDefault();links[to].focus({preventScroll:true});show(to)};
 // A sideways swipe on the stage turns the year.
 let from=null;const down=e=>{from=e.target.closest('a,button,details')?null:[e.clientX,e.clientY]},up=e=>{if(!from)return;const dx=e.clientX-from[0],dy=e.clientY-from[1];from=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5&&!String(getSelection?.()||''))show(at+(dx>0?1:-1)*(document.documentElement.dir==='rtl'?1:-1))},lost=()=>{from=null};
 el.addEventListener('click',click);el.addEventListener('keydown',key);stage.addEventListener('pointerdown',down);stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',lost);
 // Opening or closing the outcome redraws the page. The visitor stays there, and the stage keeps its year.
 const redraw=e=>{if(e.target.closest?.('.historical-outcome [data-action]')){kept=at;history.replaceState(history.state,'',url('history'))}};document.addEventListener('click',redraw,true);
 const asked=new URLSearchParams(location.search).get('focus')?.match(/^history:(\d{4})$/)?.[1]||location.hash.match(/^#history-(\d{4})$/)?.[1],i=years.findIndex(y=>y.id==='history-'+asked);show(i<0?kept??0:i,{keep:false,speak:false});kept=null;
 const bar=ViewBar.mount(el,{stage:root,get:()=>at,set:i=>show(i,{keep:false,speak:false}),classic:(room,i)=>classic(room,ctx,i,years,i=>show(i,{speak:false}))});
 // Arriving from another page the scene is drawn late, so it brings a linked place into view by itself.
 if(i>=0)ViewBar.land(q('#history-'+asked));
 return ()=>{bar();document.removeEventListener('click',redraw,true);el.removeEventListener('click',click);el.removeEventListener('keydown',key)}}
Piece('reign',{html,mount,classic});
})();
