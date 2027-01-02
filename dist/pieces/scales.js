// The dilemmas on a pair of scales. The page itself writes the words (dilemmaDetail in app.js); this makes the weights move.
// A view goes on one pan. Opening its hard question puts a second weight on the other. What tips the beam after that is up to the visitor.
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// The classic view: the dilemmas as a plain list of questions, and under it the chosen one in full, without the scales (scales.css).
const list=({lang,R},chosen=0)=>`<h2>${lang==='he'?'בחרו דילמה':'Choose a dilemma'}</h2><ul class="classic-list">${R.philosophy.dilemmas.map((d,i)=>`<li><button type="button" data-dilemma="${i}" aria-pressed="${i===chosen}">${esc(d.title[lang])}</button></li>`).join('')}</ul>`;
Piece('scales',{html:()=>'',list,
 mount(el,ctx){const $=s=>el.querySelector(s),all=s=>[...el.querySelectorAll(s)],off=new AbortController(),on=(n,t,f,o)=>n.addEventListener(t,f,{signal:off.signal,...o}),rtl=()=>getComputedStyle(el).direction==='rtl';
  let hand=null,moved=false,room=null;
  const view=()=>$('.perspective.is-on'),scale=()=>$('.sc-scale');
  const tip=side=>{scale()?.setAttribute('data-tilt',side)};
  // Until the visitor leans, one weight alone tips the beam and two weights level it.
  function rest(){const q=!!view()?.querySelector('.challenge')?.open;scale()?.classList.toggle('has-ask',q);tip(q?'b':'a');for(const b of all('[data-reflection]')){b.classList.remove('active');b.setAttribute('aria-pressed','false')}}
  function pick(i){for(const a of all('.perspective')){const mine=a.dataset.scView===String(i);a.classList.toggle('is-on',mine);a.querySelector('.sc-pick').setAttribute('aria-pressed',String(mine))}
   const s=scale(),from=view()?.querySelector('.sc-weight b'),w=s?.querySelector('.is-view .sc-weight');if(!w)return;w.querySelector('b').textContent=from.textContent;w.classList.remove('is-new');void w.offsetWidth;w.classList.add('is-new');rest()}
  function begin(){if(room){for(const d of all('.challenge'))d.open=true;for(const b of all('.sc-pick'))b.tabIndex=-1}if(!$('.perspective')||view())return;pick(0);$('.sc-scale .is-view .sc-weight')?.classList.remove('is-new')}
  on(el,'click',e=>{const b=e.target.closest('[data-sc-pick]');if(b&&!moved)return pick(b.dataset.scPick);
   // A hand on a pan leans the same way as the button for that side.
   const pan=e.target.closest('.sc-pan');if(pan)$(`[data-reflection="${pan.classList.contains('is-view')?'a':'c'}"]`)?.click()});
  on(el,'toggle',e=>{if(!e.target.matches?.('.challenge'))return;if(e.target.closest('.perspective')===view()){rest();const w=$('.sc-pan.is-ask .sc-weight');w?.classList.remove('is-new');if(e.target.open){void w?.offsetWidth;w?.classList.add('is-new')}}},{capture:true});
  on(el,'keydown',e=>{const d={ArrowRight:rtl()?-1:1,ArrowLeft:rtl()?1:-1}[e.key];if(!d||e.altKey||e.metaKey||e.ctrlKey)return;const group=e.target.closest('.dilemma-tabs,.reflection-choices')?.querySelectorAll('button')||(e.target.matches('[data-sc-pick]')?all('[data-sc-pick]'):null);if(!group)return;const l=[...group],n=l[l.indexOf(e.target.closest('button'))+d];if(!n)return;e.preventDefault();n.focus({preventScroll:true});n.click()});
  // A weight can also be lifted by hand and put on the scales.
  on(el,'pointerdown',e=>{moved=false;const w=e.target.closest('.sc-pick .sc-weight');if(!w||e.button)return;hand={w,x:e.clientX,y:e.clientY,i:w.closest('button').dataset.scPick}});
  on(window,'pointermove',e=>{if(!hand)return;const x=e.clientX-hand.x,y=e.clientY-hand.y;if(Math.hypot(x,y)>7)moved=true;if(moved){hand.w.classList.add('is-held');hand.w.style.transform=`translate(${x}px,${y}px) scale(1.1)`}},{passive:true});
  const drop=e=>{if(!hand)return;const {w,i,y}=hand;hand=null;w.classList.remove('is-held');w.style.transform='';if(moved&&e.type==='pointerup'){const s=scale()?.getBoundingClientRect();if(s&&e.clientY<s.bottom&&e.clientY<y-20)pick(i)}setTimeout(()=>{moved=false},0)};
  on(window,'pointerup',drop);on(window,'pointercancel',drop);
  // Another dilemma, or the same one after the story is opened, arrives with a level beam and its first view.
  const seen=new MutationObserver(begin);seen.observe($('#dilemma-content')||el,{childList:true});
  function land(){const id=location.hash.slice(1),door=id&&document.querySelector(`[data-idea-door="${CSS.escape(id)}"]`);if(door){door.open=true;const s=document.getElementById(id);s.focus({preventScroll:true});s.scrollIntoView({block:'start',behavior:'instant'})}}
  on(window,'hashchange',land);el.classList.add('is-live');begin();land();
  // The page draws the chosen dilemma for both views, so the list only says which one.
  const bar=window.ViewBar.mount(el,{classic(box){room=box;box.innerHTML=list(ctx,all('.dilemma-tabs [data-dilemma]').findIndex(b=>b.getAttribute('aria-pressed')==='true'));begin();return {ready(){el.prepend(box)},end(){room=null;for(const d of all('.challenge'))d.open=false;for(const b of all('.sc-pick'))b.tabIndex=0}}}});
  return ()=>{bar();off.abort();seen.disconnect()}}
});
})();
