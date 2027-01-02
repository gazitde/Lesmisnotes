// Anniversary concerts: one stage, five evenings. Names and roles come from the site's own records
// (special-events-data.js and the credits in extras.js); test/piece-evenings.test.cjs checks every one of them.
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ROLES={valjean:['ולז׳אן','Valjean'],javert:['ז׳אבר','Javert'],fantine:['פנטין','Fantine'],eponine:['אפונין','Éponine'],marius:['מריוס','Marius'],cosette:['קוזט','Cosette'],enjolras:['אנז׳ולרא','Enjolras'],thenardiers:['בני הזוג תנרדייה','the Thénardiers']};
const SIZE={valjean:[232,480],javert:[208,480],fantine:[188,480],eponine:[147,480],marius:[178,480],cosette:[222,480],enjolras:[190,480],thenardiers:[314,480]};
const LINE=['fantine','eponine','javert','valjean','cosette','marius','enjolras','thenardiers'];
const CAST={
 'concert-1995':{valjean:['קולם וילקינסון','Colm Wilkinson'],javert:['פיליפ קוואסט','Philip Quast'],fantine:['רותי הנשל','Ruthie Henshall'],eponine:['ליה סלונגה','Lea Salonga'],marius:['מייקל בול','Michael Ball'],cosette:['ג׳ודי קון','Judy Kuhn'],enjolras:['מייקל מגווייר','Michael Maguire'],thenardiers:['אלן ארמסטרונג וג׳ני גאלוויי','Alun Armstrong and Jenny Galloway']},
 'concert-2010':{valjean:['אלפי בו','Alfie Boe'],javert:['נורם לואיס','Norm Lewis'],fantine:['ליה סלונגה','Lea Salonga'],eponine:['סמנתה בארקס','Samantha Barks'],marius:['ניק ג׳ונאס','Nick Jonas'],cosette:['קייטי הול','Katie Hall'],enjolras:['רמין קרימלו','Ramin Karimloo'],thenardiers:['מאט לוקאס וג׳ני גאלוויי','Matt Lucas and Jenny Galloway']},
 'concert-2019':{valjean:['אלפי בו','Alfie Boe'],javert:['מייקל בול','Michael Ball'],fantine:['קארי הופ פלטשר','Carrie Hope Fletcher'],eponine:['שאן אקו','Shan Ako'],marius:['רוב האוצ׳ן','Rob Houchen'],enjolras:['בראדלי ג׳יידן','Bradley Jaden'],thenardiers:['מאט לוקאס','Matt Lucas']},
 'album-2026':{valjean:['קיליאן דונלי','Killian Donnelly'],javert:['בראדלי ג׳יידן','Bradley Jaden'],fantine:['קייטי הול','Katie Hall'],eponine:['שאן אקו','Shan Ako'],marius:['ג׳אק יארו','Jac Yarrow'],cosette:['ביאטריס פני־טורה','Beatrice Penny-Touré'],enjolras:['ג׳יימס ד׳ גיש','James D. Gish'],thenardiers:['אדם גילן ומרינה פריור','Adam Gillen and Marina Prior']}
};
// The gala had guests, not roles: each one stands beside the role they had sung before. [puppet, name, when, roles]
const GUESTS=[
 ['fantine',['פטי לופון','Patti LuPone'],['פנטין הראשונה בלונדון','London’s first Fantine'],['fantine']],
 ['eponine',['פרנסס ראפל','Frances Ruffelle'],['אפונין ב־1985','Éponine in 1985'],['eponine']],
 ['marius',['מייקל בול','Michael Ball'],['מריוס ב־1985 וב־1995, ז׳אבר ב־2019','Marius in 1985 and 1995, Javert in 2019'],['marius','javert']],
 ['valjean',['אלפי בו','Alfie Boe'],['ולז׳אן ב־2010 וב־2019','Valjean in 2010 and 2019'],['valjean']],
 ['eponine',['סמנתה בארקס','Samantha Barks'],['אפונין ב־2010','Éponine in 2010'],['eponine']],
 ['fantine',['קארי הופ פלטשר','Carrie Hope Fletcher'],['פנטין ב־2019','Fantine in 2019'],['fantine']],
 ['thenardiers',['מאט לוקאס','Matt Lucas'],['תנרדייה ב־2010 וב־2019','Thénardier in 2010 and 2019'],['thenardiers']]
];
// How many stand behind them, and the words for it.
const CROWD={
 'concert-1995':[200,['מאחור: מקהלה של 200 זמרים','Behind them: a chorus of 200']],
 'concert-2010':[500,['מאחור: יותר מ־500 אמנים ונגנים','Behind them: more than 500 artists and musicians']],
 'concert-2019':[65,['על הבמה: יותר מ־65 משתתפים','On stage: a company of more than 65']],
 'gala-2025':[100,['אורחי הסיום. כל בובה היא תפקיד שהם שרו פעם','Guests in the finale. Each puppet is a role they once sang']],
 'album-2026':[43,['43 רצועות, כשעתיים וחצי של מוזיקה','43 tracks, about two and a half hours of music']]
};
const CHOIR=['courfeyrac','fauchelevent','grantaire','magloire','montparnasse','gervais','gillenormand'];
const ask=(who,T)=>T.t(['fantine','eponine','cosette'].includes(who)?'מי שרה את':'מי שר את','Who sang');
let event='concert-1995',role='valjean',picked={},listed='';

const tool=ctx=>{const i=ctx.lang==='he'?0:1,t=(he,en)=>i?en:he,h=v=>esc(typeof v==='object'&&v?v[ctx.lang]:v),x=p=>esc(p[i]);return {i,t,h,x}};
const fig=(id,big)=>`<img src="/assets/cast/${id}-s.webp" srcset="/assets/cast/${id}-s.webp ${SIZE[id][0]}w, /assets/cast/${id}.webp ${Math.round(SIZE[id][0]*2.13)}w" sizes="${big?`(max-width:760px) ${Math.round(SIZE[id][0]*.34)}px, ${Math.round(SIZE[id][0]*.74)}px`:'110px'}" width="${SIZE[id][0]}" height="${SIZE[id][1]}" alt="" loading="lazy" decoding="async">`;
const MIC='<svg class="ev-mic" viewBox="0 0 24 300" aria-hidden="true"><path d="M12 28V288M2 294h20" stroke="#11181f" stroke-width="5"/><path d="M12 28V288M3 293h18" stroke="#aab4bd" stroke-width="1.8"/><rect x="4" y="1" width="16" height="30" rx="8" fill="#2b343d" stroke="#aab4bd" stroke-width="1.2"/><path d="M6 9h12M6 15h12M6 21h12" stroke="#8d99a4" stroke-width="1.2"/></svg>';
// Who sang this role on this evening, or '' where the site has no name.
function singer(id,who,T){if(id==='gala-2025'){const g=GUESTS.filter(g=>g[3].includes(who));return g.length?`<i>${T.t('בסיום:','In the finale:')}</i> ${g.map(g=>T.x(g[1])).join(', ')}`:''}const n=CAST[id]?.[who];return n?T.x(n):''}
const nobody=T=>`<span aria-hidden="true">·</span><span class="ev-sr">${T.t('אין לנו שם','no name on record')}</span>`;
const standing=id=>id==='gala-2025'?GUESTS.map(g=>({who:g[0],name:g[1],note:g[2],roles:g[3]})):LINE.filter(r=>CAST[id][r]).map(r=>({who:r,name:CAST[id][r],note:ROLES[r],roles:[r]}));
const cast=(id,who,T)=>standing(id).map((p,n)=>`<li class="is-${p.who}" style="--n:${n}"><button type="button" data-ev-role="${p.who}" aria-pressed="${p.roles.includes(who)}"><span class="ev-cone" aria-hidden="true"></span><span class="ev-figure">${fig(p.who,true)}${MIC}</span><span class="ev-name"><b>${T.x(p.name)}</b> <small>${T.x(p.note)}</small></span></button></li>`).join('');
const years=(events,id,who,T)=>events.map(e=>`<li><a href="#${esc(e.id)}" data-ev-year="${esc(e.id)}"${e.id===id?' aria-current="true"':''}><b>${esc(e.year)}</b> <span>${singer(e.id,who,T)||nobody(T)}</span></a></li>`).join('');
const where=(e,T)=>`<b>${T.h(e.date)}</b><span>${T.x(CROWD[e.id][1])}</span>`;
const story=(e,T)=>`<article class="special-event" id="${esc(e.id)}" tabindex="-1"><header><span class="special-event-year" aria-hidden="true">${esc(e.year)}</span><h2>${T.h(e.title)}</h2><p class="special-event-date">${T.h(e.date)}</p><p class="ev-format">${T.h(e.format)}</p></header><div class="special-event-body">${e.paragraphs.map(p=>`<p>${T.h(p)}</p>`).join('')}<details class="special-event-cast"><summary>${T.t('מי שר מה','Who sang what')}</summary><p>${T.h(e.cast)}</p></details></div><div class="special-event-links"><h3>${T.t('לצפות, להקשיב ולקרוא','Watch, listen and read')}</h3><ul>${e.links.map(l=>`<li><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${T.h(l.label)} <span aria-hidden="true">↗</span><span class="ev-sr">${T.t(' (נפתח בלשונית חדשה)',' (opens in a new tab)')}</span></a></li>`).join('')}</ul></div></article>`;

// The classic view: evening by evening, who sang what. All five stories stay open under it.
function list(ctx,c={}){const T=tool(ctx),{t,x}=T,V=window.ViewBar,events=ctx.R.specialEvents||[];
 return `<h2>${t('מי שר מה, ערב אחר ערב','Who sang what, evening by evening')}</h2>${V.chips('year',t('ערב','Evening'),[['',t('כל הערבים','Every evening')],...events.map(e=>[e.id,esc(e.year)])],c.year||'')}${V.pick('role',t('תפקיד','Role'),[['',t('כל התפקידים','Every role')],...Object.keys(ROLES).map(r=>[r,x(ROLES[r])])],c.role||'')}${events.map(e=>`<section data-group><h3>${esc(e.year)} · ${T.h(e.title)}</h3><p>${T.h(e.date)}<br>${x(CROWD[e.id][1])}</p><table class="classic-table"><thead><tr><th scope="col">${t('מי שר','Who sang')}</th><th scope="col">${t('תפקיד','Role')}</th></tr></thead><tbody>${standing(e.id).map(p=>`<tr data-row data-year="${esc(e.id)}" data-role="${p.roles.join(' ')}"><th scope="row">${x(p.name)}</th><td>${x(p.note)}</td></tr>`).join('')}</tbody></table><p class="classic-go"><a href="#${esc(e.id)}">${t('לסיפור הערב ולקישורים','The story of the evening, with its links')}</a></p></section>`).join('')}`}

Piece('evenings',{list,
 html(ctx){const T=tool(ctx),events=ctx.R.specialEvents||[],first=events[0];if(!first)return '';const id=CAST[event]||event==='gala-2025'?event:first.id,now=events.find(e=>e.id===id)||first;
  return `<section class="ev" data-evening="${esc(now.id)}" aria-labelledby="ev-title"><div class="ev-lights" aria-hidden="true">${events.map(e=>`<i data-light="${esc(e.id)}"></i>`).join('')}</div><canvas class="ev-crowd" aria-hidden="true"></canvas><div class="ev-floor" aria-hidden="true"></div>
  <h2 id="ev-title"><span data-ev-ask>${ask(role,T)}</span> <span data-ev-who>${T.x(ROLES[role])}</span>?</h2>
  <nav class="ev-years" aria-label="${T.t('חמשת הערבים','The five evenings')}"><ol>${years(events,now.id,role,T)}</ol></nav>
  <div class="ev-stage"><ul class="ev-cast" aria-label="${T.t('מי עומד על הבמה. בחרו תפקיד','On stage. Choose a role')}">${cast(now.id,role,T)}</ul><div class="ev-encore" hidden></div></div>
  <div class="ev-foot"><p class="ev-where">${where(now,T)}</p><button type="button" class="ev-encore-go" data-ev-encore${now.id==='concert-1995'?'':' hidden'}>${T.t('להדרן עם 17 ולז׳אנים','To the encore with 17 Valjeans')}</button></div><p class="ev-sr" role="status"></p></section>${window.ViewBar.html({lang:ctx.lang,how:['בחרו שנה כדי לראות מי עמד על הבמה באותו ערב. לחצו על מישהו מהם כדי לראות מי שר את אותו תפקיד בשאר הערבים.','Choose a year to see who stood on stage that evening. Press one of them to see who sang the same role on the other evenings.']})}
  <div class="wrap ev-stories">${events.map(e=>story(e,T)).join('')}</div>`},

 mount(el,ctx){const T=tool(ctx),events=ctx.R.specialEvents||[],$=s=>el.querySelector(s),hall=$('.ev');if(!hall)return;
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.hasAttribute('data-still');
  const say=$('[role=status]'),encore=$('.ev-encore'),go=$('[data-ev-encore]'),castBox=$('.ev-cast'),off=new AbortController(),on=(n,t,f,o)=>n.addEventListener(t,f,{signal:off.signal,...o});
  let timers=[],drawn='',seen=false,sprites=null;
  const wanted=()=>{const f=new URLSearchParams(location.search).get('focus')||'',id=f.startsWith('event:')?f.slice(6):location.hash.slice(1);return events.some(e=>e.id===id)?id:''};
  // One story is open. The others stay findable with the browser's own search.
  function stories(){const only=window.ViewBar.on()?listed:event;for(const a of el.querySelectorAll('.special-event'))if(!only||a.id===only)a.removeAttribute('hidden');else a.setAttribute('hidden','until-found')}
  function names(){$('[data-ev-ask]').textContent=ask(role,T);$('[data-ev-who]').textContent=ROLES[role][T.i];for(const a of el.querySelectorAll('[data-ev-year]')){a.lastElementChild.innerHTML=singer(a.dataset.evYear,role,T)||nobody(T);if(a.dataset.evYear===event)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}}
  function follow(who){role=who;const people=standing(event);[...castBox.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',String(people[i].roles.includes(role))));names()}
  function show(id,quiet){endEncore();event=id;const e=events.find(e=>e.id===id);hall.dataset.evening=id;castBox.innerHTML=cast(id,role,T);hall.classList.remove('is-new');void hall.offsetWidth;hall.classList.add('is-new');$('.ev-where').innerHTML=where(e,T);go.hidden=id!=='concert-1995';names();stories();crowd();if(!quiet)say.textContent=`${e.year}: ${e.title[ctx.lang]}`}
  // 17 lights, one after the other.
  function endEncore(){timers.forEach(clearTimeout);timers=[];if(encore.hidden)return;encore.hidden=true;encore.innerHTML='';castBox.hidden=false;hall.classList.remove('is-encore');go.textContent=T.t('להדרן עם 17 ולז׳אנים','To the encore with 17 Valjeans');$('.ev-where').innerHTML=where(events.find(e=>e.id===event),T)}
  function startEncore(){hall.classList.add('is-encore');castBox.hidden=true;encore.hidden=false;encore.innerHTML=`<b class="ev-count" aria-hidden="true">0</b><ol aria-hidden="true">${Array.from({length:17},(_,i)=>`<li style="--y:${Math.round(Math.pow(i<9?i-4:i-12.5,2)*-1.6)}px"><span class="ev-cone"></span>${fig('valjean')}</li>`).join('')}</ol>`;go.textContent=T.t('בחזרה לצוות הערב','Back to the evening’s cast');const text=T.t('שבעה־עשר שחקנים ששיחקו את ולז׳אן ברחבי העולם. כל אחד שר בשפה שלו.','Seventeen performers who had played Valjean around the world. Each sang in his own language.');$('.ev-where').innerHTML=`<b>${esc(text)}</b>`;
   const lights=[...encore.querySelectorAll('li')],n=encore.querySelector('b'),light=i=>{lights[i].classList.add('on');n.textContent=i+1;if(i===16){hall.classList.add('is-full');say.textContent=text}};hall.classList.remove('is-full');
   if(calm())lights.forEach((_,i)=>light(i));else lights.forEach((_,i)=>timers.push(setTimeout(light,500+i*300-i*i*4,i)))}
  on(el,'click',e=>{const y=e.target.closest('[data-ev-year]');if(y){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();picked={year:y.dataset.evYear};show(y.dataset.evYear);return}const r=e.target.closest('[data-ev-role]');if(r){picked={role:r.dataset.evRole};follow(r.dataset.evRole);return}if(e.target.closest('[data-ev-encore]'))encore.hidden?startEncore():endEncore()});
  on(el,'keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d||e.altKey||e.metaKey||e.ctrlKey)return;const list=[...(e.target.closest('.ev-years,.ev-cast')?.querySelectorAll('a,button')||[])],i=list.indexOf(e.target.closest('a,button'));if(i<0)return;const next=list[i+(getComputedStyle(el).direction==='rtl'?-d:d)];if(!next)return;e.preventDefault();next.focus();if(next.dataset.evYear)show(next.dataset.evYear)});
  // A finger across the stage moves to the next evening.
  let sx=0,sy=0;on(hall,'touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});on(hall,'touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)<70||Math.abs(dy)>50)return;const i=events.findIndex(x=>x.id===event)+((dx>0)===(getComputedStyle(el).direction==='rtl')?1:-1);if(events[i])show(events[i].id)},{passive:true});
  for(const a of el.querySelectorAll('.special-event'))on(a,'beforematch',()=>show(a.id,true));
  on(window,'hashchange',()=>{const id=wanted();if(id&&id!==event){show(id,true);document.getElementById(id)?.scrollIntoView({block:'start'})}});

  // The people behind: as many as the evening had, drawn from the other puppets in the dark.
  const canvas=$('.ev-crowd');
  function sprite(im){const w=108,hh=Math.round(w*im.height/im.width*.62),c=document.createElement('canvas');c.width=w;c.height=hh;const g=c.getContext('2d');g.drawImage(im,0,0,im.width,im.height*.62,0,0,w,hh);g.globalCompositeOperation='source-atop';const s=g.createLinearGradient(0,0,0,hh);s.addColorStop(0,'#0b0f168c');s.addColorStop(.5,'#0b0f16c4');s.addColorStop(1,'#0b0f16');g.fillStyle=s;g.fillRect(0,0,w,hh);return c}
  async function load(){if(!sprites)sprites=Promise.all(CHOIR.map(id=>new Promise(ok=>{const im=new Image();im.onload=()=>ok(sprite(im));im.onerror=()=>ok(null);im.src=`/assets/cast/${id}-s.webp`}))).then(l=>l.filter(Boolean));return sprites}
  async function crowd(){if(!seen)return;const box=canvas.getBoundingClientRect(),W=Math.round(box.width),H=Math.round(box.height),key=event+W+'x'+H;if(key===drawn||!W||!H)return;const art=await load();if(!canvas.isConnected||!art.length)return;drawn=key;const dpr=Math.min(2,devicePixelRatio||1),g=canvas.getContext('2d');canvas.width=W*dpr;canvas.height=H*dpr;g.scale(dpr,dpr);g.clearRect(0,0,W,H);canvas.classList.remove('on');
   const n=CROWD[event][0];if(event==='album-2026'){const gap=W/n;for(let i=0;i<n;i++){const a=.34+.3*Math.sin(i*1.7)+.26*Math.sin(i*.61+1),bh=Math.max(.1,Math.abs(a))*H*.72,y=H*.52-bh/2,s=g.createLinearGradient(0,y,0,y+bh);s.addColorStop(0,'#78e8c400');s.addColorStop(.5,'#78e8c48c');s.addColorStop(1,'#78e8c400');g.fillStyle=s;g.beginPath();g.roundRect(i*gap+gap*.3,y,gap*.4,bh,gap*.2);g.fill()}}
   else{const rows=Math.ceil(n/Math.max(Math.sqrt(n*W/H/1.5),Math.min(n/3,W/84))),per=Math.ceil(n/rows);let left=n;for(let r=0;r<rows;r++){const many=Math.min(per,left),d=(r+1)/rows,step=W*1.04/per,size=step*(1.5+.35*d)*(n>300?1.12:n<99?.9:1),base=H*((n<99?.3:.18)+(n<99?.42:.64)*r/(rows-1||1));left-=many;for(let i=0;i<many;i++){const u=(i+.5-many/2+(r%2?.25:-.25))*step,im=art[(i*3+r*5+(i*i+r)%4)%art.length],w=size,hh=w*im.height/im.width,y=base-hh*.3+Math.pow(u/(W/2),2)*-H*.1+((i*7+r*3)%5-2)*size*.02;if((i+r)%3){g.drawImage(im,W/2+u-w/2,y,w,hh)}else{g.save();g.translate(W/2+u+w/2,y);g.scale(-1,1);g.drawImage(im,0,0,w,hh);g.restore()}}}}
   requestAnimationFrame(()=>canvas.classList.add('on'))}
  const eye=new IntersectionObserver(l=>{if(l[0].isIntersecting){seen=true;crowd()}},{rootMargin:'200px'}),grow=new ResizeObserver(()=>crowd());eye.observe(hall);grow.observe(canvas);
  el.classList.add('is-live');const id=wanted();if(id&&id!==event)show(id,true);else stories();
  const bar=window.ViewBar.mount(el,{stage:hall,get:()=>picked,set:c=>{picked=c;if(c.role)follow(c.role);if(c.year&&c.year!==event)show(c.year,true);stories()},classic(room,c){endEncore();room.innerHTML=list(ctx,c);const got=window.ViewBar.sift(room,null,g=>{listed=g.year;stories()});return {get:()=>({year:got.year,role:got.role})}}});
  if(id){const a=document.getElementById(id);if(a&&document.activeElement!==a){a.focus({preventScroll:true});a.scrollIntoView({block:'start',behavior:'instant'})}}
  return ()=>{bar();off.abort();eye.disconnect();grow.disconnect();timers.forEach(clearTimeout)}}
});
})();
