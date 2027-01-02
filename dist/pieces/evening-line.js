// The whole evening as one line of stage lights: 38 songs, two acts and an interval.
// With the story closed, a light shows a face only where the site already names the singer in the open. test/piece-evening-line.test.cjs checks this.
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const WHO=['valjean','javert','fantine','cosette','thenardiers','marius','eponine','enjolras','gavroche','bishop'];
const WIDE={bishop:183,cosette:222,enjolras:190,eponine:147,fantine:188,gavroche:167,javert:208,marius:178,thenardiers:314,valjean:232};
// Who the site names with each song before the story is opened: the seven songs of the home page, each character's own first song, the titles themselves, and the opening scene.
const OPEN={'work-song':['valjean','javert'],'valjean-forgiven':['valjean'],'what-have-i-done':['valjean'],'dreamed-dream':['fantine'],'castle-cloud':['cosette'],'master-house':['thenardiers'],bargain:['thenardiers'],beggars:['gavroche'],stars:['javert'],'red-black':['enjolras','marius'],'people-sing':['enjolras'],'one-day-more':['cosette','marius','enjolras','eponine'],'on-my-own':['eponine'],'bring-him-home':['valjean'],'javert-soliloquy':['javert'],'empty-chairs':['marius'],'valjean-confession':['valjean']};
// The act one finale has the whole company in the records. These are the leads the site puts in its scene.
const FINALE=['valjean','cosette','marius','eponine','enjolras','javert','thenardiers'];
const NAMED=/^(Jean Valjean|Javert|Bishop of Digne|Fantine|Foreman|Bamatabois|(Young )?Cosette|(Madame )?Thénardier|The Thénardiers|Gavroche|Marius|Éponine|Enjolras|Grantaire)$/;
let now='',who='';

const tool=ctx=>{const i=ctx.lang==='he'?0:1,songs=ctx.R.musical?.songentries||[],t=(he,en)=>i?en:he,h=v=>esc(typeof v==='object'&&v?v[ctx.lang]:v),T={i,t,h,ctx,songs,lang:ctx.lang,open:!!ctx.spoiler,people:{}};
 for(const c of ctx.R.characters||[])T.people[c.id]=c.name[ctx.lang];
 T.title=s=>(!T.open&&window.SiteSearch?.safeSongTitle(s)||s.title);
 T.cast=s=>T.open?(s.id==='one-day-more'?FINALE:[...new Set(s.characterIds||[])].filter(x=>WHO.includes(x))):OPEN[s.id]||[];
 // A crowd on stage: the records list students, prisoners, guests or the whole company beside the named people.
 T.crowd=s=>T.open?(s.characters||[]).some(c=>!NAMED.test(c.en)):['work-song','people-sing','one-day-more'].includes(s.id);
 T.href=s=>`/${ctx.lang}/musical-journey/?focus=${encodeURIComponent('song:'+s.id)}&view=journey`;
 T.mine=id=>songs.filter(s=>T.cast(s).includes(id));
 T.count=n=>n===1?t('שיר אחד','1 song'):`${n} ${t('שירים','songs')}`;
 T.act=s=>s.act===1?t('מערכה א׳','Act I'):t('מערכה ב׳','Act II');
 return T};
const face=id=>`<img src="/assets/cast/${id}-face.webp" width="400" height="400" alt="" loading="lazy" decoding="async" draggable="false">`;
const fig=id=>`<img class="p-${id}" src="/assets/cast/${id}-s.webp" srcset="/assets/cast/${id}-s.webp ${WIDE[id]}w, /assets/cast/${id}.webp ${Math.round(WIDE[id]*2.13)}w" sizes="260px" width="${WIDE[id]}" height="480" alt="" decoding="async">`;
const CROWD='<svg class="ev-crowd" viewBox="0 0 40 26" aria-hidden="true"><circle cx="10" cy="8" r="5"/><circle cx="30" cy="8" r="5"/><path d="M1 26c0-9 4-12 9-12s9 3 9 12zM21 26c0-9 4-12 9-12s9 3 9 12z"/><circle cx="20" cy="9" r="6"/><path d="M9 26c0-8 5-11 11-11s11 3 11 11z"/></svg>';
const names=(s,T)=>{const a=T.cast(s).map(id=>T.people[id]);if(T.crowd(s)&&!T.open&&s.id==='one-day-more')return T.t('כמעט כולם על הבמה','Almost everyone on stage');return a.join(' · ')+(T.crowd(s)?(a.length?T.t(' ועוד קבוצה על הבמה',' and a group on stage'):T.t('קבוצה על הבמה','A group on stage')):'')};
// A performance that the gallery opens without asking about the story first.
function watch(s,T){const G=T.ctx.R.gallery;if(!G)return '';const ids=G.groups.filter(g=>g.songId===s.id&&g.category!=='coaching').flatMap(g=>g.clipIds),v=ids.map(id=>G.items.find(x=>x.id===id)).filter(x=>x?.embeddable&&x.spoilerLevel!==2).sort((a,b)=>(b.languageCode===T.lang)-(a.languageCode===T.lang))[0];
 return v?`<a class="ev-watch" data-gallery-link="${esc(v.id)}" href="/${T.lang}/listening/?clip=${encodeURIComponent(v.id)}"><i aria-hidden="true"></i><span>${T.t('לצפות בביצוע','Watch a performance')}<small>${T.h(v.shortLabel||v.title)}</small></span></a>`:''}
const light=(s,n,T)=>{const c=T.cast(s),lead=c[0]||(T.crowd(s)?'crowd':'none');return `<li class="ev-song c-${lead}" data-ev-song="${esc(s.id)}"><a href="${esc(T.href(s))}" ${T.open?'data-score-song':'data-songbook-stop'}="${esc(s.id)}"${s.id===now?' aria-current="true"':''} draggable="false"><i class="ev-lamp" aria-hidden="true"></i><span class="ev-no">${n}</span> <b class="ev-name">${T.h(T.title(s))}</b><span class="ev-chain" aria-hidden="true">${(T.open?c:c.slice(0,1)).map(id=>`<span data-ev-face="${id}">${face(id)}</span>`).join('')}${T.crowd(s)?`<span class="ev-many">${CROWD}</span>`:''}</span>${names(s,T)?`<span class="ev-sr">. ${esc(names(s,T))}</span>`:''}</a></li>`};
function card(s,T){const n=T.songs.indexOf(s)+1,title=T.title(s),first=n===1,who=names(s,T),en=title.en!==title[T.lang]&&T.lang==='he'?title.en:'';
 return `<p class="ev-where">${T.act(s)} · ${T.t('שיר','Song')} <bdi>${n}</bdi> ${T.t('מתוך','of')} <bdi>${T.songs.length}</bdi></p><h3 dir="auto"${first?' id="first-scene-title"':''}>${T.h(title)}</h3>${en?`<p class="ev-en" lang="en" dir="ltr">${esc(en)}</p>`:''}${who?`<p class="ev-who">${esc(who)}</p>`:''}
  ${first?`<div class="journey-first-scene"><p>${T.h(s.summary)}</p><p class="first-scene-question">${T.h(s.question)}</p></div>`:`<p class="ev-note">${T.t('מה קורה בסצנה? זה נפתח עם הסיפור המלא.','What happens in the scene opens with the full story.')}</p>`}
  <div class="ev-go"><a class="ev-open" data-ev-open="${esc(s.id)}" href="${esc(T.href(s))}">${T.t('לפתוח את הסצנה','Open the scene')}<small>${T.t('כולל עלילה עד הסוף','Includes the plot to the end')}</small></a>${watch(s,T)}</div>`}
const spot=(s,T)=>{const c=T.cast(s);return c.length?`<span class="ev-cast n-${c.length}">${c.map(fig).join('')}</span>`:`<b class="ev-gobo">${T.songs.indexOf(s)+1}</b>`};
function asked(T){let id='';try{id=(new URLSearchParams(window.location?.search||'').get('focus')||'').replace(/^song:/,'')}catch{}return T.songs.some(s=>s.id===id)?id:''}

Piece('evening-line',{
 html(ctx){const T=tool(ctx);if(!T.songs.length)return '';now=asked(T)||T.songs[0].id;who='';const s=T.songs.find(x=>x.id===now),act=n=>{const list=T.songs.filter(x=>x.act===n);return `<div class="ev-act" style="--n:${list.length}"><h3>${T.act(list[0])}</h3><ol start="${T.songs.indexOf(list[0])+1}">${list.map(x=>light(x,T.songs.indexOf(x)+1,T)).join('')}</ol></div>`};
  return `<section class="ev${T.open?' is-story':''}" id="evening-line" tabindex="-1" aria-labelledby="songbook-title"><header class="ev-head"><div><h2 id="songbook-title">${T.t('ערב שלם, שיר אחר שיר','The whole evening, song by song')}</h2><p>${T.open?T.t('מתחת לכל אור תלויים מי שעל הבמה. ככל שהשורה ארוכה יותר, הבמה מלאה יותר.','Everyone on stage hangs under each light. The longer the row, the fuller the stage.'):T.t('כל אור הוא שיר. גררו לאורך השורה או לחצו על אור.','Every light is a song. Drag along the row or press a light.')}</p></div>
  <div class="ev-faces" role="group" aria-label="${T.t('להדליק רק את השירים של דמות אחת','Light only one character’s songs')}"><button type="button" data-ev-who="" aria-pressed="true">${T.t('כולם','All')}</button>${WHO.filter(id=>T.mine(id).length).map(id=>`<button type="button" class="c-${id}" data-ev-who="${id}" aria-pressed="false" aria-label="${esc(T.people[id])}, ${T.count(T.mine(id).length)}${T.open?'':T.t(' בלי ספוילרים',' without spoilers')}">${face(id)}</button>`).join('')}</div></header>${T.open?'':`<p class="ev-kept">${T.t('כאן דולקים רק השירים שלא מגלים את העלילה. השאר נדלקים כשפותחים את הסיפור המלא.','Only songs that give nothing away are lit here. The rest light up when you open the full story.')}</p>`}
  <nav class="ev-rig" aria-label="${T.t('כל השירים לפי הסדר','Every song in order')}"><div class="ev-row">${act(1)}<p class="ev-break"><span>${T.t('הפסקה','Interval')}</span></p>${act(2)}</div></nav>
  ${T.open?`<p class="ev-note-open">${T.t('לפי רשימת המשתתפים שבכל תחנה באתר. השמות והסדר עשויים להשתנות מהפקה להפקה.','Based on the people listed at each stop on this site. Productions may differ.')}</p>`:`<div class="ev-stage"><i class="ev-floor" aria-hidden="true"></i><div class="ev-spot c-${T.cast(s)[0]||'none'}" aria-hidden="true"><i class="ev-beam"></i><i class="ev-pool"></i><div class="ev-figs">${spot(s,T)}</div></div><div class="ev-side"><div class="ev-card">${card(s,T)}</div><div class="ev-step"><button type="button" data-ev-step="-1"><span aria-hidden="true">${T.t('→','←')}</span> ${T.t('השיר הקודם','Previous song')}</button><button type="button" data-ev-step="1">${T.t('השיר הבא','Next song')} <span aria-hidden="true">${T.t('←','→')}</span></button></div></div></div>`}<p class="ev-sr" role="status"></p></section>`},

 mount(el,ctx){const T=tool(ctx),$=s=>el.querySelector(s),all=s=>[...el.querySelectorAll(s)],rig=$('.ev-rig'),row=$('.ev-row');if(!rig)return;
  const off=new AbortController(),on=(n,t,f,o)=>n.addEventListener(t,f,{signal:off.signal,...o}),rtl=()=>getComputedStyle(el).direction==='rtl',calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.hasAttribute('data-still'),links=all('.ev-song a'),box=new Map(T.songs.map((s,i)=>[s.id,links[i]])),stage=$('.ev-stage'),say=$('.ev > [role=status]');
  let drag=null,held=false,tick=0,late=0,moved=false;
  const song=()=>T.songs.find(s=>s.id===now),lit=s=>!who||T.cast(s).includes(who),rolls=()=>rig.scrollWidth>rig.clientWidth+4,middle=a=>{const b=a.getBoundingClientRect();return b.left+b.width/2};
  function place(smooth){const a=box.get(now);if(rolls()){held=false;const r=rig.getBoundingClientRect();rig.scrollBy({left:middle(a)-r.left-r.width/2,behavior:smooth&&!calm()?'smooth':'instant'})}
   if(!stage)return;const r=stage.getBoundingClientRect(),x=rolls()?r.width/2:middle(a)-r.left,half=Math.min(r.width/2,T.cast(song()).length*95+70),to=Math.max(half,Math.min(r.width-half,x));stage.style.setProperty('--x',x.toFixed(1)+'px');stage.style.setProperty('--lean',(to-x).toFixed(1)+'px');stage.style.setProperty('--skew',(Math.atan2(to-x,$('.ev-beam').offsetHeight||400)*57.296).toFixed(1)+'deg');stage.dataset.side=song().act===1?'1':'2'}
  function show(id,how){const s=T.songs.find(x=>x.id===id);if(!s)return;if(id!==now){now=id;if(stage){$('.ev-card').innerHTML=card(s,T);$('.ev-figs').innerHTML=spot(s,T);$('.ev-spot').className='ev-spot c-'+(T.cast(s)[0]||'none');if(how!=='mute'){clearTimeout(late);late=setTimeout(()=>{say.textContent=`${T.songs.indexOf(s)+1}. ${T.title(s)[T.lang]}. ${names(s,T)}`},450)}}}
   for(const [k,a] of box){if(k===now)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');a.tabIndex=k===now?0:-1}place(how!=='mute'&&how!=='pull');steps()}
  const near=d=>{const list=T.songs.filter(lit),i=T.songs.indexOf(song());return d>0?list.find(s=>T.songs.indexOf(s)>i):list.filter(s=>T.songs.indexOf(s)<i).at(-1)};
  function steps(){for(const b of all('[data-ev-step]'))b.disabled=!near(+b.dataset.evStep)}
  function follow(id){who=id;for(const b of all('[data-ev-who]'))b.setAttribute('aria-pressed',String(b.dataset.evWho===who));for(const s of T.songs)box.get(s.id).parentElement.classList.toggle('is-out',!lit(s));el.firstElementChild.classList.toggle('is-one',!!who);el.firstElementChild.style.setProperty('--who',who?`var(--c-${who})`:'');for(const f of all('[data-ev-face]'))f.classList.toggle('is-who',f.dataset.evFace===who);if(who){const mine=T.songs.filter(lit);say.textContent=`${T.people[who]}, ${T.count(mine.length)}${T.open?'':T.t(' בלי ספוילרים',' without spoilers')}`;if(stage&&!lit(song()))show(mine[0].id,'mute')}steps()}
  on(el,'click',e=>{// The way in goes through the site's own door: the same press that the list of songs always had.
   const go=e.target.closest('[data-ev-open]');if(go){go.dataset.songbookStop=go.dataset.evOpen;return}const a=e.target.closest('.ev-song a');if(a){if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();if(moved){e.stopPropagation();moved=false;return}if(stage){e.stopPropagation();show(a.dataset.songbookStop)}return}
   const f=e.target.closest('[data-ev-who]');if(f)return follow(f.dataset.evWho);const st=e.target.closest('[data-ev-step]');if(st){const s=near(+st.dataset.evStep);if(s)show(s.id);if(st.disabled)all('[data-ev-step]').find(b=>!b.disabled)?.focus()}});
  on(el,'keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey)return;const group=e.target.closest('.ev-rig,.ev-faces');if(!group)return;const d={ArrowRight:rtl()?-1:1,ArrowLeft:rtl()?1:-1}[e.key];
   if(group===rig){const open=T.songs.filter(lit),i=T.songs.findIndex(s=>box.get(s.id)===e.target.closest('a'));if(i<0)return;const to=e.key==='Home'?open[0]:e.key==='End'?open.at(-1):d?(d>0?open.find(s=>T.songs.indexOf(s)>i):open.filter(s=>T.songs.indexOf(s)<i).at(-1)):null;if(!to){if(d)e.preventDefault();return}e.preventDefault();const a=box.get(to.id);if(stage)show(to.id);else for(const b of links)b.tabIndex=b===a?0:-1;a.focus({preventScroll:!rolls()||!!stage})}
   else if(d){const l=all('[data-ev-who]'),n=l[l.indexOf(e.target.closest('button'))+d];if(n){e.preventDefault();n.focus();n.click()}}});
  // Sliding a hand along the row carries the light with it.
  const at=x=>T.songs.reduce((m,s)=>Math.abs(middle(box.get(s.id))-x)<Math.abs(middle(box.get(m.id))-x)?s:m);
  on(rig,'pointerdown',e=>{moved=false;if(e.pointerType==='mouse'&&e.button)return;drag={x:e.clientX,left:rig.scrollLeft,mouse:e.pointerType==='mouse'}});
  on(window,'pointermove',e=>{if(!drag?.mouse)return;if(Math.abs(e.clientX-drag.x)>5)moved=true;if(!moved)return;rig.classList.add('is-held');if(rolls()){held=true;rig.scrollLeft=drag.left-(e.clientX-drag.x)}else if(stage){const s=at(e.clientX);if(s.id!==now&&lit(s))show(s.id,'pull')}},{passive:true});
  for(const t of ['pointerup','pointercancel'])on(window,t,()=>{if(!drag)return;drag=null;rig.classList.remove('is-held');if(moved&&rolls())place(true);setTimeout(()=>{moved=false},0)});
  for(const t of ['touchmove','wheel'])on(rig,t,()=>{held=true},{passive:true});
  on(rig,'scroll',()=>{if(tick||!held||!stage)return;tick=requestAnimationFrame(()=>{tick=0;const r=rig.getBoundingClientRect(),s=at(r.left+r.width/2);if(held&&s.id!==now)show(s.id,'pull')})},{passive:true});
  // While the full story is open, the line follows the stop on the page.
  on(window,'evening:now',e=>{if(!stage)show(e.detail,'mute')});
  const size=new ResizeObserver(()=>place(false));size.observe(row);if(stage)size.observe(stage);
  el.classList.add('is-live');show(asked(T)||now,'mute');
  return ()=>{off.abort();size.disconnect();clearTimeout(late);cancelAnimationFrame(tick)}}
});
})();
