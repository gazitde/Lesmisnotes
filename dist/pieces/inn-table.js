/* The Thénardiers' table: five dishes, one recipe open at a time, and a cooking view that shows one step in large type.
   The recipes themselves are written by recipes.js. Ticks last for the visit, timers and the lit screen only while someone cooks. */
(()=>{'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SIZE={'bishops-bread-soup':['soup',900,655],'warm-brie':['dish-brie',868,381],'lemon-cream-fish':['dish-fish',844,299],'small-apple-turnover':['dish-turnover',756,517],'tahini-walnut-loaf':['dish-loaf',894,385]};
// Who sits at the table for each dish, as the novel passage beside the recipe tells it. The fish has no one of its own, so the hosts serve it.
const GUEST={'bishops-bread-soup':['bishop',205],'warm-brie':['grantaire',190],'lemon-cream-fish':['thenardiers',314],'small-apple-turnover':['gavroche',167],'tahini-walnut-loaf':['valjean',232]};
function html(ctx){
 const d=window.RECIPE_CONTENT;if(!d)return '';
 const he=ctx.lang==='he',t=(a,b)=>he?a:b,h=v=>esc(typeof v==='object'&&v?v[ctx.lang]:v);
 return `<section class="it" aria-labelledby="inn-table-title"><div class="it-room" aria-hidden="true"><picture><source media="(max-width: 760px) and (orientation: portrait)" srcset="/assets/sets/inn-p.webp"><img src="/assets/sets/inn.webp" width="1760" height="992" alt="" loading="lazy" decoding="async"></picture></div>
<div class="it-copy"><p class="it-sign" lang="fr" dir="ltr">Au Sergent de Waterloo</p><h2 id="inn-table-title">${t('האירוח מפוקפק. במטבח שלכם, אתם בעלי הבית.','The hospitality is questionable. In your kitchen, you’re in charge.')}</h2><p>${h(d.intro)}</p></div>
<figure class="it-guest"><img data-it="guest" src="/assets/cast/bishop-s.webp" srcset="/assets/cast/bishop-s.webp 1x, /assets/cast/bishop.webp 2x" width="205" height="480" alt="" loading="lazy" decoding="async"><figcaption data-it="says">${h(d.recipes[0].novelFoodLabel)}</figcaption></figure>
<div class="it-table"><nav class="it-dishes" aria-label="${t('בחירת מנה','Choose a dish')}">${d.recipes.map((r,i)=>{const [f,w,hh]=SIZE[r.id];return `<a class="it-dish is-${f}${i?'':' is-on'}" href="#recipe-${esc(r.id)}" data-recipe-jump="${esc(r.id)}"${i?'':' aria-current="true"'}><span class="it-plate"><img src="/assets/set/${f}.webp" width="${w}" height="${hh}" alt="" loading="lazy" decoding="async"></span><span class="it-card"><b>${h(r.title)}</b><small>${r.minutes} ${t('דקות','minutes')}</small></span></a>`}).join('')}</nav></div></section>${ViewBar.html({lang:ctx.lang,how:['לחצו על מנה בשולחן, והמתכון המלא שלה ייפתח מתחת לשולחן. הכפתור ״מבשלים, שלב אחרי שלב״ מראה בכל פעם שלב אחד, באותיות גדולות.','Press a dish on the table and its full recipe opens below the table. The button “Cook it, step by step” shows one step at a time, in large letters.']})}`;
}
// The classic view: a plain menu. The recipes, with every ingredient and step, already stand below it as text.
function classic(room,ctx,at){
 const d=window.RECIPE_CONTENT,t=(a,b)=>ctx.lang==='he'?a:b,h=v=>esc(v[ctx.lang]);
 room.innerHTML=`<h2>${t('התפריט','The menu')}</h2><p>${h(d.intro)}</p><p>${t('לחצו על מנה כדי לפתוח את המתכון שלה. המצרכים והשלבים כתובים מתחת לרשימה.','Press a dish to open its recipe. The ingredients and the steps are written below the list.')}</p><ul class="classic-list">${d.recipes.map(r=>`<li><a href="#recipe-${esc(r.id)}" data-recipe-jump="${esc(r.id)}"${r.id===at?' aria-current="true"':''}>${h(r.title)}</a><small>${h(r.course)}. ${r.minutes} ${t('דקות','minutes')}, ${h(r.servings)}. ${h(r.novelFoodLabel)}</small></li>`).join('')}</ul>`;
}
// The times a step states. For a range the first number is when to look, and the last is said beside it.
function times(text,he){
 const out=[];for(const m of text.matchAll(he?/(\d+)(?:[–-](\d+))?\s*דקות|כדקה/g:/(\d+)(?:[–-](\d+))?\s*minutes|about a minute/g))out.push({min:+(m[1]||1),max:+(m[2]||0)});return out;
}
// One sentence to a line, word for word.
const lines=text=>text.split(/(?<=\.)\s+(?=\S)/);
function mount(el,ctx){
 const he=ctx.lang==='he',t=(a,b)=>he?a:b,data=window.RECIPE_CONTENT,page=el.closest('.inn-page')||document,links=()=>[...el.querySelectorAll('[data-recipe-jump]')],cards=[...page.querySelectorAll('[data-recipe-card]')],abort=new AbortController(),on=(x,n,f,o)=>x.addEventListener(n,f,{signal:abort.signal,...o});
 function choose(id){if(!cards.some(c=>c.dataset.recipeCard===id))return;for(const c of cards)c.hidden=c.dataset.recipeCard===id?false:'until-found';for(const a of links()){const now=a.dataset.recipeJump===id;a.classList.toggle('is-on',now);if(now)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}guest(id)}
 function guest(id){const [who,w]=GUEST[id],img=el.querySelector('[data-it=guest]');el.querySelector('[data-it=says]').textContent=data.recipes.find(r=>r.id===id).novelFoodLabel[ctx.lang];if(img.src.includes('/'+who+'-s.'))return;img.srcset='';img.width=w;img.src=`/assets/cast/${who}-s.webp`;img.srcset=`/assets/cast/${who}-s.webp 1x, /assets/cast/${who}.webp 2x`;img.style.animation='none';void img.offsetWidth;img.style.animation=''}
 const fromHash=()=>{const id=(location.hash||'').match(/^#recipe-([\w-]+)$/)?.[1];if(id)choose(id);return id};
 choose(fromHash()||cards[0]?.dataset.recipeCard);if(fromHash())document.getElementById('recipe-'+fromHash())?.scrollIntoView({block:'start',behavior:'instant'});
 on(window,'hashchange',()=>{const id=fromHash();if(id)document.getElementById('recipe-'+id)?.scrollIntoView({block:'start',behavior:'instant'})});
 on(document,'inn-recipe',e=>choose(e.detail));
 // The browser's own search in the page opens the recipe that holds the words.
 for(const c of cards)on(c,'beforematch',()=>choose(c.dataset.recipeCard));
 // Arrow keys walk along the table.
 on(el,'keydown',e=>{const now=e.target.closest('[data-recipe-jump]'),row=now?[...now.closest('nav,ul').querySelectorAll('[data-recipe-jump]')]:[],i=row.indexOf(now),n=i<0?null:{ArrowRight:i+(he?-1:1),ArrowLeft:i+(he?1:-1),Home:0,End:row.length-1}[e.key];if(n!=null&&row[n]){e.preventDefault();row[n].focus()}});

 const bar=ViewBar.mount(el,{stage:el.querySelector('.it'),classic:room=>classic(room,ctx,cards.find(c=>!c.hidden)?.dataset.recipeCard)});

 /* ---- cooking ---- */
 let box=null,recipe=null,at=0,timers=[],tick=0,lock=null,sound=false,audio=null,opener=null;
 const clock=s=>{s=Math.max(0,Math.ceil(s));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
 const wake=async()=>{try{if(!lock&&box?.open&&!document.hidden){lock=await navigator.wakeLock?.request('screen')||null;lock?.addEventListener('release',()=>{lock=null});if(!box?.open)rest()}}catch{lock=null}};
 const rest=()=>{const l=lock;lock=null;l?.release?.().catch?.(()=>{})};
 const beep=()=>{if(!sound||!audio)return;for(const s of [0,.35,.7]){const o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+s;o.frequency.value=880;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.25,at+.02);g.gain.exponentialRampToValueAtTime(.0001,at+.28);o.connect(g).connect(audio.destination);o.start(at);o.stop(at+.3)}};
 const q=s=>box.querySelector(s);
 function build(){
  box=document.createElement('dialog');box.className='ck';box.setAttribute('aria-labelledby','ck-title');document.body.append(box);
  on(box,'click',click);on(box,'change',e=>{if(e.target.matches('[data-ck-sound]')){sound=e.target.checked;if(sound){audio??=window.AudioContext?new AudioContext():null;audio?.resume?.();beep()}}else if(window.InnKitchen.change(e)){const same=page.querySelector(`[data-recipe-check="${CSS.escape(e.target.dataset.recipeCheck)}"]`);if(same)same.checked=e.target.checked}});
  on(box,'keydown',e=>{if(e.target.matches('input'))return;const by={ArrowRight:he?-1:1,ArrowLeft:he?1:-1,PageDown:1,PageUp:-1}[e.key];if(by){e.preventDefault();go(at+by)}});
  on(box,'close',()=>{rest();label();opener?.focus?.({preventScroll:true})});
 }
 const steps=()=>recipe.steps[ctx.lang],last=()=>steps().length+1,title=()=>recipe.title[ctx.lang];
 function ingredients(){return `<ul class="ck-list">${recipe.ingredients[ctx.lang].map((v,i)=>{const key=`${recipe.id}:ingredient:${i}`,tied=page.querySelector(`[data-recipe-check="${CSS.escape(key)}"]`);return `<li><label><input type="checkbox" data-recipe-check="${esc(key)}"${tied?.checked?' checked':''}><span>${esc(v)}</span></label></li>`}).join('')}</ul>`}
 const mins=x=>x.min===1?t('דקה','1 minute'):`${x.min} ${t('דקות','minutes')}`;
 function body(){
  if(at===0)return `<h3 tabindex="-1">${t('קודם מוציאים הכול לשולחן','First, everything on the table')}</h3>${ingredients()}${recipe.equipment?`<p class="ck-small">${esc(recipe.equipment[ctx.lang])}</p>`:''}<p class="ck-small"><b>${t('אלרגנים: ','Allergens: ')}</b>${esc(recipe.allergens[ctx.lang])}</p>`;
  if(at===last())return `<img class="ck-done" src="/assets/set/${SIZE[recipe.id][0]}.webp" width="${SIZE[recipe.id][1]}" height="${SIZE[recipe.id][2]}" alt=""><h3 tabindex="-1">${t('בתיאבון','Enjoy your meal')}</h3><p class="ck-small">${t('עכשיו אפשר לבדוק את החשבון.','Now you may look at the bill.')}</p>${recipe.safety?`<p class="ck-small">${esc(recipe.safety[ctx.lang])}</p>`:''}`;
  const text=steps()[at-1],ts=times(text,he);
  return `<h3 tabindex="-1" class="ck-step">${lines(text).map(x=>`<span>${esc(x)}</span>`).join(' ')}</h3>${ts.length?`<div class="ck-times">${ts.map((x,i)=>`<button type="button" data-ck-time="${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.500" r="7.500"/><path d="M12 13.500V9M9.500 3h5M12 3v3"/></svg><span>${t('טיימר: ','Timer: ')}${mins(x)}${x.max?`<small>${t(`אחר כך בודקים, עד ${x.max} דקות`,`then check, up to ${x.max} minutes`)}</small>`:''}</span></button>`).join('')}</div>`:''}`;
 }
 function draw(focus){
  const n=steps().length,where=at===0?t('מה צריך','What you need'):at===last()?t('מוכן','Ready'):t(`שלב ${at} מתוך ${n}`,`Step ${at} of ${n}`);
  box.innerHTML=`<div class="ck-top"><div><h2 id="ck-title">${esc(title())}</h2><p>${where}</p></div><button type="button" class="ck-x" data-ck="close" aria-label="${t('לסגור את תצוגת הבישול','Close the cooking view')}"><span aria-hidden="true">×</span></button></div>
<div class="ck-dots" aria-hidden="true">${Array.from({length:n+2},(_,i)=>`<i class="${i===at?'is-on':i<at?'is-past':''}"></i>`).join('')}</div><div class="ck-timers" data-ck-timers></div>
<div class="ck-main${at&&at<last()?' has-side':''}"><div class="ck-body">${body()}</div>${at&&at<last()?`<details class="ck-side"${innerWidth>1000?' open':''}><summary>${t('המצרכים','Ingredients')}</summary>${ingredients()}</details>`:''}</div>
<div class="ck-foot"><label class="ck-sound"><input type="checkbox" data-ck-sound${sound?' checked':''}><span>${t('צליל כשהזמן נגמר','Sound when time is up')}</span></label><div><button type="button" data-ck="back"${at?'':' disabled'}>${t('אחורה','Back')}</button><button type="button" class="ck-next" data-ck="next">${at===last()?t('סיימנו','Done'):at===0?t('מתחילים לבשל','Start cooking'):t('הלאה','Next')}<span aria-hidden="true"> ${t('←','→')}</span></button></div></div><div class="sr-only" role="alert" data-ck-alarm></div>`;
  paint();if(focus)q('.ck-body h3')?.focus({preventScroll:true});box.scrollTop=0;
 }
 const go=n=>{if(n<0)return;if(n>last()){timers=[];box.close();at=0;label();return}at=n;draw(true)};
 function paint(){
  const host=box?.isConnected&&box.querySelector('[data-ck-timers]');if(!host)return;
  if(host.children.length!==timers.length||timers.some((x,i)=>+host.children[i].dataset.id!==x.id))host.innerHTML=timers.map(x=>`<div data-id="${x.id}"><b dir="ltr"></b><span></span><button type="button" data-ck-stop="${x.id}" aria-label="${t('להסיר את הטיימר של ','Remove the timer: ')}${mins(x)}"><span aria-hidden="true">×</span></button></div>`).join('');
  timers.forEach((x,i)=>{const e=host.children[i],left=(x.end-Date.now())/1000;e.classList.toggle('is-over',left<=0);e.firstChild.textContent=clock(left);e.children[1].textContent=left>0?t(`שלב ${x.step}`,`Step ${x.step}`):x.max?t(`עברו ${mins(x)}. בודקים, עד ${x.max}.`,`${mins(x)} are up. Check now, up to ${x.max}.`):t('הזמן עבר','Time is up')});
 }
 // The same button on the recipe leads back to a dish that is still cooking.
 function label(){for(const b of page.querySelectorAll('[data-recipe-cook]')){const mine=recipe&&b.dataset.recipeCook===recipe.id&&at>0,x=mine&&timers[0];b.querySelector('b').textContent=mine?t('חזרה לבישול','Back to cooking')+(x?' · '+clock((x.end-Date.now())/1000):''):t('מבשלים, שלב אחרי שלב','Cook it, step by step')}}
 function beat(){for(const x of timers)if(!x.rang&&Date.now()>=x.end){x.rang=true;beep();const a=box?.querySelector('[data-ck-alarm]');if(a)a.textContent=t(`שלב ${x.step}: הזמן עבר`,`Step ${x.step}: time is up`)}paint();if(!box?.open)label();if(!timers.length){clearInterval(tick);tick=0}}
 function click(e){
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ck==='close')box.close();else if(b.dataset.ck==='next')go(at+1);else if(b.dataset.ck==='back')go(at-1);
  else if(b.dataset.ckStop){timers=timers.filter(x=>x.id!==+b.dataset.ckStop);beat();q('.ck-body h3')?.focus({preventScroll:true})}
  else if(b.dataset.ckTime){const x=times(steps()[at-1],he)[+b.dataset.ckTime];timers.push({...x,id:Date.now()+timers.length,step:at,end:Date.now()+x.min*60000});tick||=setInterval(beat,500);beat()}
 }
 on(page,'click',e=>{const b=e.target.closest('[data-recipe-cook]');if(!b)return;const r=data.recipes.find(x=>x.id===b.dataset.recipeCook);if(!r)return;if(!box)build();if(recipe!==r){recipe=r;at=0;timers=[]}opener=b;draw();box.showModal();q('.ck-body h3')?.focus({preventScroll:true});wake()});
 on(document,'visibilitychange',()=>{if(!document.hidden){wake();beat()}});
 label();
 return ()=>{bar();abort.abort();clearInterval(tick);rest();audio?.close?.().catch?.(()=>{});box?.remove()};
}
Piece('inn-table',{html,mount,classic});
})();
