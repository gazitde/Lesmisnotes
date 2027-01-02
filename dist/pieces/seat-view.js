// A seat in the theatre, and the stage as it feels from there. The hall is a drawn one, built out of flat pieces in three dimensions, and the styles move the viewer inside it.
// The seats are radio buttons, so choosing one works with the arrow keys and without a script. The advice is the site's own text.
(()=>{'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// [id, which advice, name, what the drawing shows]
const SEATS=[
 ['front','close-up',['שורות ראשונות','Front rows'],['רואים כל הבעה, והראש קצת מורם.','You see every expression, with your head tilted up a little.']],
 ['middle','whole-stage',['אמצע האולם','Middle of the stalls'],['כל הבמה מולכם, והפנים עוד ברורות.','The whole stage is in front of you, and the faces are still clear.']],
 ['rear','value-overview',['סוף האולם','Back of the stalls'],['הבמה קטנה יותר, והיציע שמעליכם חותך את הקצה העליון שלה.','The stage is smaller, and the balcony above you cuts off the top of it.']],
 ['circle','whole-stage',['יציע ראשון','First balcony'],['מבט מלמעלה, שרואים בו גם את רצפת הבמה.','A view from above, with the floor of the stage in the picture too.']],
 ['upper','value-overview',['יציע עליון','Top balcony'],['הכול נפרש למטה, והשחקנים קטנים.','Everything is spread out below, and the actors are small.']],
 ['side','side',['בצד','At the side'],['קרובים מאוד, אבל חלק מהבמה מתחבא מאחורי המסגרת.','Very close, but part of the stage is hidden behind the frame.']]];
const CAST=[['thenardiers',-4,-4.4,314],['gavroche',3.7,-3.4,167],['valjean',-.3,-3,232],['fantine',-2.2,-2,188],['javert',1.9,-1.9,208]];
const rows=(from,to,step,floor,cls)=>{let s='';for(let z=from,i=0;z<=to;z+=step,i++)s+=`<i class="sv-row ${cls}" style="--z:${z.toFixed(1)};--y:${floor(z).toFixed(2)};--n:${i}"></i>`;return s};
function hall(){return `<div class="sv-view" aria-hidden="true">
<i class="sv-back"></i><i class="sv-floor"></i>${CAST.map(([id,x,z,w])=>`<i class="sv-pool" style="--x:${x};--z:${z}"></i>${['fantine','valjean','javert'].includes(id)?`<i class="sv-beam" style="--x:${x};--z:${z}"></i>`:''}<img class="sv-actor is-${id}" style="--x:${x};--z:${z};--w:${(w/480).toFixed(3)}" src="/assets/cast/${id}-s.webp" srcset="/assets/cast/${id}-s.webp 1x, /assets/cast/${id}.webp 2x" width="${w}" height="480" alt="" loading="lazy" decoding="async">`).join('')}
<i class="sv-leg" style="--x:-6.1;--z:-3.4"></i><i class="sv-leg" style="--x:6.1;--z:-3.4"></i><i class="sv-leg is-front" style="--x:-5.7;--z:-.35"></i><i class="sv-leg is-front" style="--x:5.7;--z:-.35"></i><i class="sv-valance"></i>
<i class="sv-frame is-left"></i><i class="sv-frame is-right"></i><i class="sv-frame is-top"></i><i class="sv-apron"></i><i class="sv-ground"></i><i class="sv-wall is-left"></i><i class="sv-wall is-right"></i>
${rows(2,20,1.05,z=>1.1-(z-2)*.09,'')}
<i class="sv-rail is-circle"></i><i class="sv-slab is-circle"></i>${rows(12.3,20,1.05,z=>-3.75-(z-12.3)*.42,'is-circle')}
<i class="sv-rail is-upper"></i><i class="sv-slab is-upper"></i>${rows(14.9,20,1.05,z=>-7.75-(z-14.9)*.62,'is-upper')}</div>`}
// The same hall cut in half: the stage on one side, the floors of seats facing it.
const map=`<svg viewBox="0 0 300 150" preserveAspectRatio="none" aria-hidden="true"><path class="sv-shell" d="M4 138V14Q4 2 16 2H286Q296 2 296 12V138Z"/><path class="sv-boards" d="M10 126H74V138H10Z"/><g class="sv-eyes">${[['front',98,115],['middle',170,110],['rear',252,104],['circle',214,62],['upper',246,17],['side',100,82]].map(([id,x,y])=>`<path class="is-${id}" d="M${x} ${y}L70 58V124Z"/>`).join('')}</g><path class="sv-steps" d="M84 138L292 120V138ZM186 92L292 62V74L186 98ZM214 50L292 22V34L214 56Z"/></svg>`;
// What the drawn hall and the plain list both say.
function kit({lang,R}){const t=(a,b)=>lang==='he'?a:b,x=a=>Array.isArray(a)?t(...a):a?.[lang]||a?.en||'',P=R.beforePractical,S=P.seats,by=Object.fromEntries(S.choices.map(c=>[c.id,c])),src=Object.fromEntries((R.sources||[]).map(s=>[s.id,s]));
 const out=(u,label)=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span class="sr-only">${t(' (נפתח בלשונית חדשה)',' (opens in a new tab)')}</span></a>`,links=l=>`<p class="sv-links">${l.map(k=>out(k.url,x(k.label))).join('')}</p>`;
 const tips=[...S.choices.map(c=>({id:c.id,title:x(c.label),consider:x(c.consider),tradeoff:x(c.tradeoff),check:x(c.check)})),{id:'side',title:t('לפני שלוקחים מקום בצד','Before taking a seat at the side'),consider:x(S.intro),check:x(by['value-overview'].check)}];
 return {t,x,tips,tell:c=>`<h4>${esc(c.title)}</h4><p>${esc(c.consider)}</p>${c.tradeoff?`<p>${esc(c.tradeoff)}</p>`:''}<p>${esc(c.check)}</p>`,title:t('איפה הייתם יושבים?','Where would you sit?'),caution:`<p>${esc(x(S.accessCaution))}</p>${links([...S.links])}`,
  access:esc(x(P.access.title)),team:`<p>${esc(x(P.access.body))}</p><p><b>${t('צוות הנגישות של התיאטרון בלונדון','The London theatre’s access team')}</b><br><a href="mailto:${esc(P.access.contact.email)}" dir="ltr">${esc(P.access.contact.email)}</a><br><span dir="ltr">${esc(P.access.contact.phoneDisplay)}</span></p>${links(P.access.links)}`}}
function html(ctx){const {t,x,tips,tell,title,caution,access,team}=kit(ctx);
 return `<section class="sv" id="seat-advice" tabindex="-1" aria-labelledby="sv-title">${hall()}
<header class="sv-head"><h2 id="sv-title">${title}</h2><p>${t('בחרו מקום, וראו את הבמה משם.','Choose a seat and see the stage from there.')}</p></header>
<div class="sv-dock"><fieldset class="sv-map"><legend class="sr-only">${t('מקום באולם','A place in the theatre')}</legend>${map}<span class="sv-here" aria-hidden="true">${t('הבמה','Stage')}</span>${SEATS.map(([id,c,name],i)=>`<label class="is-${id}"><input type="radio" name="sv-seat" id="sv-${id}" value="${id}" data-seat-choice="${c}"${i===1?' checked':''}><span>${esc(x(name))}</span></label>`).join('')}</fieldset>
<div class="sv-tell" aria-live="polite">${SEATS.map(([id,,name,feel])=>`<div class="sv-feel" data-for="${id}"><h3>${esc(x(name))}</h3><p>${esc(x(feel))}</p></div>`).join('')}${tips.map(c=>`<div class="sv-advice" data-for="${SEATS.filter(s=>s[1]===c.id).map(s=>s[0]).join(' ')}">${tell(c)}</div>`).join('')}</div></div>
<div class="sv-foot"><p>${t('זה אולם מצויר. הוא נותן תחושה, ולא מראה מה רואים ממושב מסוים בתיאטרון אמיתי.','This is a drawn theatre. It gives you a feeling, not the view from a particular seat in a real one.')}</p>${caution}
<details class="sv-access"><summary>${access}</summary>${team}</details></div></section>${ViewBar.html({lang:ctx.lang,how:['לחצו על מקום באולם והבמה תופיע כמו שהיא נראית משם. אפשר גם לגרור את התמונה כדי להביט לצדדים.','Press a place in the theatre and the stage appears as it looks from there. You can also drag the picture to look around.']})}`}
// The classic view: what one sees from each seat, and what to check before buying it.
function classic(room,ctx,at){const {t,x,tips,tell,title,caution,access,team}=kit(ctx);
 room.innerHTML=`<h2>${title}</h2><p>${t('מה רואים מכל מקום, ומה כדאי לבדוק לפני שקונים כרטיס.','What you see from each place, and what to check before you buy a ticket.')}</p>${ViewBar.chips('sv-go',t('לקפוץ למקום','Go to a place'),SEATS.map(([id,,name])=>[id,esc(x(name))]),at)}<ul class="classic-list">${SEATS.map(([id,tip,name,feel])=>`<li data-at="${id}"><h3>${esc(x(name))}</h3><p>${esc(x(feel))}</p>${tell(tips.find(c=>c.id===tip))}</li>`).join('')}</ul><p>${t('התיאורים הם של אולם מצויר. הם נותנים תחושה, ולא מתארים מושב מסוים בתיאטרון אמיתי.','The descriptions are of a drawn theatre. They give you a feeling, not the view from a particular seat in a real one.')}</p>${caution}<h3>${access}</h3>${team}`;
 room.addEventListener('change',e=>{at=e.target.value;room.querySelector(`[data-at="${at}"]`).scrollIntoView({block:'start'})});return {get:()=>at}}
function mount(el,ctx){const root=el.querySelector('.sv'),view=root.querySelector('.sv-view');let from=null,x=0,y=0;
 const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.hasAttribute('data-still');
 const turn=(a,b)=>{x=Math.max(-16,Math.min(16,a));y=Math.max(-9,Math.min(9,b));view.style.setProperty('--lx',x.toFixed(2)+'deg');view.style.setProperty('--ly',y.toFixed(2)+'deg')};
 // Turn your head: the mouse does it gently, a finger or a pressed button does it for real.
 const down=e=>{if(!e.button)from=[e.clientX,e.clientY,x,y]},move=e=>{if(!from&&e.pointerType!=='mouse')return;view.setAttribute('data-look','');const r=view.getBoundingClientRect();if(from){turn(from[2]-(e.clientX-from[0])/r.width*50,from[3]+(e.pointerType==='touch'?0:(e.clientY-from[1])/r.height*24))}else if(e.pointerType==='mouse'&&!still())turn(((e.clientX-r.left)/r.width-.5)*7,-((e.clientY-r.top)/r.height-.5)*4)},up=()=>{from=null},leave=()=>{if(!from)turn(0,0)};
 const change=()=>{from=null;view.removeAttribute('data-look');turn(0,0)};
 root.addEventListener('change',change);view.addEventListener('pointerdown',down);view.addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);view.addEventListener('pointerleave',leave);
 const bar=ViewBar.mount(el,{stage:root,get:()=>root.querySelector('[name=sv-seat]:checked').value,set:id=>{root.querySelector('#sv-'+id).checked=true;change()},classic:(room,at)=>{const back=ViewBar.lend([root],'id');room.id='seat-advice';room.tabIndex=-1;return {...classic(room,ctx,at),end:back}}});
 return ()=>{bar();removeEventListener('pointerup',up);removeEventListener('pointercancel',up)}}
Piece('seat-view',{html,mount,classic});
})();
