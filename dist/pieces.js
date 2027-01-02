// A piece is one interactive part of one page, with its own script and styles in /pieces/.
// It is drawn into the page when the site is built, so it reads without JavaScript, and comes to life when its page opens.
(()=>{'use strict';
const all=window.Pieces={},alive=[],asked={};
window.Piece=(name,piece)=>{all[name]=piece};
window.PieceStage={
 slot:(name,ctx)=>`<div class="piece piece-${name}" data-piece="${name}">${all[name]?.html(ctx)||''}</div>`,
 mount(root,ctx){if(window.__PRERENDER_STATIC||!root?.querySelectorAll)return;for(const el of root.querySelectorAll('[data-piece]')){const name=el.dataset.piece,go=()=>{if(!el.isConnected||!all[name])return;if(!el.firstElementChild)el.innerHTML=all[name].html(ctx);const end=all[name].mount?.(el,ctx);if(typeof end==='function')alive.push(end)};if(all[name])go();else fetchPiece(name).then(go,()=>{})}},
 cleanup(){while(alive.length)try{alive.pop()()}catch{}}
};
// Moving between pages without a reload: bring the part that the new page needs.
function fetchPiece(name){return asked[name]??=new Promise((done,fail)=>{const v=(document.querySelector('script[src^="/pieces.js"]')?.src.split('?')[1]||''),q=v?'?'+v:'',s=document.createElement('script');if(!document.querySelector(`link[href^="/pieces/${name}.css"]`)){const l=document.createElement('link');l.rel='stylesheet';l.href=`/pieces/${name}.css${q}`;document.head.append(l)}s.src=`/pieces/${name}.js${q}`;s.onload=done;s.onerror=()=>{delete asked[name];fail()};document.head.append(s)})}
})();
/* Under every scene stands the same small bar: how it works, and the way to the classic view and back.
   The classic view is the same content as plain lists, drawn only when a visitor asks for it. The choice is one for the whole site,
   kept with the display settings (comfort.js), so it holds on the next page too.
     html:  ViewBar.html({lang,how:[he,en],tools:''})            goes right after the scene, in the built page
     mount: ViewBar.mount(el,{stage,get,set,classic(room,chosen)})  el holds the scene and the bar; returns the cleanup
       stage    the element (or a list) of the scene, hidden while the classic view is on
       get()    what is chosen in the scene now; set(x) chooses it there. Both may be left out.
       classic(room,chosen)  fills the room and may return {get(),end()} */
(()=>{'use strict';
const on=()=>typeof document!=='undefined'&&document.documentElement.dataset.view==='classic';let count=0;
window.ViewBar={on,
 html({lang='he',how,tools=''}){const t=(a,b)=>lang==='he'?a:b,id='vb-'+(++count);return `<div class="view-bar" data-view-bar>${how?`<button type="button" class="vb-button" data-vb-how aria-expanded="false" aria-controls="${id}"><b aria-hidden="true">?</b>${t('איך זה עובד','How this works')}</button>`:''}${tools}<button type="button" class="vb-button vb-switch" data-vb-switch aria-pressed="false"><i aria-hidden="true"></i>${t('תצוגה קלאסית','Classic view')}</button>${how?`<p class="vb-line" id="${id}" hidden>${t(...how)}</p>`:''}</div>`},
 mount(el,{stage,get,set,classic}){const bar=el.querySelector('[data-view-bar]');if(!bar)return ()=>{};const parts=[stage].flat().filter(Boolean),sw=bar.querySelector('[data-vb-switch]');let room=null,live=null;
  function draw(byHand){const c=on();sw.setAttribute('aria-pressed',c);if(c===!!room)return;
   if(c){room=document.createElement('div');room.className='classic-room';const chosen=get?.();live=classic(room,chosen)||{};bar.before(room);for(const p of parts)p.classList.add('vb-off');live.ready?.()}
   else{const chosen=live?.get?.();live?.end?.();live=null;room.remove();room=null;for(const p of parts)p.classList.remove('vb-off');if(chosen!==undefined)set?.(chosen)}
   if(byHand){const top=(room||parts[0])?.getBoundingClientRect().top;if(top<70||top>window.innerHeight*.6)window.scrollBy(0,top-90)}}
  const click=e=>{const how=e.target.closest('[data-vb-how]');if(how){const line=bar.querySelector('.vb-line');line.hidden=!line.hidden;how.setAttribute('aria-expanded',!line.hidden);return}
   if(e.target.closest('[data-vb-switch]')){draw.hand=true;window.Comfort?.view(!on());draw.hand=false;sw.focus({preventScroll:true})}};
  const change=()=>draw(draw.hand);bar.addEventListener('click',click);window.addEventListener('viewchange',change);draw();
  return ()=>{bar.removeEventListener('click',click);window.removeEventListener('viewchange',change);live?.end?.();room?.remove();room=null}}
};
// Filter chips for a classic list: one choice out of a few. items: [[value,label,count]]
window.ViewBar.chips=(name,label,items,chosen)=>`<fieldset class="classic-chips"><legend>${label}</legend>${items.map(([v,text,n])=>`<label><input type="radio" name="${name}" value="${v}"${v===chosen?' checked':''}><span>${text}${n==null?'':` <small>${n}</small>`}</span></label>`).join('')}</fieldset>`;
// The scene and the list hold the same places. While the list is on, their addresses (ids, search marks) are the list's. Returns the way back.
window.ViewBar.lend=(nodes,...names)=>{const kept=[...nodes].flatMap(n=>names.filter(a=>n.hasAttribute(a)).map(a=>[n,a,n.getAttribute(a)]));for(const [n,a] of kept)n.removeAttribute(a);return ()=>{for(const [n,a,v] of kept)n.setAttribute(a,v)}};
// Brings a linked place into view, in the scene or in the list.
window.ViewBar.land=n=>{if(n){n.setAttribute('tabindex','-1');n.focus({preventScroll:true});n.scrollIntoView({block:'start'})}};
// A choice from a longer list, in the same words and look. items: [[value,label]]
window.ViewBar.pick=(name,label,items,chosen)=>`<label class="classic-find">${label}<select name="${name}">${items.map(([v,text])=>`<option value="${v}"${v===chosen?' selected':''}>${text}</option>`).join('')}</select></label>`;
// Filters at work: every field of the room is matched with the data- attribute of its name on the rows, and "find" with their words. Returns what is chosen.
window.ViewBar.sift=(room,said,after)=>{const got={},plain=s=>s.toLowerCase().replace(/[׳’'״"]/g,'').trim();
 const go=()=>{let n=0;for(const f of room.querySelectorAll('input,select'))if(f.type!=='radio'||f.checked)got[f.name]=f.value;
  for(const r of room.querySelectorAll('[data-row]')){const ok=Object.entries(got).every(([k,v])=>!v||(k==='find'?plain(r.textContent).includes(plain(v)):(r.dataset[k]||'').split(' ').includes(v)));r.hidden=!ok;if(ok)n++}
  for(const g of room.querySelectorAll('[data-group]'))g.hidden=!g.querySelector('[data-row]:not([hidden])');
  const line=room.querySelector('.classic-count');if(line)line.textContent=said(n);after?.(got)};
 room.addEventListener('input',go);go();return got};
// To one row, also when a filter has hidden it.
window.ViewBar.reach=row=>{if(!row)return;row.hidden=false;const g=row.closest('[data-group]');if(g)g.hidden=false;row.setAttribute('tabindex','-1');row.focus({preventScroll:true});row.scrollIntoView({block:'center',behavior:'instant'})};
// For a scene that can itself be read plainly, like a game: the same thing stays on the page, and its own styles under html[data-view=classic] make it plain.
// stage() gives the scene; change() is told after every move from one view to the other.
window.ViewBar.same=(el,stage,change=()=>{})=>{let first=true;const end=window.ViewBar.mount(el,{get:()=>0,set(){change();const top=stage()?.getBoundingClientRect().top;if(top<70)window.scrollBy(0,top-90)},classic(room){return {get:()=>0,ready(){room.className='';stage()?.before(room);if(!first)change()}}}});first=false;return end};
})();
