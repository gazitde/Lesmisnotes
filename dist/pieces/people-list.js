// The bar under the map of characters, and its classic view: every person with everyone they are tied to and how.
// The ties, their kinds and the spoiler rules are the map's own (ties in pieceContext, app.js). test/classic-people.test.cjs checks this.
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const key=(a,b)=>[a,b].sort().join('-');
// What is asked for in the address: a person, and maybe one tie.
const asked=R=>{let q;try{q=new URLSearchParams(window.location?.search||'')}catch{return {who:'',edge:''}}const who=q.get('person');return {who:R.characters.some(c=>c.id===who)?who:'',edge:q.get('edge')||''}};
function list(ctx,{who='',edge=''}={}){const {R,lang,ties:G,spoiler}=ctx,V=window.ViewBar,t=(he,en)=>lang==='he'?he:en,h=v=>esc(v?.[lang]),name=id=>h(R.characters.find(c=>c.id===id).name),all=G.records();
 const row=(a,b)=>{const pair=key(a,b),r=R.relationships.find(x=>key(x.from,x.to)===pair),kind=G.kind(a,b),text=r&&(spoiler?r.context:r.safeContext),label=r&&(spoiler?r.label:r.safeLabel),said=spoiler||!text?all.filter(e=>key(e.owner,e.target)===pair):[];
  return `<li data-row="${pair}" data-who="${a}" data-kind="${kind}"${pair===edge?' aria-current="true"':''}><b>${name(b)}</b> · ${h(G.kinds[kind])}${label?`<div><b>${h(label)}</b></div>`:''}${text?`<div>${h(text)}</div>`:''}${said.map(e=>`<div>${spoiler?name(e.owner)+': ':''}${h(e.label)}</div>`).join('')}${spoiler&&r?.canonNote?`<small>${h(r.canonNote)}</small>`:''}${G.bridges('relationship',pair)}${r?`<details><summary>${t('מקורות · כוללים פרטי עלילה','Sources · contain plot details')}</summary><div class="source-links">${((spoiler?r.references:r.safeReferences)||[]).map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${h(x.label)}</a>`).join('')}</div>${G.sources(r.sourceIds||[])}</details>`:''}</li>`};
 return `<h2>${t('מי קשור למי, ואיך','Who is tied to whom, and how')}</h2>${V.pick('who',t('דמות','Character'),[['',t('כל הדמויות','All the characters')],...R.characters.map(c=>[c.id,h(c.name)])],who)}${V.chips('kind',t('סוג הקשר','Kind of tie'),[['',t('הכול','All')],...Object.entries(G.kinds).filter(([k])=>all.some(e=>G.kind(e.owner,e.target)===k)).map(([k,l])=>[k,h(l)])],'')}<p class="classic-count" role="status"></p>
 ${R.characters.map(c=>{const near=[...new Set(all.filter(e=>e.owner===c.id||e.target===c.id).map(e=>e.owner===c.id?e.target:e.owner))];return `<section data-group><h3>${window.CharacterProfiles?.link(c.id,c.name[lang],{lang})||h(c.name)}</h3><p>${h(c.safeIntro)}</p><ul class="classic-list">${near.map(b=>row(c.id,b)).join('')||`<li data-row data-who="${c.id}">${t('הקשרים של הדמות נפתחים בהמשך העלילה. אפשר להוסיף אותם בכפתור שלמעלה, כשמוכנים לספוילרים.','This person’s connections unfold later in the story. Add them with the button above when you are ready for plot details.')}</li>`}</ul></section>`}).join('')}`}

Piece('people-list',{list,
 html:({lang})=>window.ViewBar.html({lang,how:['כל קו מחבר בין שתי דמויות, והצבע אומר איזה קשר זה. לחצו על דמות או בחרו אותה ברשימה שלמעלה, ומתחת למפה יופיע מה מחבר בינה לבין האחרות.','Each line joins two characters, and its colour says what kind of tie it is. Press a character, or choose one in the list above, and what connects them to the others appears under the map.']}),
 mount(el,ctx){const map=document.getElementById('relationship-graph'),choice=document.getElementById('relationship-person'),t=(he,en)=>ctx.lang==='he'?he:en;if(!map||!choice)return;let arriving=true;
  const end=window.ViewBar.mount(el,{stage:[map,choice.closest('label')],
   // The map keeps the chosen person in the address, so that is where both views look.
   get:()=>asked(ctx.R),
   classic(room,c){room.innerHTML=list(ctx,c);let last=c.who;
    window.ViewBar.sift(room,()=>{const n=new Set([...room.querySelectorAll('li[data-kind]:not([hidden])')].map(r=>r.dataset.row)).size;return n===1?t('קשר אחד','1 tie'):t(`${n} קשרים. כל אחד מהם מופיע אצל שתי הדמויות.`,`${n} ties. Each of them stands under both people.`)},got=>{if(got.who&&got.who!==last&&choice.value!==got.who){choice.value=got.who;choice.dispatchEvent(new Event('change',{bubbles:true}))}last=got.who});
    return {ready(){if(arriving&&c.edge)setTimeout(()=>window.ViewBar.reach(room.querySelector(`[data-row="${CSS.escape(c.edge)}"]:not([hidden])`)),0)}}}});
  arriving=false;return end}
});
})();
