// Hugo's own drawings on one dark wall. Choosing a frame puts the light on it and opens a few words about it; the mouse brings it closer.
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const WALL={'castle-angel':['/assets/hugo-castle-with-angel-wall.webp',1340,839]};
function html({lang,R,url}){const t=(a,b)=>lang==='he'?a:b,x=a=>a?.[lang]||a?.en||'',A=R.hugoStageObject,src=Object.fromEntries([...(R.sources||[]),...(R.extraSources||[])].map(s=>[s.id,s]));if(!A)return '';
 const works=[{id:'castle-angel',image:A.image,paragraphs:A.paragraphs},...A.works].sort((a,b)=>(b.id==='ma-destinee')-(a.id==='ma-destinee')),out=(u,s)=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(s)}<span class="sr-only">${t(' (נפתח בלשונית חדשה)',' (opens in a new tab)')}</span></a>`;
 return `<section class="ink" id="hugo-ink" aria-labelledby="ink-title"><div class="ink-in"><header><h2 id="ink-title">${t('הוגו גם צייר','Hugo also drew')}</h2><p>${t('שלושה ציורים שלו. בחרו אחד והתקרבו.','Three of his drawings. Pick one and come closer.')}</p></header>
 <fieldset class="ink-wall"><legend class="sr-only">${t('בחירת ציור','Choose a drawing')}</legend>${works.map((w,i)=>{const I=w.image,[s,W,H]=WALL[w.id]||[I.src,I.width,I.height];return `<label class="ink-frame" style="--w:${W};--h:${H}"><input type="radio" name="ink" value="${esc(w.id)}" ${i?'':'checked'}><span class="ink-art"><img src="${esc(s)}" width="${W}" height="${H}" alt="${esc(x(I.alt))}" loading="lazy" decoding="async"></span><b>${esc(x(I.title).replace(/^(ויקטור הוגו|Victor Hugo) · /,''))}</b></label>`}).join('')}</fieldset>
 <div class="ink-words">${works.map((w,i)=>{const I=w.image;return `<div data-ink="${esc(w.id)}" ${i?'':'data-on'}><div>${w.paragraphs.map(p=>`<h3>${esc(x(p.title))}</h3><p>${esc(x(p.body))}</p>`).join('')}</div><p class="ink-credit">${esc(x(I.caption))}${w.id==='castle-angel'?'':` ${esc(I.credit)}.`} ${out(I.licenseUrl,I.license)} ${out(I.src,t('לראות בגודל מלא','See it full size'))} ${I.sourceIds.filter(s=>src[s]).slice(0,1).map(s=>out(src[s].url,x(src[s].label))).join(' ')}</p></div>`}).join('')}</div>
 <p class="ink-next"><a class="btn" data-insight-link href="${url('musical')}?focus=craft%3Ahugo-art-onstage">${t('איך הציורים האלה הגיעו לבמה','How these drawings reached the stage')}<span class="arrow" aria-hidden="true">→</span></a></p></div></section>`}
function mount(el){const words=[...el.querySelectorAll('[data-ink]')],fine=matchMedia('(hover: hover) and (pointer: fine)'),
 pick=e=>{if(e.target.name==='ink')words.forEach(w=>w.toggleAttribute('data-on',w.dataset.ink===e.target.value))},
 near=e=>{const a=e.target.closest?.('.ink-frame:has(:checked) .ink-art');if(!a||!fine.matches)return;const b=a.getBoundingClientRect();a.style.setProperty('--ox',(e.clientX-b.left)/b.width*100+'%');a.style.setProperty('--oy',(e.clientY-b.top)/b.height*100+'%')};
 el.addEventListener('change',pick);el.addEventListener('pointermove',near);return ()=>{el.removeEventListener('change',pick);el.removeEventListener('pointermove',near)}}
Piece('hugo-ink',{html,mount});
})();
