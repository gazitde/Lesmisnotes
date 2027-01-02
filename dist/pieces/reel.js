// On screen: ten adaptations on one strip of film, and who played whom in each.
// Names and roles come from the site's own records (research.js, extras.js); test/piece-reel.test.cjs checks every one.
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ROLES={valjean:['ולז׳אן','Valjean'],javert:['ז׳אבר','Javert'],fantine:['פנטין','Fantine'],cosette:['קוזט','Cosette'],marius:['מריוס','Marius'],eponine:['אפונין','Éponine'],enjolras:['אנז׳ולרא','Enjolras'],thenardiers:['בני הזוג תנרדייה','the Thénardiers']};
const SIZE={valjean:[232,480],javert:[208,480],fantine:[188,480],eponine:[147,480],marius:[178,480],cosette:[222,480],enjolras:[190,480],thenardiers:[314,480]};
// set: the scenery behind the puppets. as: how the picture looks. with: leads whose roles the site's records do not name.
const FILMS={
 'screen-1934':{set:'night',as:'bw',cast:{valjean:['הארי בור','Harry Baur'],javert:['שארל ואנל','Charles Vanel']}},
 'screen-1935':{set:'bridge',as:'bw warm',cast:{valjean:['פרדריק מארץ׳','Fredric March'],javert:['צ׳ארלס לוטון','Charles Laughton']}},
 'screen-1958':{set:'inn',as:'early',cast:{valjean:['ז׳אן גאבן','Jean Gabin'],javert:['ברנאר בלייה','Bernard Blier'],thenardiers:['בורביל','Bourvil']}},
 'screen-1978':{set:'study',as:'tube',cast:{valjean:['ריצ׳רד ג׳ורדן','Richard Jordan'],javert:['אנתוני פרקינס','Anthony Perkins']}},
 'screen-1998':{set:'garden',as:'film',cast:{},with:['ליאם ניסן וג׳פרי ראש','Liam Neeson and Geoffrey Rush']},
 'screen-2000':{set:'inn',as:'tube late',cast:{},with:['ז׳ראר דפרדייה וג׳ון מלקוביץ׳','Gérard Depardieu and John Malkovich']},
 'screen-2010-concert':{set:'theatre',as:'concert',cast:{valjean:['אלפי בו','Alfie Boe'],javert:['נורם לואיס','Norm Lewis'],fantine:['ליה סלונגה','Lea Salonga'],cosette:['קייטי הול','Katie Hall'],marius:['ניק ג׳ונאס','Nick Jonas'],eponine:['סמנתה בארקס','Samantha Barks'],enjolras:['רמין קרימלו','Ramin Karimloo'],thenardiers:['מאט לוקאס וג׳ני גאלוויי','Matt Lucas and Jenny Galloway']}},
 'screen-2012':{set:'barricade',as:'wide',cast:{valjean:['יו ג׳קמן','Hugh Jackman'],javert:['ראסל קרואו','Russell Crowe'],fantine:['אן האת׳וויי','Anne Hathaway'],cosette:['אמנדה סייפריד','Amanda Seyfried'],marius:['אדי רדמיין','Eddie Redmayne'],eponine:['סמנתה בארקס','Samantha Barks'],enjolras:['ארון טבייט','Aaron Tveit'],thenardiers:['סשה ברון כהן והלנה בונהם קרטר','Sacha Baron Cohen and Helena Bonham Carter']}},
 'screen-2018':{set:'night',as:'panel',cast:{valjean:['דומיניק וסט','Dominic West'],javert:['דייוויד אוילואו','David Oyelowo'],fantine:['לילי קולינס','Lily Collins']}},
 'screen-2026':{set:'bridge',as:'wide new',cast:{valjean:['ונסן לנדון','Vincent Lindon'],javert:['טאהר רחים','Tahar Rahim']}}
};
// An adaptation added to the collection later still gets its place on the strip.
const film=id=>FILMS[id]||{set:'theatre',as:'film',cast:{}};
const LINE=['fantine','eponine','valjean','javert','cosette','marius','enjolras','thenardiers'],START='screen-2012';
const FEMALE=['fantine','eponine','cosette'];
let now=START,role='valjean',picked='';

const tool=ctx=>{const i=ctx.lang==='he'?0:1,t=(he,en)=>i?en:he,h=v=>esc(typeof v==='object'&&v?v[ctx.lang]:v),x=p=>esc(p[i]);return {i,t,h,x,lang:ctx.lang,ctx}};
const fig=(id,sizes)=>`<img src="/assets/cast/${id}-s.webp" srcset="/assets/cast/${id}-s.webp ${SIZE[id][0]}w, /assets/cast/${id}.webp ${Math.round(SIZE[id][0]*2.13)}w" sizes="${sizes}" width="${SIZE[id][0]}" height="${SIZE[id][1]}" alt="" loading="lazy" decoding="async">`;
const tab=T=>`<span aria-hidden="true">↗</span><span class="rl-sr">${T.t(' (נפתח בלשונית חדשה)',' (opens in a new tab)')}</span>`;
const ask=(who,T)=>T.t(FEMALE.includes(who)?'מי שיחקה את':'מי שיחק את','Who played');
const isLead=who=>who==='valjean'||who==='javert';
function player(id,who,T){const f=film(id),n=f.cast[who];return n?T.x(n):f.with&&isLead(who)?`${T.t('עם','With')} ${T.x(f.with)}`:''}
// The picture on the screen: the scenery, the people whose names we have, in the light of its time.
function picture(id,T){const f=film(id),people=LINE.filter(r=>f.with?isLead(r):f.cast[r]);
 return `<div class="rl-film as-${f.as.replace(' ',' as-')}" style="--many:${people.length}"><img class="rl-set" src="/assets/sets/${f.set}-t.webp" srcset="/assets/sets/${f.set}-t.webp 880w, /assets/sets/${f.set}.webp 1760w" sizes="(max-width:900px) 100vw, 1000px" width="1760" height="992" alt="" loading="lazy" decoding="async"><ul aria-label="${T.t('מי על המסך. בחרו תפקיד','On screen. Choose a role')}">${people.map(r=>`<li class="is-${r}"><button type="button" data-rl-role="${r}" aria-pressed="${r===role}"><span class="rl-figure">${fig(r,'(max-width:900px) 90px, 230px')}</span><span class="rl-name">${f.with?'':`<b>${T.x(f.cast[r])}</b> `}<small>${T.x(ROLES[r])}</small></span></button></li>`).join('')}</ul></div>${f.with?`<p class="rl-with">${T.t('עם','With')} ${T.x(f.with)}</p>`:''}`}
const credit=(id,T)=>{const n=player(id,role,T);return film(id).with?'':n?`<b>${n}</b> ${T.x(ROLES[role])}`:`${T.t('אין לנו שם של','No name on record for')} ${T.x(ROLES[role])}`};
const frame=(s,T)=>{const f=film(s.id),n=player(s.id,role,T);return `<li><a href="#${esc(s.id)}" data-rl-film="${esc(s.id)}"${s.id===now?' aria-current="true"':''} draggable="false"><span class="rl-cell as-${f.as.replace(' ',' as-')}${n?'':' is-empty'}"><img class="rl-set" src="/assets/sets/${f.set}-t.webp" width="880" height="496" alt="" loading="lazy" decoding="async" draggable="false"><span data-rl-puppet>${fig(role,'70px')}</span></span><b class="rl-year">${esc(s.year)}</b> <span class="rl-who">${n||`<span class="rl-sr">${T.t('אין לנו שם','no name on record')}</span>`}</span></a></li>`};
function links(ids,T){const m=new Map([...(T.ctx.R.sources||[])].map(s=>[s.id,s]));return [...new Set(ids||[])].map(i=>m.get(i)).filter(Boolean).map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${T.h(s.label)} ${tab(T)}</a>`).join('')}
function card(s,T){const R=T.ctx.R,fam=R.screenFamilies.families.find(f=>f.id===R.screenFamilyMap[s.id]),trailer=s.trailerId&&R.trailers.items.find(x=>x.youtubeId===s.trailerId),out=(url,label)=>`<a class="rl-watch" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ${tab(T)}</a>`;
 return `<article class="screen-card" id="${esc(s.id)}" tabindex="-1"><p class="rl-base"><b>${esc(s.year)}</b><span class="screen-family">${T.h(fam?.label)}</span></p><h3>${T.h(s.title)}</h3><p class="format">${T.h(s.format)}</p><p>${T.h(s.summary)}</p><p class="lens"><b>${T.t('למה לשים לב','What to watch for')}</b> ${T.h(s.lens)}</p>${s.filmOnlyNote?`<aside class="screen-film-note"><h4>${T.h(s.filmOnlyNote.title)}</h4><p>${T.h(s.filmOnlyNote.body)}</p></aside>`:''}${s.watchUrl?`<p class="screen-watch">${out(s.watchUrl,T.t('לעמוד הצפייה הרשמי','Official viewing page'))} <small>${T.h(s.watchNote)}</small></p>`:''}${trailer?`<p class="screen-watch">${out(trailer.url,T.t('הטריילר הרשמי · STUDIOCANAL','Official trailer · STUDIOCANAL'))}</p>`:''}<details class="source-disclosure"><summary>${T.t('מקורות','Sources')}</summary><div class="source-links">${links([...s.sourceIds,...(s.filmOnlyNote?.sourceIds||[])],T)}</div></details></article>`}

// The classic view: year by year, with every name we have. The cards stay open under it.
function list(ctx,c={}){const T=tool(ctx),{t,h}=T,V=window.ViewBar,R=ctx.R,kind=s=>R.screenFamilyMap[s.id];
 return `<h2>${t('הגרסאות לפי שנה','By year')}</h2>${V.chips('kind',t('מאיפה זה בא','Where it comes from'),[['',t('הכול','All')],...R.screenFamilies.families.map(f=>[f.id,h(f.label)])],'')}${V.pick('role',t('לפי תפקיד','By role'),[['',t('כל התפקידים','Every role')],...Object.keys(ROLES).map(r=>[r,T.x(ROLES[r])])],c.role||'')}<ul class="classic-list">${R.adaptations.map(s=>{const f=film(s.id),who=Object.keys(ROLES).filter(r=>player(s.id,r,T));return `<li data-row="${s.id}" data-kind="${kind(s)}" data-role="${who.join(' ')}"><b>${esc(s.year)} · ${h(s.title)}</b><small>${h(s.format)}</small><div>${f.with?player(s.id,'valjean',T):who.map(r=>`${T.x(ROLES[r])}: <b>${T.x(f.cast[r])}</b>`).join(' · ')}</div><div class="classic-go"><a href="#${s.id}">${t('לפרטים ולמקורות','Details and sources')}</a></div></li>`}).join('')}</ul>`}
Piece('reel',{list,
 html(ctx){const T=tool(ctx),films=ctx.R.adaptations||[];if(!films.length)return '';if(!films.some(f=>f.id===now))now=films[0].id;
  return `<section class="rl" id="screen-grid" tabindex="-1" aria-labelledby="rl-title"><header class="rl-head"><h2 id="rl-title"><span data-rl-ask>${ask(role,T)}</span> <span data-rl-who>${T.x(ROLES[role])}</span>?</h2><div class="rl-faces" role="group" aria-label="${T.t('בחירת תפקיד','Choose a role')}">${Object.keys(ROLES).map(r=>`<button type="button" data-rl-role="${r}" aria-pressed="${r===role}" aria-label="${T.x(ROLES[r])}"><img src="/assets/cast/${r}-face.webp" width="400" height="400" alt="" loading="lazy" decoding="async"></button>`).join('')}</div></header>
  <div class="rl-screen">${picture(now,T)}</div><p class="rl-credit">${credit(now,T)}</p>
  <div class="rl-film-strip"><nav class="rl-strip" aria-label="${T.t('הגרסאות לפי שנה','The versions by year')}" tabindex="-1"><ol>${films.map(s=>frame(s,T)).join('')}</ol></nav><p class="rl-key">${T.t('צללית: אין לנו שם לתפקיד הזה.','A dark figure: we have no name for that role.')}</p></div>${window.ViewBar.html({lang:T.lang,how:['לחצו על שנה בסרט הצילום כדי לראות את הגרסה ואת הפרטים שלה. לחיצה על פנים למעלה מראה מי שיחק את אותו תפקיד בכל גרסה.','Press a year on the strip of film to see that version and its details. Press a face above to see who played that role in each version.']})}
  <div class="rl-cards">${films.map(s=>card(s,T)).join('')}</div><p class="rl-sr" role="status"></p></section>`},

 mount(el,ctx){const T=tool(ctx),films=ctx.R.adaptations||[],$=s=>el.querySelector(s),all=s=>[...el.querySelectorAll(s)],strip=$('.rl-strip');if(!strip)return;
  const off=new AbortController(),on=(n,t,f,o)=>n.addEventListener(t,f,{signal:off.signal,...o}),rtl=()=>getComputedStyle(el).direction==='rtl',calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.hasAttribute('data-still'),say=$('[role=status]');
  let held=false,tick=0,drag=null,late=0;
  const wanted=()=>{const id=location.hash.slice(1);return films.some(f=>f.id===id)?id:''};
  function cards(){const plain=window.ViewBar.on();for(const a of all('.screen-card'))if(plain?!$(`[data-row="${a.id}"]`)?.hidden:a.id===now)a.removeAttribute('hidden');else a.setAttribute('hidden','until-found')}
  // How far the frame is from the middle of the strip.
  const gap=a=>{const s=strip.getBoundingClientRect(),b=a.getBoundingClientRect();return b.left+b.width/2-s.left-s.width/2};
  function centre(smooth){const a=$(`[data-rl-film="${now}"]`);held=false;strip.scrollBy({left:gap(a),behavior:smooth&&!calm()?'smooth':'instant'})}
  function show(id,how){if(id!==now){now=id;const s=$('.rl-screen');s.innerHTML=picture(now,T);s.classList.remove('is-new');void s.offsetWidth;s.classList.add('is-new');$('.rl-credit').innerHTML=credit(now,T);for(const a of all('[data-rl-film]'))if(a.dataset.rlFilm===now)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');cards();mark();if(how!=='mute'){const f=films.find(f=>f.id===id);clearTimeout(late);late=setTimeout(()=>{say.textContent=`${f.year}. ${f.title[ctx.lang]}`},500)}}if(how!=='pull')centre(how!=='mute')}
  const mark=()=>{for(const r of all('[data-row]'))r.setAttribute('aria-current',r.dataset.row===now)};
  function follow(who){role=who;for(const b of all('[data-rl-role]'))b.setAttribute('aria-pressed',String(b.dataset.rlRole===role));$('[data-rl-ask]').textContent=ask(role,T);$('[data-rl-who]').textContent=ROLES[role][T.i];$('.rl-credit').innerHTML=credit(now,T);for(const a of all('[data-rl-film]')){const n=player(a.dataset.rlFilm,role,T);a.querySelector('[data-rl-puppet]').innerHTML=fig(role,'70px');a.querySelector('.rl-cell').classList.toggle('is-empty',!n);a.querySelector('.rl-who').innerHTML=n||`<span class="rl-sr">${T.t('אין לנו שם','no name on record')}</span>`}}
  on(el,'click',e=>{const a=e.target.closest('[data-rl-film]');if(a){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();if(!drag?.moved)show(a.dataset.rlFilm);return}const r=e.target.closest('[data-rl-role]');if(r)follow(picked=r.dataset.rlRole)});
  on(el,'keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d||e.altKey||e.metaKey||e.ctrlKey)return;const list=[...(e.target.closest('.rl-strip,.rl-faces,.rl-screen')?.querySelectorAll('a,button')||[])],i=list.indexOf(e.target.closest('a,button'));if(i<0)return;const next=list[i+(rtl()?-d:d)];if(!next)return;e.preventDefault();next.focus({preventScroll:true});next.click()});
  // Pulling the film: whatever passes the middle is on the screen.
  for(const t of ['touchmove','wheel'])on(strip,t,()=>{held=true},{passive:true});
  on(strip,'scroll',()=>{if(tick||!held)return;tick=requestAnimationFrame(()=>{tick=0;if(!held)return;const a=all('[data-rl-film]').reduce((m,x)=>Math.abs(gap(x))<Math.abs(gap(m))?x:m);if(a.dataset.rlFilm!==now)show(a.dataset.rlFilm,'pull')})},{passive:true});
  on(strip,'pointerdown',e=>{drag=null;if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,left:strip.scrollLeft,moved:false}});
  on(window,'pointermove',e=>{if(!drag||drag.done)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>6)drag.moved=true;if(drag.moved){held=true;strip.classList.add('is-pulled');strip.scrollLeft=drag.left-dx}});
  on(window,'pointerup',()=>{if(!drag)return;drag.done=true;strip.classList.remove('is-pulled');if(drag.moved){centre(true);setTimeout(()=>{drag=null},0)}else drag=null});
  for(const a of all('.screen-card'))on(a,'beforematch',()=>show(a.id,'mute'));
  // A link to one film lands on the screen above its card, also when the browser itself scrolls to the card.
  const land=id=>{const a=document.getElementById(id),r=$('.rl');if(window.ViewBar.on()){a.removeAttribute('hidden');a.focus({preventScroll:true});a.scrollIntoView({block:'start',behavior:'instant'});return}a.style.scrollMarginTop=Math.max(110,Math.round(a.getBoundingClientRect().top-r.getBoundingClientRect().top)+84)+'px';a.focus({preventScroll:true});r.scrollIntoView({block:'start',behavior:'instant'})};
  on(window,'hashchange',()=>{const id=wanted();if(id){show(id,'mute');land(id)}});
  const wide=new ResizeObserver(()=>centre(false));wide.observe(strip);
  el.classList.add('is-live');const id=wanted();if(id)show(id,'mute');
  const bar=window.ViewBar.mount(el,{stage:['.rl-head','.rl-screen','.rl-credit','.rl-film-strip'].map($),get:()=>({role:picked}),set:c=>{picked=c.role;if(picked)follow(picked);cards();centre(false)},classic(room,c){room.innerHTML=list(ctx,c);const got=window.ViewBar.sift(room,null,cards);room.onclick=e=>{const r=e.target.closest('[data-row]');if(r)show(r.dataset.row,'mute')};return {get:()=>({role:got.role}),ready(){cards();mark()}}}});
  cards();centre(false);
  if(id)land(id);
  return ()=>{bar();off.abort();wide.disconnect();clearTimeout(late);cancelAnimationFrame(tick)}}
});
})();
