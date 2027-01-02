// The show on stage in Israel: choose a year and the light, the puppets and the names change. Choose a puppet to follow one role across the years.
// The years and the books are radio buttons and the styles do the rest, so the page also works before its script arrives, and without it.
(()=>{'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SIZE={valjean:[464,960],javert:[416,960],fantine:[376,960],eponine:[294,960],marius:[356,960],thenardiers:[628,960],enjolras:[380,960]};
const ORDER=['thenardiers','fantine','javert','valjean','eponine','marius','enjolras'];
const PUPPET={fisher:'valjean',yeyni:'javert',gal:'fantine',aharon:'eponine',toledano:'marius',cohen:'thenardiers',dayan:'thenardiers',dadon:'valjean',sadeh:'javert',mesika:'fantine',skaat:'marius',dalumi:'eponine',bartal:'enjolras',kushnir:'thenardiers',laslo:'thenardiers'};
const FISHER={he:'דודו פישר',en:'Dudu Fisher'},VALJEAN={he:'ז׳אן ולז׳אן',en:'Jean Valjean'};
// Every line here is taken from the sections below it on the page.
const YEARS=[
 {y:'1987',set:'barricade',where:{he:'הקאמרי',en:'Cameri'},line:{he:'בימוי: סטיבן פימלוט. תרגום: אהוד מנור. ניהול מוזיקלי: אלדד שרים.',en:'Directed by Stephen Pimlott. Translation: Ehud Manor. Musical direction: Eldad Shrem.'},group:'cameri-cast'},
 {y:'1993',set:'night',where:{he:'ברודוויי',en:'Broadway'},line:{he:'2 בנובמבר: דודו פישר נכנס לתפקיד ולז׳אן כמחליף.',en:'2 November: Dudu Fisher joins as a replacement Valjean.'},cast:[{name:FISHER,role:VALJEAN,who:'valjean'}]},
 {y:'1999',set:'bridge',where:{he:'המשכן',en:'Tel Aviv'},line:{he:'המשכן לאמנויות הבמה. הפקת צמח ועופר. בימוי: טים סאפל, בשיתוף מלי סטיל.',en:'Tel Aviv Performing Arts Center. The Tzemach and Ofer production. Directed by Tim Supple with Maly Stille.'},cast:[{name:{he:'ששי קשת',en:'Sassi Keshet'},role:{he:'ז׳אבר',en:'Javert'},who:'javert'},{name:{he:'דודו פישר ויבגני שפובלוב',en:'Dudu Fisher and Yevgeny Shapovalov'},role:VALJEAN,who:'valjean'}]},
 {y:'2016',set:'theatre',where:{he:'הבימה',en:'Habima'},line:{he:'בימוי: משה קפטן. תרגום: אהוד מנור. ניהול מוזיקלי: יוסי בן נון.',en:'Directed by Moshe Kepten. Translation: Ehud Manor. Musical direction: Yossi Ben Nun.'},group:'habima-cast'},
 {y:'2027',set:'theatre',where:{he:'חיפה',en:'Haifa'},line:{he:'בימוי: משה קפטן. המועדים עוד לא פורסמו.',en:'Directed by Moshe Kepten. No dates yet.'},cast:[]}];
const castOf=(year,I)=>(year.cast||I.castGroups.find(g=>g.id===year.group).cards.map(c=>({...c,who:PUPPET[c.id]}))).slice().sort((a,b)=>ORDER.indexOf(a.who)-ORDER.indexOf(b.who));
function across(who,I,lang,url){const t=(he,en)=>lang==='he'?he:en,rows=YEARS.map(y=>({y,c:castOf(y,I).filter(c=>c.who===who)})).filter(r=>r.c.length),ask=rows.flatMap(r=>r.c).filter(c=>c.body);
 const title=who==='thenardiers'?t('בני הזוג תנרדייה','The Thénardiers'):rows[0].c[0].role[lang];
 return `<h3>${esc(title)}</h3><ol>${rows.map(r=>`<li><button type="button" data-go="${r.y.y}"><b>${r.y.y}</b> ${esc(r.c.map(c=>c.name[lang]).join(', '))}</button></li>`).join('')}</ol>${ask.length?`<p><b>${esc(ask[0].name[lang])}, 2016.</b> ${esc(ask[0].body[lang])}${ask[0].galleryId?` <a href="${url('listening')}?clip=${esc(ask[0].galleryId)}" data-gallery-link="${esc(ask[0].galleryId)}">${t('לצפייה בגלריה','Watch in the gallery')}</a>`:''}</p>`:''}`}
function figure(list,lang){const who=list[0].who,[w,h]=SIZE[who];
 return `<li class="is-figure is-${who}"><button type="button" data-role="${who}" aria-pressed="${who==='valjean'}"><img src="/assets/cast/${who}-s.webp" srcset="/assets/cast/${who}-s.webp 1x, /assets/cast/${who}.webp 2x" width="${w/2}" height="${h/2}" alt="" loading="lazy" decoding="async"><span class="is-names">${list.map(c=>`<span${c.id?` id="israel-cast-${esc(c.id)}" data-israel-id="cast-${esc(c.id)}" tabindex="-1"`:''}><b>${esc(c.name[lang])}</b> <i>${esc(c.role[lang])}</i></span>`).join('')}</span></button></li>`}
function act(year,I,lang){const t=(he,en)=>lang==='he'?he:en,list=castOf(year,I),groups=ORDER.map(w=>list.filter(c=>c.who===w)).filter(x=>x.length);
 return `<div class="is-act is-${year.y}" data-pick="israel-year-${year.y}"><picture><source media="(max-width:700px)" srcset="/assets/sets/${year.set}-p.webp"><img class="is-set" src="/assets/sets/${year.set}.webp" width="1760" height="992" alt="" loading="lazy" decoding="async"></picture><div class="is-light" aria-hidden="true"></div>
 <div class="is-head">${groups.length?'':`<p class="is-big">${t('תיאטרון חיפה','Haifa Theatre')}, ${year.y}</p>`}<p>${esc(year.line[lang])}</p></div>
 ${groups.length?`<ul class="is-cast" data-count="${groups.length}">${groups.map(g=>figure(g,lang)).join('')}</ul>`:`<div class="is-curtain" aria-hidden="true"><i></i><i></i><img src="/assets/cast/gavroche-s.webp" width="167" height="480" alt="" loading="lazy" decoding="async"></div>`}</div>`}
// The classic view: one table for every year, role by role, with the notes that the stage shows for 2016.
function list({lang,R,url},c={}){const t=(he,en)=>lang==='he'?he:en,I=R.israel,V=window.ViewBar,role=w=>w==='thenardiers'?t('בני הזוג תנרדייה','The Thénardiers'):YEARS.flatMap(y=>castOf(y,I)).find(p=>p.who===w).role[lang];
 return `<h2>${t('מי שר את מי, שנה אחר שנה','Who sang whom, year by year')}</h2>${V.chips('year',t('שנה','Year'),[['',t('כל השנים','Every year')],...YEARS.map(y=>[y.y,`${y.y} · ${esc(y.where[lang])}`])],c.year||'')}${V.pick('role',t('תפקיד','Role'),[['',t('כל התפקידים','Every role')],...['valjean','javert','fantine','eponine','marius','enjolras','thenardiers'].map(w=>[w,esc(role(w))])],c.role||'')}
 ${YEARS.map(y=>{const cast=castOf(y,I);return `<section data-group><h3>${y.y} · ${esc(y.where[lang])}</h3>${cast.length?`<p>${esc(y.line[lang])}</p>`:''}<table class="classic-table"><thead${cast.length?'':' hidden'}><tr><th scope="col">${t('תפקיד','Role')}</th><th scope="col">${t('מי שר','Who sang')}</th></tr></thead><tbody>${cast.map(p=>`<tr data-row="${p.id?'cast-'+esc(p.id):''}" data-year="${y.y}" data-role="${p.who}"><th scope="row">${esc(p.role[lang])}</th><td><b>${esc(p.name[lang])}</b>${p.body?`<div>${esc(p.body[lang])}</div>`:''}${p.galleryId?`<div class="classic-go"><a href="${url('listening')}?clip=${esc(p.galleryId)}" data-gallery-link="${esc(p.galleryId)}">${t('לצפייה בגלריה','Watch in the gallery')}</a></div>`:''}</td></tr>`).join('')||`<tr data-row data-year="${y.y}"><td colspan="2">${esc(y.line[lang])}</td></tr>`}</tbody></table></section>`}).join('')}`}
Piece('israel-stage',{list,
 html({lang,R,url}){const t=(he,en)=>lang==='he'?he:en,I=R.israel;
  return `<section class="is-stage" aria-labelledby="israel-stage-title"><div class="is-top"><h2 id="israel-stage-title">${t('מי שר את מי, שנה אחר שנה','Who sang whom, year by year')}</h2>
  <fieldset class="is-dial"><legend>${t('בחירת שנה','Choose a year')}</legend>${YEARS.map((y,i)=>`<label><input type="radio" name="israel-year" id="israel-year-${y.y}" value="${y.y}"${i?'':' checked'}><span><b>${y.y}</b><i>${esc(y.where[lang])}</i></span></label>`).join('')}</fieldset></div>
  <div class="is-acts">${YEARS.map(y=>act(y,I,lang)).join('')}</div>
  <div class="is-role" aria-live="polite">${across('valjean',I,lang,url)}</div></section>${window.ViewBar.html({lang,how:['בחרו שנה למעלה כדי לראות מי עמד על הבמה. לחצו על בובה כדי לראות מי שר את אותו תפקיד בשנים האחרות.','Choose a year above to see who stood on stage. Press a puppet to see who sang the same role in the other years.']})}`},
 mount(el,{lang,R,url}){const scope=el.closest('.israel-page')||el,I=R.israel,box=el.querySelector('.is-role'),$=id=>document.getElementById(id);let role='valjean',down=null,picked={},arriving=true;
  const year=()=>el.querySelector('[name=israel-year]:checked').value;
  const paint=()=>{const here=YEARS.find(y=>y.y===year()),cast=castOf(here,I);if(cast.length&&!cast.some(c=>c.who===role)){role='valjean';box.innerHTML=across(role,I,lang,url)}for(const b of el.querySelectorAll('[data-role]'))b.setAttribute('aria-pressed',b.dataset.role===role);for(const b of box.querySelectorAll('[data-go]')){if(b.dataset.go===here.y)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')}};
  // A link to something inside a closed year or book opens it first.
  const open=node=>{let hit=false;for(let n=node?.closest?.('[data-pick]');n;n=n.parentElement.closest('[data-pick]')){const r=$(n.dataset.pick);if(r&&!r.checked)r.checked=hit=true}return hit};
  const byHash=()=>{const id=decodeURIComponent(location.hash.slice(1));if(!id)return;const n=$(id)||$('israel-'+id);if(!n||!scope.contains(n))return;if(window.ViewBar.on()&&row(n.dataset.israelId))return window.ViewBar.reach(row(n.dataset.israelId));const moved=open(n);paint();if(moved||!$(id)){n.setAttribute('tabindex','-1');const go=()=>{if(n.isConnected){n.focus({preventScroll:true});n.scrollIntoView({block:'start',behavior:'instant'})}};go();setTimeout(go,60)}};
  const focus=(new URLSearchParams(location.search).get('focus')||'').replace(/^israel:/,'');if(/^[\w-]+$/.test(focus))open(scope.querySelector(`[data-israel-id="${focus}"]`));
  const row=id=>/^cast-/.test(id||'')?el.querySelector(`[data-row="${id}"]`):null;
  const change=e=>{if(e.target.name==='israel-year'){picked={year:e.target.value};paint()}};
  const click=e=>{const b=e.target.closest('[data-role]'),go=e.target.closest('[data-go]');if(go){$('israel-year-'+go.dataset.go).checked=true;paint()}else if(b){role=b.dataset.role;picked={role};box.innerHTML=across(role,I,lang,url);paint()}};
  // A sideways swipe on the stage turns the years.
  const acts=el.querySelector('.is-acts');
  const start=e=>{down=e.pointerType==='touch'?[e.clientX,e.clientY]:null},end=e=>{if(!down)return;const x=e.clientX-down[0],y=e.clientY-down[1];down=null;if(Math.abs(x)<60||Math.abs(x)<Math.abs(y)*1.6)return;const i=YEARS.findIndex(v=>v.y===year())+(x<0?1:-1)*(lang==='he'?-1:1);if(YEARS[i]){$('israel-year-'+YEARS[i].y).checked=true;paint()}};
  el.addEventListener('change',change);el.addEventListener('click',click);acts.addEventListener('pointerdown',start);acts.addEventListener('pointerup',end);addEventListener('hashchange',byHash);paint();byHash();
  // What was pressed last, a year or a role, is what the table opens with, and the other way round.
  const bar=window.ViewBar.mount(el,{stage:el.querySelector('.is-stage'),get:()=>picked,set:c=>{picked=c;if(c.role){role=c.role;box.innerHTML=across(role,I,lang,url)}if(c.year)$('israel-year-'+c.year).checked=true;paint()},
   classic(room,c){room.innerHTML=list({lang,R,url},c);const got=window.ViewBar.sift(room);return {get:()=>({year:got.year,role:got.role}),ready(){if(arriving)setTimeout(()=>window.ViewBar.reach(row(focus||decodeURIComponent(location.hash.slice(1)).replace(/^israel-/,''))),0)}}}});arriving=false;
  return ()=>{bar();removeEventListener('hashchange',byHash)}}
});
})();
