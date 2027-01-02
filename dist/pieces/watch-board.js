// Where the show plays in the coming months: a board of lights, one bar for each production, and a ticket for each city of the chosen month.
// The list of tickets is the page; the board above it repeats the same runs as a picture, so it is hidden from screen readers.
(()=>{'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MON={he:['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'],en:['January','February','March','April','May','June','July','August','September','October','November','December']};
const D=()=>window.WORLD_STAGES,pad=n=>String(n).padStart(2,'0');
const today=()=>{const c=D().checked;if(window.__PRERENDER_STATIC)return c;const d=new Date(),s=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;return s<c?c:s};
const day=(s,lang)=>{const[y,m,d]=s.split('-');return !m?y:!d?`${MON[lang][m-1]} ${y}`:lang==='he'?`${+d} ב${MON.he[m-1]} ${y}`:`${+d} ${MON.en[m-1]} ${y}`};
const last=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
// A date as a place on the strip: months since year 0, with the day as a fraction.
const place=(s,end)=>{const[y,m,d]=s.split('-').map(Number),mm=m||(end?12:1),n=last(y,mm);return y*12+mm-1+(d?(end?d:d-1)/n:end?1:0)};
const region=cc=>['US','CA','PR','DO'].includes(cc)?'america':['JP','AU'].includes(cc)?'asia':'europe';
const km=(a,b)=>{const r=Math.PI/180,x=Math.sin((b.la-a.la)*r/2)**2+Math.cos(a.la*r)*Math.cos(b.la*r)*Math.sin((b.lo-a.lo)*r/2)**2;return Math.round(2*6371*Math.asin(Math.sqrt(x))/10)*10};
const BASES=['tel-aviv','london','new-york','paris','toronto','sydney','tokyo','madrid','berlin','mexico-city'];
// Runs that have ended drop out by themselves. A run with no closing date yet is shown for its first two months.
function runs(){const now=today(),list=[];for(const c of D().cities)for(const p of c.p){const from=place(p.f),till=p.t?place(p.t,true):p.o?Infinity:from+2,tba=p.f.length===4&&!p.t&&!p.o;if(tba?p.f<now.slice(0,4):p.o?false:p.t?(p.t+'-31').slice(0,10)<now:from+2<place(now))continue;if(tba&&p.f<=D().checked.slice(0,4))continue;list.push({c,p,tba,from,till:tba?from+12:till,open:!p.t&&!tba,now:p.f<=now,r:region(c.cc)})}return list.sort((a,b)=>a.tba-b.tba||(a.p.f<b.p.f?-1:1))}
function when({p,tba,now,open},lang){const t=(he,en)=>lang==='he'?he:en;if(tba)return t(`${p.f}, המועדים עוד לא פורסמו`,`${p.f}, no dates yet`);if(now&&!(open&&!p.o))return p.t?t('עד ','Until ')+day(p.t,lang):t('מאז ','Since ')+day(p.f,lang);if(p.t===p.f)return day(p.f,lang);return p.t?`${day(p.f,lang)} ${t('עד','to')} ${day(p.t,lang)}`:t('מ־','From ')+day(p.f,lang)+(open?t(', תאריך הסיום עוד לא ידוע',', no closing date yet'):'')}
const official=p=>(p.u.find(([u])=>!/wikipedia|mtishows|substack/.test(u))||p.u[0])[0];
// Some runs are known only from a newspaper or a rights holder; their link says source, not tickets.
const PRESS=/wikipedia|mtishows|substack|ynet|dailymemphian|elnuevodia|musicalpuls|paris\.fr/;
function ticket(x,lang){const t=(he,en)=>lang==='he'?he:en,L=v=>typeof v==='string'?v:v?.[lang]||v?.en||'',{c,p}=x;
 return `<li class="wb-ticket${x.tba?' is-waiting':''}" data-id="${esc(p.id)}"><div class="wb-paper"><h3><a class="show-city" href="/${lang}/world/${c.s}/">${esc(L(c.n))}</a> <small data-km></small></h3><p class="show-when">${esc(when(x,lang))}</p><p class="show-place"><bdi>${esc(L(p.v).replace(/ \(since .*$/,''))}</bdi>, ${esc(L(c.c))}${p.l?`. ${t('ב'+L(p.l),'In '+L(p.l))}`:''}</p><p class="wb-note">${esc(L(p.h))}</p></div><a class="show-source" href="${esc(official(p))}" target="_blank" rel="noopener noreferrer"><span>${PRESS.test(official(p))?t('למקור','Source'):t('לכרטיסים ולפרטים','Tickets and details')}</span><span class="wb-sr"> ${esc(L(c.n))} ${t('(נפתח בלשונית חדשה)','(opens in a new tab)')}</span></a></li>`}
Piece('watch-board',{
 html({lang}){if(!D())return '';const t=(he,en)=>lang==='he'?he:en,L=v=>v?.[lang]||v?.en||'',list=runs(),places=new Set(list.map(x=>x.c.cc)).size,waiting=list.find(x=>x.tba&&x.c.cc==='IL'),tickets=lang==='he'?[...list.filter(x=>x.tba),...list.filter(x=>!x.tba)]:list;
  return `<section class="wb" aria-labelledby="show-calendar-title"><div class="wb-wrap"><h2 id="show-calendar-title">${t('מה מציגים, חודש אחר חודש','What’s on, month by month')}</h2>${waiting&&lang==='he'?`<p class="wb-haifa"><a href="#haifa-season">חיפה 2027: עוד אין מועדים. מה ידוע?</a></p>`:''}
  <form class="wb-choose"><fieldset><legend>${t('איפה בעולם','Where in the world')}</legend>${[['all',t('בכל העולם','Everywhere')],['europe',t('ישראל ואירופה','Israel and Europe')],['america',t('אמריקה','The Americas')],['asia',t('אסיה והפסיפיק','Asia and the Pacific')]].map(([v,n],i)=>`<label><input type="radio" name="wb-region" value="${v}"${i?'':' checked'}><span>${n}</span></label>`).join('')}</fieldset><label class="wb-near"><span>${t('הכי קרוב אל','Nearest to')}</span> <select name="wb-base">${BASES.map(s=>D().cities.find(c=>c.s===s)).filter(Boolean).map(c=>`<option value="${c.s}"${c.s===(lang==='he'?'tel-aviv':'london')?' selected':''}>${esc(L(c.n))}</option>`).join('')}</select></label></form>
  <div class="wb-month"><button type="button" data-step="-1" aria-label="${t('החודש הקודם','Previous month')}"></button><p aria-live="polite"><b></b><span></span></p><button type="button" data-step="1" aria-label="${t('החודש הבא','Next month')}"></button></div></div>
  <div class="wb-board"><div class="wb-strip"><div class="wb-rail"><div class="wb-names" aria-hidden="true"></div><input type="range" min="0" value="0" step="1" aria-label="${t('חודש','Month')}"><img class="wb-runner" src="/assets/cast/gavroche-s.webp" width="33" height="95" alt="" loading="lazy" decoding="async"></div><div class="wb-lights" aria-hidden="true"><i class="wb-beam"></i><div class="wb-bars"></div></div></div></div>
  <div class="wb-wrap"><p class="wb-none" hidden><span></span> <button type="button" data-next></button></p><ol class="wb-tickets">${tickets.map(x=>ticket(x,lang)).join('')}</ol><p class="wb-more" hidden><button type="button" data-more></button></p>
  <p class="wb-checked">${t(`${list.length} הפקות ב־${places} מדינות ואזורים, נכון ל־${day(D().checked,lang)}. לפני שמזמינים, בדקו את המועדים באתר התיאטרון.`,`${list.length} productions in ${places} countries and territories, as of ${day(D().checked,lang)}. Confirm dates with the theatre before you book.`)} <a href="/${lang}/world/">${t('כל ההפקות על הגלובוס, מ־1980','Every production on the globe, since 1980')}</a></p></div></section>${window.ViewBar?.html({lang,how:['כל שורת אורות היא הפקה אחת, מהיום שבו היא עולה ועד שהיא יורדת. בחרו חודש, והכרטיסים שמתחת יראו מה מוצג אז ואיפה.','Each row of lights is one production, from its first day to its last. Choose a month, and the tickets below show what is on then and where.'],tools:`<select data-wb-jump aria-label="${t('לקפוץ לעיר','Jump to a city')}"><option value="">${t('לקפוץ לעיר','Jump to a city')}</option></select>`})||''}`},
 mount(el,ctx){let end=null,dead=false;const go=()=>{if(!dead&&el.isConnected){if(!el.querySelector('.wb'))el.innerHTML=this.html(ctx);end=live(el,ctx)}};
  if(D())go();else{const s=document.createElement('script');s.src='/world-data.js';s.onload=go;document.head.append(s)}
  return ()=>{dead=true;end?.()}}
});
function live(el,{lang}){const t=(he,en)=>lang==='he'?he:en,$=s=>el.querySelector(s),root=$('.wb'),L=v=>typeof v==='string'?v:v?.[lang]||v?.en||'',list=runs(),byId=new Map(list.map(x=>[x.p.id,x]));
 const T0=Math.floor(place(today())),N=Math.ceil(Math.max(...list.map(x=>x.till===Infinity?0:x.open?Math.floor(x.from)+1:x.till)))-T0;
 const items=new Map([...el.querySelectorAll('.wb-ticket')].map(li=>[li.dataset.id,li])),strip=$('.wb-strip'),bars=$('.wb-bars'),range=$('input[type=range]'),ol=$('.wb-tickets');
 let m=0,where='all',base=$('select').value,lead='',all=false,width=0,drag=null;
 const name=i=>{const a=T0+i;return `${MON[lang][a%12]} ${Math.floor(a/12)}`};
 const plays=(x,i)=>!x.tba&&x.from<T0+i+1&&x.till>T0+i,inside=x=>where==='all'||x.r===where,at=i=>list.filter(x=>inside(x)&&plays(x,i));
 const home=()=>D().cities.find(c=>c.s===base);
 let flat=null;
 range.max=N-1;root.classList.add('is-live');
 $('.wb-names').innerHTML=Array.from({length:N},(_,i)=>{const a=T0+i,k=a%12;return `<span${k===0||i===0?` data-year="${Math.floor(a/12)}"`:''}><b>${MON[lang][k]}</b><i>${k+1}</i></span>`}).join('');
 // The bars: each run takes the first row where it and its name fit.
 function lay(){const w=strip.clientWidth;if(!w)return;width=w;const mw=w/N,small=w<760,em=parseFloat(getComputedStyle(document.documentElement).fontSize)/16,row=small?11:29*em,bulb=small?8:14,gap=small?3:12,out=[];let top=small?12:18;strip.style.setProperty('--mw',mw+'px');strip.classList.toggle('is-short',mw<80*em);
  for(const r of ['europe','america','asia']){if(where!=='all'&&where!==r)continue;const rows=[],mine=list.filter(x=>x.r===r).sort((a,b)=>b.tba-a.tba||Math.max(a.from,T0)-Math.max(b.from,T0)||b.till-a.till),head=top;
   for(const x of mine){const a=Math.max(0,x.from-T0)*mw,b=Math.min(N,x.till-T0)*mw,long=Math.max(1,Math.round((b-a)/bulb))*bulb,label=L(x.c.n).split(',')[0]+(x.tba?', '+x.p.f:''),text=label.length*8.4*em+16,fits=long>text+bulb*4;
    // A name stands after its lights, before them, or over them when they are many; whichever takes the first free row.
    const ways=small||fits?[['',a,a+long+gap]]:[['',a,a+long+text+gap],['is-flip',a-text,a+long+gap]].filter(([,s,e])=>s>=0&&e<=w+gap);if(!ways.length)ways.push(['is-flip',a-text,w]);
    let k=0,way;while(!(way=ways.find(([,s,e])=>(rows[k]||[]).every(([f,g])=>s>=g||e<=f))))k++;(rows[k]||=[]).push([way[1],way[2]]);
    out.push(`<span class="wb-run${x.tba?' is-waiting':''}${x.open?' is-open':''}${fits?' is-wide':''} ${way[0]}" data-id="${esc(x.p.id)}" style="inset-inline-start:${a.toFixed(1)}px;top:${top+k*row}px;--w:${long}px"><i></i>${small?'':`<b>${esc(label)}</b>`}</span>`)}
   top+=rows.length*row;out.push(`<b class="wb-region is-${r}" style="top:${head}px;height:${top-head}px">${{europe:t('ישראל ואירופה','Israel and Europe'),america:t('אמריקה','The Americas'),asia:t('אסיה והפסיפיק','Asia and the Pacific')}[r]}</b>`);top+=small?14:20}
  bars.innerHTML=out.join('');bars.parentNode.style.height=top+4+'px';light()}
 function light(){for(const b of bars.querySelectorAll('.wb-run')){const x=byId.get(b.dataset.id);b.classList.toggle('is-lit',plays(x,m));b.classList.toggle('is-lead',x.p.id===lead)}}
 function draw(){const from=home(),on=at(m),far=x=>km(from,x.c),waiting=list.filter(x=>x.tba&&inside(x)&&Math.floor((T0+m)/12)===+x.p.f);
  on.sort((a,b)=>(b.p.id===lead)-(a.p.id===lead)||far(a)-far(b));const order=lang==='he'?[...waiting,...on]:[...on,...waiting],cap=innerWidth<760?4:6;
  for(const li of items.values()){li.hidden=true;li.classList.remove('is-lead')}
  order.forEach((x,i)=>{const li=items.get(x.p.id);ol.append(li);li.hidden=!all&&order.length>cap+1&&i>=cap;li.classList.toggle('is-lead',x.p.id===lead);li.querySelector('[data-km]').textContent=from.s===x.c.s?'':far(x).toLocaleString(lang==='he'?'he-IL':'en-GB')+t(' ק״מ',' km')});
  const more=order.length-cap,rest=!all&&order.length>cap+1;$('.wb-more').hidden=!rest;if(rest)$('[data-more]').textContent=t(`עוד ${more} הפקות החודש`,`${more} more this month`);
  const count=on.length===1?t('הפקה אחת על הבמה','One production on stage'):on.length?t(`${on.length} הפקות על הבמה`,`${on.length} productions on stage`):t('אין הצגות החודש','Nothing on this month');
  $('.wb-month b').textContent=name(m);$('.wb-month p span').textContent=count;
  const none=$('.wb-none');none.hidden=on.length>0;if(!on.length){let i=m+1;while(i<N&&!at(i).length)i++;if(i>=N){i=m-1;while(i>=0&&!at(i).length)i--}const b=$('[data-next]');none.querySelector('span').textContent=t('באזור הזה אין הצגות החודש.','Nothing is on in this region this month.');b.hidden=i<0;b.dataset.next=i;if(i>=0)b.textContent=t('אל ','Go to ')+name(i)}
  range.value=m;range.setAttribute('aria-valuetext',`${name(m)}, ${count}`);strip.style.setProperty('--m',m);
  for(const [s,stop] of [[-1,m===0],[1,m===N-1]])$(`[data-step="${s}"]`).disabled=stop;
  [...$('.wb-names').children].forEach((s,i)=>s.classList.toggle('is-now',i===m));light()}
 function month(i){i=Math.max(0,Math.min(N-1,i));if(i===m)return;$('.wb-runner').classList.toggle('is-back',i<m);m=i;all=false;draw()}
 const spot=e=>{const b=strip.getBoundingClientRect(),x=(lang==='he'?b.right-e.clientX:e.clientX-b.left);return Math.max(0,Math.min(N-1,Math.floor(x/b.width*N)))};
 const on={
  input(e){if(e.target===range){lead='';month(+range.value)}},
  change(e){if(e.target.matches('[data-wb-jump]')){if(e.target.value)find(e.target.value)}else if(e.target.name==='wb-region'){where=e.target.value;lead='';all=false;lay();draw()}else if(e.target.name==='wb-base'){base=e.target.value;lead='';draw()}},
  submit(e){e.preventDefault()},
  click(e){const s=e.target.closest('[data-step]'),n=e.target.closest('[data-next]');if(s){lead='';month(m+ +s.dataset.step)}else if(n){month(+n.dataset.next);range.focus({preventScroll:true})}else if(e.target.closest('[data-more]')){const n=ol.querySelectorAll('li:not([hidden])').length;all=true;draw();ol.querySelectorAll('li:not([hidden])')[n]?.querySelector('a').focus({preventScroll:true})}}
 };
 for(const k in on)el.addEventListener(k,on[k]);
 // Touch the lights, or drag along them. A touch on a run brings its ticket to the front. A finger that scrolls the page changes nothing.
 const lights=$('.wb-lights'),pick=e=>{const x=byId.get(e.target.closest?.('.wb-run')?.dataset.id),i=spot(e);if(x?.tba)return;lead=x?x.p.id:'';const to=x&&!plays(x,i)?Math.max(0,Math.floor(x.from)-T0):i;if(to===m)draw();else month(to)};
 const down=e=>{if(e.button)return;drag=[e.clientX,e.pointerType!=='mouse'];if(!drag[1])pick(e)},move=e=>{if(!drag||Math.abs(e.clientX-drag[0])<8)return;drag[1]=false;drag[0]=-1e4;const i=spot(e);if(i!==m){lead='';month(i)}},up=e=>{if(drag&&drag[1]&&e.type==='pointerup')pick(e);drag=null};
 lights.addEventListener('pointerdown',down);lights.addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
 const ro=new ResizeObserver(()=>{if(strip.clientWidth!==width){lay();draw()}});ro.observe(strip);lay();draw();
 // One city out of all of them: its first month on the board and its ticket in front, or its line in the plain list.
 function find(id){if(flat)return flat(id);const x=byId.get(id);if(!inside(x))region_('all');lead=id;m=Math.max(0,Math.min(N-1,(x.tba?+x.p.f*12:Math.floor(x.from))-T0));all=x.tba;draw();const li=items.get(id);li.scrollIntoView({block:'center'});li.querySelector('a').focus({preventScroll:true})}
 function region_(r){where=r;const i=$(`[name=wb-region][value=${r}]`);if(i)i.checked=true;lay()}
 // Everything in one list, for a visitor who asked for it. Month and place come along from the board and go back to it.
 function classic(room,c){const f={month:c.month,where:c.where,q:''},lands=[...new Map(list.map(x=>['cc-'+x.c.cc,L(x.c.c)]))].sort((a,b)=>a[1].localeCompare(b[1],lang)),opts=(a,on)=>a.map(([v,n])=>`<option value="${v}"${v===on?' selected':''}>${esc(n)}</option>`).join('');let mark=c.lead;
  const month=(x,i)=>x.tba?Math.floor((T0+i)/12)===+x.p.f:plays(x,i),order=lang==='he'?[...list.filter(x=>x.tba),...list.filter(x=>!x.tba)]:list,low=s=>s.toLowerCase().replace(/[׳״'’"]/g,''),text=x=>low([x.c.n.he,x.c.n.en,x.c.c.he,x.c.c.en,L(x.p.v)].join(' '));
  room.innerHTML=`<h3>${t('כל ההפקות ברשימה אחת','Every production in one list')}</h3><p><button type="button" class="vb-button" data-back>${t('חזרה אל לוח האורות','Back to the board of lights')}</button></p><div class="wb-filters"><label class="classic-find">${t('חודש','Month')}<select data-f="month">${opts([['',t('כל החודשים','Every month')],...Array.from({length:N},(_,i)=>[String(i),name(i)])],f.month)}</select></label><label class="classic-find">${t('מדינה או אזור','Country or region')}<select data-f="where">${opts([['all',t('בכל העולם','Everywhere')],['europe',t('ישראל ואירופה','Israel and Europe')],['america',t('אמריקה','The Americas')],['asia',t('אסיה והפסיפיק','Asia and the Pacific')],...lands],f.where)}</select></label><label class="classic-find">${t('לחפש עיר או תיאטרון','Find a city or theatre')}<input type="search" data-f="q" autocomplete="off"></label></div><p class="classic-count" role="status"></p><ol class="classic-list"></ol>`;
  const r=s=>room.querySelector(s);
  function draw(){const on=order.filter(x=>(f.where==='all'||x.r===f.where||'cc-'+x.c.cc===f.where)&&(f.month===''||month(x,+f.month))&&text(x).includes(f.q));
   r('ol').innerHTML=on.map(x=>`<li data-id="${esc(x.p.id)}" tabindex="-1"${x.p.id===mark?' aria-current="true"':''}><b><a href="/${lang}/world/${x.c.s}/">${esc(L(x.c.n))}</a></b>, ${esc(L(x.c.c))}<p><b>${esc(when(x,lang))}</b></p><p><bdi>${esc(L(x.p.v).replace(/ \(since .*$/,''))}</bdi>${x.p.l?`. ${t('ב'+L(x.p.l),'In '+L(x.p.l))}`:''}</p><p>${esc(L(x.p.h))}</p><a class="wb-out" href="${esc(official(x.p))}" target="_blank" rel="noopener noreferrer">${PRESS.test(official(x.p))?t('למקור','Source'):t('לכרטיסים ולפרטים','Tickets and details')}<span class="wb-sr"> ${esc(L(x.c.n))} ${t('(נפתח בלשונית חדשה)','(opens in a new tab)')}</span></a></li>`).join('');
   r('.classic-count').textContent=on.length?t(`${on.length} מתוך ${list.length} הפקות`,`${on.length} of ${list.length} productions`):t('אין הפקה כזאת ברשימה. נסו חודש או מקום אחר.','Nothing in the list matches. Try another month or place.')}
  const change=e=>{const k=e.target.dataset.f;if(!k)return;f[k]=k==='q'?low(e.target.value.trim()):e.target.value;draw()};
  room.addEventListener('change',change);room.addEventListener('input',change);room.addEventListener('click',e=>{if(e.target.closest('[data-back]'))$('[data-vb-switch]').click()});
  const land=()=>{const li=mark&&r(`[data-id="${mark}"]`);li?.scrollIntoView({block:'center'});return li};
  flat=id=>{mark=id;Object.assign(f,{month:'',where:'all',q:''});for(const i of room.querySelectorAll('[data-f]'))i.value=f[i.dataset.f];draw();land()?.focus({preventScroll:true})};
  draw();return {get:()=>({month:f.month,where:f.where.startsWith('cc-')?region(f.where.slice(3)):f.where,lead:mark}),end(){flat=null}}}
 const jump=$('[data-wb-jump]');if(jump){const twice=s=>list.filter(x=>x.c.s===s).length>1;jump.insertAdjacentHTML('beforeend',[...list].sort((a,b)=>L(a.c.n).localeCompare(L(b.c.n),lang)).map(x=>`<option value="${esc(x.p.id)}">${esc(L(x.c.n)+(twice(x.c.s)?', '+when(x,lang):''))}</option>`).join(''))}
 const view=window.ViewBar?.mount(el,{stage:['.wb-choose','.wb-month','.wb-board','.wb-none','.wb-tickets','.wb-more'].map($),get:()=>({month:m?String(m):'',where,lead}),set(c){lead=c.lead;m=+c.month;all=false;region_(c.where);draw()},classic});
 return ()=>{view?.();ro.disconnect();removeEventListener('pointerup',up);removeEventListener('pointercancel',up)}}
})();
