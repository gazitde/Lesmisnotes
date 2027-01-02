/* The novel as a year: 365 lights on twelve wires, one for each chapter, coloured by the five parts.
   Without JavaScript every light is a link to its chapter. With it the lights become one slider: touch, drag or use the arrows. */
(()=>{'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LEN=[31,28,31,30,31,30,31,31,30,31,30,31],START=LEN.map((_,m)=>LEN.slice(0,m).reduce((a,b)=>a+b,1));
const HE='ינואר פברואר מרץ אפריל מאי יוני יולי אוגוסט ספטמבר אוקטובר נובמבר דצמבר'.split(' '),EN='January February March April May June July August September October November December'.split(' ');
const WIDE={bishop:205,fantine:188,valjean:232,cosette:222,marius:178,enjolras:190};
const SWAGS=3,sag=i=>{const x=(i+.5)/31*SWAGS%1;return (4*x*(1-x)).toFixed(2)};
const spot=n=>{let m=11;while(START[m]>n)m--;return {m,d:n-START[m]+1}};
const today=()=>{const d=new Date();return !window.__PRERENDER_STATIC&&d.getFullYear()===2027?START[d.getMonth()]+d.getDate()-1:0};
const who=c=>c.part===1?(c.book===1?'bishop':c.book===2?'valjean':'fantine'):['cosette','marius','enjolras','valjean'][c.part-2];
const say=ctx=>{const k=ctx.reader,he=ctx.lang==='he',t=(a,b)=>he?a:b;return {k,he,t,
 date:n=>{const {m,d}=spot(n);return he?`${d} ב${HE[m]}`:`${EN[m]} ${d}`},
 place:c=>t(`חלק ${c.part}, ספר ${c.book}, פרק ${c.chapter}`,`Part ${c.part}, Book ${c.book}, Chapter ${c.chapter}`),
 href:c=>k.href('chapter',c.id,ctx.lang,'','all',undefined,true),
 when:(n,now)=>now&&n===now?t('הפרק של היום','Today’s chapter'):n===1?t('הפרק הראשון','The first chapter'):t(`יום ${n} מתוך 365`,`Day ${n} of 365`),
 title:p=>String(typeof p.title==='object'?p.title[ctx.lang]:p.title).replace(/^[^·]{1,6}·\s*/,''),
 puppet:id=>`src="/assets/cast/${id}-s.webp" srcset="/assets/cast/${id}-s.webp 1x, /assets/cast/${id}.webp 2x" width="${WIDE[id]}" height="480"`}};
function html(ctx){
 const {k,he,t,date,place,href,when,title,puppet}=say(ctx),now=today(),at=now||1,all=k.chapters,c=all[at-1];
 const wire=`<svg viewBox="0 0 300 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0${' q50 20 100 0'.repeat(SWAGS)}"/></svg>`;
 const own=`<a class="btn${he?'':' secondary'}" data-reader-link data-yl="notes" href="${esc(href(c))}">${t('למדריך לפרק','Then open the chapter notes')}<span aria-hidden="true"> ${t('←','→')}</span></a>`,text=`<a class="btn${he?' secondary':''}" data-yl="text" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${t('לפרק עצמו, באנגלית','Read the chapter')} <span aria-hidden="true">↗</span></a>`;
 return `<div class="yl"><section class="yl-room" aria-labelledby="year-today-title">
<div class="yl-day p${c.part}" data-yl="day"><div class="yl-who" aria-hidden="true"><img data-yl="who" ${puppet(who(c))} alt="" loading="lazy" decoding="async"></div>
<p class="yl-date"><b data-yl="date">${date(at)}</b><span data-yl="when">${when(at,now)}</span></p><h2 id="year-today-title" data-yl="place">${place(c)}</h2>
<div class="yl-go">${he?own+text:text+own}</div>
<div class="yl-step" hidden><button type="button" data-yl="prev" aria-label="${t('יום אחד אחורה','One day back')}"><span aria-hidden="true">${t('→','←')}</span></button><button type="button" data-yl="now">${now?t('חזרה להיום','Back to today'):t('לפרק הראשון','First chapter')}</button><button type="button" data-yl="next" aria-label="${t('יום אחד קדימה','One day on')}"><span aria-hidden="true">${t('←','→')}</span></button></div><span class="sr-only" role="status" data-yl="live"></span></div>
<div class="yl-year"><h3>${t('365 אורות, אחד לכל פרק','365 lights, one for each chapter')}</h3><p>${t('גררו או לחצו על אור כדי לראות את היום ואת הפרק שלו. אפשר להצטרף בכל יום.','Drag or press a light to see its day and its chapter. You can join on any day.')}</p>
<div class="yl-sky"><div class="yl-months" role="group" aria-label="${t('חודשים','Months')}">${LEN.map((_,m)=>`<button type="button" data-yl-go="${START[m]}">${he?HE[m]:EN[m].slice(0,3)}</button>`).join('')}</div>
<div class="yl-wires" data-yl="wires">${LEN.map((len,m)=>`<div class="yl-wire">${wire}<div class="yl-days">${Array.from({length:len},(_,i)=>{const n=START[m]+i,x=all[n-1];return `<a data-reader-link class="p${x.part}${k.done.has(x.id)?' is-read':''}${n===at?' is-on':''}${n===now?' is-today':''}" style="--s:${sag(i)}" href="${esc(href(x))}" aria-label="${date(n)} · ${t('פרק','Chapter')} ${n}">${i+1}</a>`}).join('')}</div></div>`).join('')}</div></div>
<div class="yl-parts" role="group" aria-label="${t('חמשת חלקי הרומן','The five parts of the novel')}">${k.parts.map(p=>{const from=all.findIndex(x=>x.part===p.part)+1;return `<button type="button" class="p${p.part}" data-yl-go="${from}" aria-pressed="${p.part===c.part}"><i aria-hidden="true"></i><span><b>${esc(p.label[ctx.lang])}</b> <em>${esc(title(p))}</em><small>${t('מ־','from ')}${date(from)}</small></span></button>`}).join('')}</div>
${k.done.size?`<p class="yl-read">${t('הפרקים שסימנתם כנקראו מאירים בלבן.','The chapters you marked as read shine white.')}</p>`:''}</div></section></div>${ViewBar.html({lang:ctx.lang,how:['כל אור הוא יום אחד בשנה ופרק אחד ברומן. לחצו על אור, על שם של חודש או על אחד החלקים, ותראו את התאריך ואת הפרק שלו. משם אפשר לפתוח את הפרק.','Each light is one day of the year and one chapter of the novel. Press a light, a month or a part to see its date and its chapter. From there you can open the chapter.']})}`;
}
// The classic view: one month at a time, a line for each day.
function classic(room,ctx,at){
 const S=say(ctx),{k,he,t}=S,all=k.chapters,now=today();
 room.innerHTML=`<h2>${t('לוח הקריאה, חודש אחר חודש','The reading calendar, month by month')}</h2><p>${t('365 פרקים, אחד לכל יום. אפשר להצטרף בכל יום.','365 chapters, one for each day. You can join on any day.')}</p>
<div class="yl-find"><label class="classic-find">${t('חודש','Month')}<select name="month">${LEN.map((_,m)=>`<option value="${START[m]}">${(he?HE:EN)[m]}</option>`).join('')}</select></label>
<label class="classic-find">${t('לקפוץ לתחילת חלק','Go to the start of a part')}<select name="part"><option value="">${t('בחרו חלק','Choose a part')}</option>${k.parts.map(p=>`<option value="${all.findIndex(x=>x.part===p.part)+1}">${esc(p.label[ctx.lang])}: ${esc(S.title(p))}</option>`).join('')}</select></label>
<label class="classic-find">${t('לחפש לפי מספר הפרק, 1 עד 365','Find by chapter number, 1 to 365')}<input type="number" name="day" min="1" max="365" inputmode="numeric"></label></div>
${now?`<p><button type="button" class="btn secondary">${t('חזרה להיום','Back to today')}</button></p>`:''}<p class="classic-count" role="status"></p>
<table class="classic-table"><thead><tr><th scope="col">${t('תאריך','Date')}</th><th scope="col">${t('הפרק','Chapter')}</th><th scope="col">${t('קישורים','Links')}</th></tr></thead><tbody></tbody></table>`;
 const month=room.querySelector('[name=month]'),body=room.querySelector('tbody'),count=room.querySelector('.classic-count');
 const row=n=>{const c=all[n-1];return `<tr data-day="${n}"${n===at?' aria-current="true"':''}><th scope="row">${S.date(n)}${n===now?` (${t('היום','today')})`:''}</th><td>${S.place(c)}<br>${t(`פרק ${n} מתוך 365`,`Chapter ${n} of 365`)}${k.done.has(c.id)?`. ${t('קראתם','Read')} ✓`:''}</td><td><a data-reader-link href="${esc(S.href(c))}">${t('למדריך לפרק','Chapter notes')}</a> <a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${t('לפרק עצמו, באנגלית','Read the chapter')}<span class="sr-only">${t(' (נפתח בלשונית חדשה)',' (opens in a new tab)')}</span></a></td></tr>`};
 function show(n,move){at=Math.max(1,Math.min(365,n));const {m}=spot(at);month.value=String(START[m]);body.innerHTML=Array.from({length:LEN[m]},(_,i)=>row(START[m]+i)).join('');count.textContent=`${(he?HE:EN)[m]}: ${LEN[m]} ${t('פרקים','chapters')}`;if(move)body.querySelector('[aria-current]').scrollIntoView({block:'center'})}
 room.addEventListener('change',e=>{const n=+e.target.value;if(n)show(n,e.target!==month);if(e.target.name==='part')e.target.value=''});
 room.querySelector('button')?.addEventListener('click',()=>show(now,true));show(at);
 return {get:()=>at};
}
function mount(el,ctx){
 const S=say(ctx),{k,he,t}=S,now=today(),all=k.chapters,get=n=>el.querySelector(`[data-yl="${n}"]`),box=get('wires');if(!box)return;
 const lights=[...box.querySelectorAll('a')],rows=[...box.children],goes=[...el.querySelectorAll('[data-yl-go]')],day=get('day');let at=now||1,drag=false;
 // One control instead of 365 links; the chosen chapter's own links are beside it.
 lights.forEach(a=>{a.removeAttribute('href');a.removeAttribute('aria-label');a.removeAttribute('data-reader-link');a.setAttribute('aria-hidden','true')});
 Object.entries({role:'slider',tabindex:'0','aria-label':t('יום בשנה','Day of the year'),'aria-valuemin':'1','aria-valuemax':'365','aria-describedby':'yl-help'}).forEach(x=>box.setAttribute(...x));
 const help=document.createElement('span');help.id='yl-help';help.className='sr-only';help.textContent=t('חצים ימינה ושמאלה: יום. חצים למעלה ולמטה: חודש.','Left and right arrows: a day. Up and down arrows: a month.');box.after(help);
 el.querySelector('.yl-step').hidden=false;
 const speak=n=>`${S.date(n)}, ${S.place(all[n-1])}`;
 function show(n,tell){
  n=Math.max(1,Math.min(365,n));const c=all[n-1],id=who(c),img=get('who');lights[at-1].classList.remove('is-on');lights[n-1].classList.add('is-on');
  if(!img.src.includes('/'+id+'-s.')){img.srcset='';img.width=WIDE[id];img.src=`/assets/cast/${id}-s.webp`;img.srcset=`/assets/cast/${id}-s.webp 1x, /assets/cast/${id}.webp 2x`;img.style.animation='none';void img.offsetWidth;img.style.animation=''}
  at=n;day.className='yl-day p'+c.part;get('date').textContent=S.date(n);get('when').textContent=S.when(n,now);get('place').textContent=S.place(c);get('notes').setAttribute('href',S.href(c));get('text').setAttribute('href',c.url);
  box.setAttribute('aria-valuenow',n);box.setAttribute('aria-valuetext',speak(n));get('prev').disabled=n===1;get('next').disabled=n===365;
  goes.forEach(b=>{if(b.hasAttribute('aria-pressed'))b.setAttribute('aria-pressed',b.classList.contains('p'+c.part))});if(tell)get('live').textContent=speak(n);
 }
 const month=(n,by)=>{const {m,d}=spot(n),to=Math.max(0,Math.min(11,m+by));return START[to]+Math.min(d,LEN[to])-1};
 const key=e=>{const n={ArrowRight:at+(he?-1:1),ArrowLeft:at+(he?1:-1),ArrowDown:month(at,1),ArrowUp:month(at,-1),PageDown:month(at,1),PageUp:month(at,-1),Home:1,End:365}[e.key];if(n!==undefined){e.preventDefault();show(n)}};
 // A finger is wider than a light, so the nearest one answers.
 const near=e=>{const m=Math.max(0,rows.findIndex(r=>e.clientY<r.getBoundingClientRect().bottom)),last=e.clientY>=rows[11].getBoundingClientRect().bottom?11:m,r=rows[last].getBoundingClientRect(),x=(he?r.right-e.clientX:e.clientX-r.left)/r.width*31;return START[last]+Math.max(0,Math.min(LEN[last]-1,Math.floor(x)))};
 const down=e=>{if(e.button)return;drag=true;if(e.pointerType==='mouse'){box.setPointerCapture?.(e.pointerId);show(near(e))}},move=e=>{if(drag){const n=near(e);if(n!==at)show(n)}},up=()=>{drag=false};
 const click=e=>{if(!e.target.closest('.yl'))return;const b=e.target.closest('button');if(b){const n=b.dataset.ylGo?+b.dataset.ylGo:{prev:at-1,next:at+1,now:now||1}[b.dataset.yl];if(n)show(n,true)}else if(box.contains(e.target)){e.preventDefault();show(near(e))}};
 box.addEventListener('keydown',key);box.addEventListener('pointerdown',down);box.addEventListener('pointermove',move);['pointerup','pointercancel','lostpointercapture'].forEach(x=>box.addEventListener(x,up));el.addEventListener('click',click);
 const see='IntersectionObserver' in window?new IntersectionObserver(([x])=>el.classList.toggle('is-seen',x.isIntersecting)):null;see?.observe(el);
 show(at);const bar=ViewBar.mount(el,{stage:el.querySelector('.yl'),get:()=>at,set:n=>show(n),classic:(room,n)=>classic(room,ctx,n)});
 return ()=>{bar();see?.disconnect()};
}
Piece('year-lights',{html,mount,classic});
})();
