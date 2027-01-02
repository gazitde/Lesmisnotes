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
