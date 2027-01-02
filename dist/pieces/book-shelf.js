/* The reading companion's entrance: five volumes on a shelf. Pull one out and it opens to every chapter in it.
   Chapters marked as read come from chapter-completion.js, the ribbon from the saved reading place. Nothing is stored here. */
(()=>{'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WHO=['fantine','cosette','marius','enjolras','valjean'],WIDE={fantine:188,cosette:222,marius:178,enjolras:190,valjean:232};
// Where the ribbon lies: the saved place, or the first chapter after the last one marked as read.
function place(k){
 const s=k.saved,all=k.chapters;
 if(s?.kind==='chapter')return all.find(c=>c.id===s.key);
 if(s?.kind==='book')return all.find(c=>c.bookId===s.key);
 if(s?.kind==='part')return all.find(c=>'p'+c.part===s.key);
 const last=Math.max(0,...all.filter(c=>k.done.has(c.id)).map(c=>c.ordinal));
 return last?all[last]||all[last-1]:null;
}
function html(ctx){
 const k=ctx.reader,he=ctx.lang==='he',t=(a,b)=>he?a:b,h=v=>esc(typeof v==='object'&&v?v[ctx.lang]:v);
 if(!k)return '';
 const at=place(k),open=at?.part||1,arrow=`<span aria-hidden="true"> ${t('←','→')}</span>`;
 const name=p=>tr(p.title).replace(/^[^·]{1,6}·\s*/,''),tr=v=>typeof v==='object'&&v?v[ctx.lang]:String(v||''),num=p=>tr(p.label).split(' ').pop();
 const own=p=>k.chapters.filter(c=>c.part===p.part),read=p=>own(p).filter(c=>k.done.has(c.id)).length;
 const go=k.saved?k.href(k.saved.kind,k.saved.key,ctx.lang,k.saved.view,k.saved.act,k.saved.watch,k.saved.essays==='all'):at?k.href('chapter',at.id):'';
 const first=k.href('chapter','p1-b1-c1');
 const spine=p=>{const n=own(p).length,r=read(p),on=p.part===open;return `<a class="bs-spine v${p.part}${on?' is-out':''}${at?.part===p.part?' has-ribbon':''}" id="bs-tab-${p.part}" href="#reader-part-overview-p${p.part}" data-bs-tab="${p.part}" style="--n:${n}"><b><i class="sr-only">${t('חלק ','Part ')}</i>${esc(num(p))}</b> <span>${esc(name(p))}</span> <small>${r?`<i class="sr-only">${t('קראתם ','read: ')}</i><bdi dir="ltr">${r}/${n}</bdi>`:n}<i class="sr-only">${t(' פרקים',' chapters')}${at?.part===p.part?t('. כאן עצרתם','. You stopped here'):''}</i></small></a>`};
 const chapter=(c,b)=>{const done=k.done.has(c.id),here=at?.id===c.id,skip=k.skip(c);return `<li><a data-reader-link data-c="${c.id}" href="${esc(k.href('chapter',c.id))}"${done||here||skip?` class="${[done&&'is-read',here&&'is-here',skip&&'is-extra'].filter(Boolean).join(' ')}"`:''} aria-label="${esc(b+t(', פרק ',', chapter ')+c.chapter+(done?t(', קראתם',', read'):'')+(skip?t(', פרק רקע',', background'):'')+(here?t(', כאן עצרתם',', you stopped here'):''))}">${c.chapter}</a></li>`};
 const volume=p=>{const on=p.part===open,who=WHO[p.part-1],extra=own(p).some(k.skip);return `<section class="bs-volume v${p.part}" id="reader-part-overview-p${p.part}" data-reader-part="p${p.part}"${on?'':' hidden="until-found"'}>
<header class="bs-title"><div><p>${h(p.label)}</p><h3>${esc(name(p))}</h3><p class="bs-count">${p.books.length} ${t('ספרים','books')} · ${own(p).length} ${t('פרקים','chapters')}${read(p)?` · ${t('קראתם','read:')} ${read(p)}`:''}</p></div><img src="/assets/cast/${who}-s.webp" srcset="/assets/cast/${who}-s.webp 1x, /assets/cast/${who}.webp 2x" width="${WIDE[who]}" height="480" alt="" loading="lazy" decoding="async"></header>
<div class="bs-book"><ol class="bs-pages">${p.books.map(b=>{const short=tr(b.label).split(', ').pop();return `<li><a class="bs-part" data-reader-link href="${esc(k.href('book',b.id))}">${esc(short)}</a><ol>${k.chapters.filter(c=>c.bookId===b.id).map(c=>chapter(c,short)).join('')}</ol></li>`}).join('')}</ol></div>
<ul class="bs-key">${read(p)?`<li><i class="is-read"></i>${t('קראתם','Read')}</li>`:''}${at?.part===p.part?`<li><i class="is-here"></i>${t('כאן עצרתם','You stopped here')}</li>`:''}${extra?`<li><i class="is-extra"></i>${t('פרקי רקע, אפשר לדלג','Background chapters, fine to skip')}</li>`:''}</ul>
<a class="bs-more" data-reader-link href="${esc(k.href('part','p'+p.part))}">${t('לספרים של החלק הזה','The books of this part')}${arrow}</a>
${k.overview(p)}</section>`};
 return `<noscript><style>.bs-volume[hidden]{content-visibility:visible!important;margin-top:40px}</style></noscript><div class="bs"><section class="bs-room" id="reader-parts-panel" tabindex="-1" aria-label="${t('חמשת חלקי הרומן','The five parts of the novel')}">
<section class="reader-start" aria-labelledby="reader-start-title"><h2 id="reader-start-title">${t('איפה נפתח את הספר?','Where shall we open the book?')}</h2><p>${t('חמישה חלקים, 365 פרקים. הוציאו כרך מהמדף ובחרו פרק.','Five parts, 365 chapters. Take a volume off the shelf and pick a chapter.')}</p>
<div class="bs-go">${go?`<a class="btn" data-reader-link href="${esc(go)}">${t('להמשיך מהמקום שלי','Continue where I left off')}${arrow}</a>`:''}<a class="btn${go?' secondary':''}" data-reader-link href="${esc(first)}">${t('להתחיל מהפרק הראשון','Start with the first chapter')}${arrow}</a></div>
<p class="bs-note reader-scope-note">${t('זה מלווה קריאה, לא הספר עצמו. כל תקציר מגלה רק את מה שקורה בפרק שפתחתם.','This is a companion, not the novel itself. Each summary gives away only the chapter you open.')} <a href="${esc(ctx.url('reading-2027'))}">${t('אפשר גם לקרוא פרק ביום, כל 2027','Or read a chapter a day through 2027')}</a></p></section>
<div class="bs-shelf"><div class="bs-row">${k.parts.map(spine).join('')}</div><div class="bs-board" aria-hidden="true"></div></div>
<div class="bs-open">${k.parts.map(volume).join('')}</div>
${k.progress}</section></div>`;
}
function mount(el,ctx){
 const tabs=[...el.querySelectorAll('[data-bs-tab]')],row=el.querySelector('.bs-row'),panels=[...el.querySelectorAll('.bs-volume')],rtl=ctx.lang==='he';
 if(!row)return;
 row.setAttribute('role','tablist');row.setAttribute('aria-label',ctx.lang==='he'?'חמשת הכרכים':'The five volumes');
 tabs.forEach((tab,i)=>{tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panels[i].id);panels[i].setAttribute('role','tabpanel');panels[i].setAttribute('aria-labelledby',tab.id)});
 // One stop for Tab in each open volume; the arrows walk between its chapters.
 const links=p=>[...p.querySelectorAll('.bs-pages ol a')];
 panels.forEach(p=>{const all=links(p),start=all.find(a=>a.classList.contains('is-here'))||all[0];all.forEach(a=>{a.tabIndex=a===start?0:-1})});
 function choose(n,focus,move=true){tabs.forEach((tab,i)=>{const on=i===n;tab.classList.toggle('is-out',on);tab.setAttribute('aria-selected',on);tab.tabIndex=on?0:-1;panels[i].hidden=on?false:'until-found';panels[i].classList.toggle('is-opening',on&&move)});if(focus)tabs[n].focus({preventScroll:true})}
 const fromHash=()=>{const m=/^#reader-part-overview-p([1-5])$/.exec(location.hash||'');return m?+m[1]-1:-1};
 choose(fromHash()>=0?fromHash():Math.max(0,panels.findIndex(p=>!p.hidden)),false,false);
 const click=e=>{const tab=e.target.closest('[data-bs-tab]');if(!tab||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();e.stopPropagation();choose(tabs.indexOf(tab),false);
  // On a phone the open volume sits below the shelf: bring it into view.
  const box=el.querySelector('.bs-open').getBoundingClientRect();if(box.top>innerHeight*.72)el.querySelector('.bs-shelf').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
 const key=e=>{const side=rtl?-1:1,step={ArrowRight:side,ArrowLeft:-side}[e.key],tab=e.target.closest('[data-bs-tab]');
  if(tab){const i=tabs.indexOf(tab),n=step?(i+step+5)%5:e.key==='Home'?0:e.key==='End'?4:e.key===' '?i:-1;if(n>=0){e.preventDefault();choose(n,true)}return}
  const a=e.target.closest('.bs-pages ol a');if(!a)return;const all=links(a.closest('.bs-volume')),i=all.indexOf(a);let to=null;
  if(step)to=all[i+step];else if(e.key==='Home')to=all[0];else if(e.key==='End')to=all.at(-1);
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){const r=a.getBoundingClientRect(),down=e.key==='ArrowDown',near=all.map(x=>({x,b:x.getBoundingClientRect()})).filter(o=>Math.abs(o.b.left-r.left)<r.width*6&&(down?o.b.top>r.top+10:o.b.top<r.top-10));near.sort((p,q)=>Math.abs(p.b.top-r.top)-Math.abs(q.b.top-r.top)||Math.abs(p.b.left-r.left)-Math.abs(q.b.left-r.left));to=near[0]?.x}else return;
  e.preventDefault();if(to){a.tabIndex=-1;to.tabIndex=0;to.focus()}};
 panels.forEach((p,i)=>p.addEventListener('beforematch',()=>choose(i,false)));
 const hash=()=>{const n=fromHash();if(n>=0)choose(n,false)};
 el.addEventListener('click',click);el.addEventListener('keydown',key);addEventListener('hashchange',hash);
 return ()=>removeEventListener('hashchange',hash);
}
Piece('book-shelf',{html,mount});
})();
