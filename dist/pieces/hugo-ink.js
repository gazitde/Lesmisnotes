// Hugo's own drawings on one dark wall. Choosing a frame puts the light on it and opens a few words about it; the mouse brings it closer.
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const WALL={'castle-angel':['/assets/hugo-castle-with-angel-wall.webp',1340,839]};
// Both views draw from the same three works: their order, their names, their words and their credit lines.
function kit({lang,R,url}){const t=(a,b)=>lang==='he'?a:b,x=a=>a?.[lang]||a?.en||'',A=R.hugoStageObject,src=Object.fromEntries([...(R.sources||[]),...(R.extraSources||[])].map(s=>[s.id,s]));if(!A)return null;
 const works=[{id:'castle-angel',image:A.image,paragraphs:A.paragraphs},...A.works].sort((a,b)=>(b.id==='ma-destinee')-(a.id==='ma-destinee')),out=(u,s)=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(s)}<span class="sr-only">${t(' (נפתח בלשונית חדשה)',' (opens in a new tab)')}</span></a>`;
 return {t,x,works,name:w=>esc(x(w.image.title).replace(/^(ויקטור הוגו|Victor Hugo) · /,'')),art:w=>{const I=w.image,[s,W,H]=WALL[w.id]||[I.src,I.width,I.height];return {W,H,img:`<img src="${esc(s)}" width="${W}" height="${H}" alt="${esc(x(I.alt))}" loading="lazy" decoding="async">`}},
  words:(w,h)=>w.paragraphs.map(p=>`<${h}>${esc(x(p.title))}</${h}><p>${esc(x(p.body))}</p>`).join(''),credit:w=>{const I=w.image;return `${esc(x(I.caption))}${w.id==='castle-angel'?'':` ${esc(I.credit)}.`} ${out(I.licenseUrl,I.license)} ${out(I.src,t('לראות בגודל מלא','See it full size'))} ${I.sourceIds.filter(s=>src[s]).slice(0,1).map(s=>out(src[s].url,x(src[s].label))).join(' ')}`},
  next:`<a class="btn" data-insight-link href="${url('musical')}?focus=craft%3Ahugo-art-onstage">${t('איך הציורים האלה הגיעו לבמה','How these drawings reached the stage')}<span class="arrow" aria-hidden="true">→</span></a>`}}
function html(ctx){const k=kit(ctx);if(!k)return '';const {t,works,name,art,words,credit,next}=k;
 return `<span id="hugo-ink" tabindex="-1"></span><section class="ink" aria-labelledby="ink-title"><div class="ink-in"><header><h2 id="ink-title">${t('הוגו גם צייר','Hugo also drew')}</h2><p>${t('שלושה ציורים שלו. בחרו אחד והתקרבו.','Three of his drawings. Pick one and come closer.')}</p></header>
 <fieldset class="ink-wall"><legend class="sr-only">${t('בחירת ציור','Choose a drawing')}</legend>${works.map((w,i)=>{const {W,H,img}=art(w);return `<label class="ink-frame" style="--w:${W};--h:${H}"><input type="radio" name="ink" value="${esc(w.id)}" ${i?'':'checked'}><span class="ink-art">${img}</span><b>${name(w)}</b></label>`}).join('')}</fieldset>
 <div class="ink-words">${works.map((w,i)=>`<div data-ink="${esc(w.id)}" ${i?'':'data-on'}><div>${words(w,'h3')}</div><p class="ink-credit">${credit(w)}</p></div>`).join('')}</div>
 <p class="ink-next">${next}</p></div></section>${ViewBar.html({lang:ctx.lang,how:['לחצו על ציור כדי להאיר אותו ולקרוא עליו. במחשב, העבירו את העכבר על הציור המואר כדי להתקרב.','Press a drawing to light it and read about it. On a computer, move the mouse over the lit drawing to come closer.']})}`}
// The classic view: the drawings one under the other, with all their words open.
function classic(room,ctx,at){const {t,works,name,art,words,credit,next}=kit(ctx);
 room.innerHTML=`<h2>${t('הוגו גם צייר','Hugo also drew')}</h2>${ViewBar.chips('ink-go',t('לקפוץ לציור','Go to a drawing'),works.map(w=>[w.id,name(w)]),at)}<ul class="classic-list">${works.map(w=>`<li data-at="${esc(w.id)}"><h3>${name(w)}</h3>${art(w).img}${words(w,'h4')}<small>${credit(w)}</small></li>`).join('')}</ul><p>${next}</p>`;
 room.addEventListener('change',e=>{at=e.target.value;room.querySelector(`[data-at="${at}"]`).scrollIntoView({block:'start'})});return {get:()=>at}}
function mount(el,ctx){if(!el.querySelector('.ink'))return;const words=[...el.querySelectorAll('[data-ink]')],fine=matchMedia('(hover: hover) and (pointer: fine)'),
 pick=e=>{if(e.target.name==='ink')words.forEach(w=>w.toggleAttribute('data-on',w.dataset.ink===e.target.value))},
 near=e=>{const a=e.target.closest?.('.ink-frame:has(:checked) .ink-art');if(!a||!fine.matches)return;const b=a.getBoundingClientRect();a.style.setProperty('--ox',(e.clientX-b.left)/b.width*100+'%');a.style.setProperty('--oy',(e.clientY-b.top)/b.height*100+'%')};
 el.addEventListener('change',pick);el.addEventListener('pointermove',near);
 const bar=ViewBar.mount(el,{stage:el.querySelector('.ink'),get:()=>el.querySelector('[name=ink]:checked').value,set:id=>{const i=el.querySelector(`[name=ink][value="${id}"]`);i.checked=true;pick({target:i})},classic:(room,at)=>classic(room,ctx,at)});
 return ()=>{bar();el.removeEventListener('change',pick);el.removeEventListener('pointermove',near)}}
Piece('hugo-ink',{html,mount,classic});
})();
