// Five things worth knowing before the show, as five stages side by side with one of them open. Real <details>, so they open without a script and the browser can search inside them.
(()=>{'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SIZE={valjean:232,javert:208,fantine:188,cosette:222,marius:178,eponine:147,enjolras:190,gavroche:167,thenardiers:314,gillenormand:191,magloire:198};
const ART={'set-the-clock':['barricade',['gavroche']],'meet-three-people':['theatre',['valjean','javert','fantine']],'watch-the-scale':['bridge',['cosette','marius']],'choose-a-voice':['barricade',['thenardiers','eponine','valjean','enjolras','javert']],'check-your-production':['night',['gillenormand','magloire']]};
const puppet=id=>`<img class="fs-puppet is-${id}" src="/assets/cast/${id}-s.webp" srcset="/assets/cast/${id}-s.webp 1x, /assets/cast/${id}.webp 2x" width="${SIZE[id]}" height="480" alt="" loading="lazy" decoding="async">`;
function kit({lang,R,url}){const t=(a,b)=>lang==='he'?a:b,x=a=>a?.[lang]||a?.en||'',B=R.curtain.before,src=Object.fromEntries((R.sources||[]).map(s=>[s.id,s]));
 const sources=ids=>{const l=(ids||[]).filter(i=>src[i]&&!/\/\/(www\.)?mtishows\./i.test(src[i].url));return l.length?`<p class="fs-links">${l.map(i=>`<a href="${esc(src[i].url)}" target="_blank" rel="noopener noreferrer">${esc(x(src[i].label))}<span class="sr-only">${t(' (נפתח בלשונית חדשה)',' (opens in a new tab)')}</span></a>`).join('')}</p>`:''};
 const more={
  'set-the-clock':cls=>`<ol${cls}>${[['1789',t('המהפכה הצרפתית','The French Revolution')],['1815',t('הסיפור מתחיל','Our story begins')],['1832',t('המתרס','The barricade')]].map(([y,w])=>`<li><b>${y}</b> ${w}</li>`).join('')}</ol>`,
  'watch-the-scale':`<button type="button" class="fs-light" aria-pressed="false" hidden><span>${t('להעביר את האור למי שמקשיב','Move the light to the one listening')}</span></button>`};
 // The words of one scene. The plain list leaves out the years' look and the button that moves the light in the picture.
 const words=(s,i,plain)=>`${s.id==='set-the-clock'?more[s.id](plain?'':' class="fs-years"'):''}${x(s.body).split(/\n\s*\n/).map(p=>`<p>${esc(p)}</p>`).join('')}${s.characterIntros?`<dl${plain?'':' class="safe-character-intros"'}>${s.characterIntros.map(c=>`<div><dt>${esc(x(c.name))}</dt><dd>${esc(x(c.body))}</dd></div>`).join('')}</dl>`:''}${!plain&&s.id==='watch-the-scale'?more[s.id]:''}${s.extra?`<p>${esc(x(s.extra.body))}</p>`:''}
  <p class="fs-links">${s.id==='choose-a-voice'?`<a href="${url('one-day-more')}">${t('לנסות עכשיו: לבחור קול אחד מתוך One Day More','Try it now: pick one voice out of One Day More')}</a>`:''}${(s.links||[]).map(l=>`<a href="${url(l.routeKey)}">${esc(x(l.label))}</a>`).join('')}</p>${sources(s.sourceIds)}${i?'':`<p class="source-caution" style="font-size:1rem!important">${t('שימו לב: המקורות החיצוניים עלולים לחשוף את העלילה כולה.','External source pages may reveal the full plot.')}</p>`}`;
 return {x,stops:B.stops,words,title:t('חמישה דברים לדעת לפני שהאור כבה','Five things to know before the lights go down'),intro:esc(x(B.intro))}}
function html(ctx){const {x,stops,words,title,intro}=kit(ctx);
 const stop=(s,i)=>{const [set,cast]=ART[s.id];
  return `<details class="curtain-stop is-${esc(s.id)}" id="curtain-before-${esc(s.id)}" name="before-scenes" tabindex="-1"${i?'':' open'}><summary><span class="fs-art" aria-hidden="true"><img class="fs-set" src="/assets/sets/${set}-t.webp" srcset="/assets/sets/${set}-t.webp 880w, /assets/sets/${set}.webp 1760w" sizes="(max-width:1180px) 100vw, 1200px" width="880" height="496" alt="" loading="lazy" decoding="async"><span class="fs-cast">${cast.map(puppet).join('')}</span></span><h3>${esc(x(s.title))}</h3></summary>
  <div class="curtain-stop-content">${words(s,i)}</div></details>`};
 return `<section class="fs" aria-labelledby="fs-title"><header><h2 id="fs-title">${title}</h2><p>${intro}</p></header><div class="curtain-stops">${stops.map(stop).join('')}</div></section>`}
const plain=ctx=>{const {x,stops,words,title,intro}=kit(ctx);return `<h2>${title}</h2><p>${intro}</p><ol class="classic-list">${stops.map((s,i)=>`<li id="curtain-before-${esc(s.id)}" tabindex="-1"><h3>${i+1}. ${esc(x(s.title))}</h3>${words(s,i,true)}</li>`).join('')}</ol>`};
function mount(el,ctx){const scene=el.querySelector('.fs'),all=[...el.querySelectorAll('details')],light=el.querySelector('.fs-light');light.hidden=false;
 const turn=()=>{const on=light.getAttribute('aria-pressed')!=='true';light.setAttribute('aria-pressed',on);light.closest('details').toggleAttribute('data-listener',on)};
 // On a wide screen one stage is always open, so a second click on it changes nothing.
 const wide=()=>matchMedia('(min-width:1181px)').matches,click=e=>{const s=e.target.closest('summary');if(s&&wide()&&s.parentElement.open)e.preventDefault()};
 const toggle=e=>{if(e.target.open&&e.target.name!=='before-scenes')for(const d of all)if(d!==e.target)d.open=false};
 const byHash=()=>{const d=/^#curtain-before-/.test(location.hash)&&el.querySelector(location.hash);if(!d)return;if(d.matches('details'))d.open=true;const go=()=>{d.focus({preventScroll:true});d.scrollIntoView({block:'start',behavior:'instant'})};go();setTimeout(go,80)};
 // Arrow keys walk between the stages, like a row of tabs.
 const key=e=>{const s=e.target.closest('summary');if(!s||!/^Arrow|^Home$|^End$/.test(e.key))return;const i=all.indexOf(s.parentElement),on=e.key==='ArrowDown'||e.key===(document.documentElement.dir==='rtl'?'ArrowLeft':'ArrowRight'),n=e.key==='Home'?0:e.key==='End'?all.length-1:Math.max(0,Math.min(all.length-1,i+(on?1:-1)));e.preventDefault();if(wide())all[n].open=true;all[n].querySelector('summary').focus()};
 light.addEventListener('click',turn);el.addEventListener('click',click);el.addEventListener('toggle',toggle,true);el.addEventListener('keydown',key);addEventListener('hashchange',byHash);
 // No bar of its own: the page already has one above these scenes and one below, and this list follows the same choice.
 let room=null,back=null;const view=()=>{const c=ViewBar.on();if(c===!!room)return;if(c){room=document.createElement('div');room.className='classic-room';room.innerHTML=plain(ctx);back=ViewBar.lend(all,'id');scene.after(room);scene.classList.add('vb-off')}else{room.remove();room=null;back();scene.classList.remove('vb-off')}};
 addEventListener('viewchange',view);view();byHash();
 return ()=>{removeEventListener('hashchange',byHash);removeEventListener('viewchange',view)}}
Piece('five-scenes',{html,mount,plain});
})();
