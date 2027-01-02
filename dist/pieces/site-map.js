// The site map: every page, by topic, in the words a visitor would use, with the good things inside the big pages one tap away.
// The whole list is in the built page. The find box, the chips and the marks of what was already opened come with JavaScript.
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Moods: b before the show, a after it, p to play, r reading the novel, k with children or a class.
const MOODS=[['','הכול','Everything'],['b','לפני ההצגה','Before the show'],['a','אחרי ההצגה','After the show'],['p','רוצים לשחק','In the mood to play'],['r','קוראים את הספר','Reading the novel'],['k','עם ילדים או כיתה','With children or a class']];
// Plot: 0 nothing is given away while spoilers are hidden, 1 the plot opens only when asked, 2 the page tells the plot or part of it.
const PLOT=[,['עלילה רק באישור','Plot only if you ask'],['מגלה עלילה','Gives away plot']];
// [route, he, en, moods, plot, things inside [address, he, en], other words people use]
const TOPICS=[
 ['before','לפני ההצגה','Before the show','sets/theatre-t.webp',[
  ['before','מה כדאי לדעת לפני שהולכים','What to know before you go','bk',0,[['#before-practical','כמה זמן זה נמשך, ומאיזה גיל','How long it is, and from what age'],['#seat-advice','איפה לשבת','Where to sit'],['#before-family','באים עם ילדים','Coming with children']],'הפסקה מושב מושבים יציע interval seats age'],
  ['watch','איפה מציגים עכשיו','Where it’s playing now','ba',0,[['#watch-before-booking','לפני שמזמינים כרטיסים','Before you book'],['#watch-at-home','לצפות בבית','Watching at home']],'כרטיס כרטיסים הצגה לוח הצגות לונדון tickets dates london'],
  ['world','ההפקות בעולם, על גלובוס','Productions around the world, on a globe','bap',0,[['#my-map','לסמן איפה כבר ראיתם','Mark where you’ve seen it']],'מפה מדינות ערים cities countries'],
  ['israel','עלובי החיים בישראל','Les Misérables in Israel','ba',0,[['#haifa-season','חיפה 2027','Haifa 2027'],['#israel-listen-in-hebrew','לשמוע בעברית','Hear it in Hebrew']],'הקאמרי הבימה דודו פישר cameri habima']]],
 ['songs','שירים וביצועים','Songs and performances','sets/bridge-t.webp',[
  ['musical-journey','כל 38 השירים, לפי הסדר','All 38 songs, in order','a',1,[],'שיר רשימה song list'],
  ['musical','המחזמר: שירים, הקלטות ואיך הכול התחיל','The musical: songs, recordings and how it began','ba',0,[['#musical-spotlight','שבעה שירים מקרוב','Seven songs up close'],['#recording-chooser','איזו הקלטה לבחור','Which recording to choose'],['#musical-beginnings','הביקורות של 1985','The 1985 reviews']],'אלבום יוצרים album creators'],
  ['listening','סרטונים של ביצועים','Videos of performances','a',0,[['?category=coaching','מורים לפיתוח קול מסבירים','Vocal coaches explain'],['?category=humor','פרודיות והומור','Parodies and humor'],['?category=together','מחוץ לתיאטרון: חתונות וכיכרות','Outside the theatre: weddings and squares']],'סרטון ביצוע פרודיה קאבר פלאשמוב יוטיוב video parody cover youtube flashmob funny'],
  ['on-my-own','On My Own, שלושה ביצועים','On My Own, three performances','a',2,[],'לבדי אפונין eponine'],
  ['one-day-more','One Day More, קול אחד בכל פעם','One Day More, one voice at a time','ap',2,[],'רק עוד יום'],
  ['special-events','קונצרטים וימי שנה','Anniversary concerts','a',0,[['#concert-1995','הערב עם 17 ולז׳אנים','The night with 17 Valjeans'],['#gala-2025','הגאלה של 40 השנים','The 40th anniversary gala'],['#album-2026','אלבום 40 השנים','The 40th anniversary album']],'קונצרט concert'],
  ['paris-1980','המחזמר הצרפתי מ־1980','The French original, 1980','a',0,[],'מקור פריז'],
  ['screen','סרטים וסדרות','Films and series','a',0,[['#screen-performances','טריילרים','Trailers'],['#adaptation-comparison','להשוות בין ארבע גרסאות','Compare four versions']],'סרט סדרה טריילר קולנוע טלוויזיה movie tv bbc']]],
 ['story','העלילה','The story','cast/valjean-face.webp',[
  ['story','עלילת המחזמר, תחנה אחר תחנה','The musical’s story, step by step','a',1,[]],
  ['synopsis','תקציר מלא, כולל הסוף','Full synopsis, ending included','a',2,[],'סיכום סוף summary plot'],
  ['compare','מה שונה בין הספר למחזמר','How the musical differs from the novel','ar',1,[],'השוואה הבדלים comparison'],
  ['after','שאלות לשיחה אחרי ההצגה','Questions to talk about after the show','a',1,[],'דיון discussion']]],
 ['people','הדמויות','The characters','cast/eponine-face.webp',[
  ['characters','מי קשור למי','Who is connected to whom','brk',0,[['#relationship-map','מפת הקשרים','The map of connections'],['#valjean-24601','למה 24601','Why 24601']],'דמות מפה משפחה character family'],
  ['names','איך אומרים את השמות','How to say the names','brk',0,[['#legend-1','נכון או לא נכון?','True or false?'],['#person-bishop','מי היה אדם אמיתי','Who was a real person'],['#word-1','מילים ששווה להכיר','Words worth knowing']],'שם הגייה מבטא מיתוסים pronunciation myths']]],
 ['novel','הספר','The novel','sets/study-t.webp',[
  ['reading-2027','לקרוא ב־2027, פרק ביום','Read it in 2027, a chapter a day','r',0,[['#year-today-title','הפרק של היום','Today’s chapter']],'לוח קריאה יומן calendar'],
  ['novel-journey','מלווה קריאה לכל הפרקים','A companion to every chapter','r',2,[['/israel/#israel-read-in-hebrew','התרגומים לעברית','The Hebrew translations']],'תקציר פרקים תרגום chapters'],
  ['novel','רענון: כל הרומן בקצרה','A refresher: the whole novel in brief','ra',1,[],'סיכום summary'],
  ['hugo','ויקטור הוגו, ואיך נכתב הספר','Victor Hugo, and how the book was written','rk',0,[['#hugo-ink','הציורים של הוגו','Hugo’s drawings']],'סופר ציור גלות author art exile']]],
 ['games','משחקים וחידונים','Games and quizzes','set/door.webp',[
  ['door','מי בדלת? חידה אחת ביום','Who’s at the door? One riddle a day','pkr',0,[],'משחק יומי game daily'],
  ['which-character','איזו דמות אתם?','Which character are you?','pkba',0,[],'משחק שאלון מי אני game personality who am i'],
  ['quiz','חידון על הסיפור ועל המחזמר','A quiz on the story and the musical','pa',1,[],'משחק שאלה שאלות טריוויה game trivia'],
  ['sewers','בביוב של פריז, משחק בחושך','In the sewers of Paris, a game in the dark','pa',2,[],'תעלות פנס lamp'],
  ['ideas','מה הייתם בוחרים? הדילמות','What would you choose? The dilemmas','pakr',1,[['#director-lab','אתם הבמאים','You’re the director'],['#another-view','אותו רגע, מבט אחר','One moment, another view'],['#people-power','העם, המרד והמעמד','The people, revolt and class']],'דילמה בחירה מוסר חוק חמלה מאזניים ethics law mercy']]],
 ['paris','פריז, היסטוריה ואוכל','Paris, history and food','sets/garden-t.webp',[
  ['map','המקומות בסיפור, על מפה','The story’s places, on a map','rk',0,[],'מקום רחוב רחובות streets'],
  ['places','תשעה מקומות אמיתיים, בתמונות','Nine real places, in photographs','rk',0,[],'מקום תמונה טיול צילום travel photos'],
  ['history','מה קרה באמת בפריז של 1832','What really happened in Paris in 1832','brka',0,[['#hist-ask-title','חמש שאלות על פריז של אז','Five questions about Paris back then']],'מהפכה מרד מתרס revolution barricade rebellion'],
  ['timeline','ציר זמן: הסיפור, צרפת והוגו','Timeline: the story, France and Hugo','rk',0,[],'שנים תאריכים years dates'],
  ['prices','כמה עלה לחם','What bread cost','rk',0,[],'כסף פרנקים מחיר money francs price'],
  ['recipes','מתכונים מהספר','Recipes from the novel','rk',0,[],'מתכון אוכל בישול מרק דג food cooking soup dinner']]],
 ['site','על האתר','About this site','cast/gavroche-face.webp',[
  ['my-story','הסיפור של מי שבנה את האתר','The story of the person who built it','',0,[],'דן־אייל גזית סבתא רינה'],
  ['resources','אתרים ועיבודים נוספים','More sites and adaptations','ar',0,[['#related-works','עיבודים פחות מוכרים','Lesser-known adaptations']],'קישורים links manga'],
  ['about','מקורות וקרדיטים','Sources and credits','',0,[]],
  ['contact','לכתוב לנו','Write to us','',0,[],'משוב תיקון טעות צור קשר מייל feedback mistake correction contact email'],
  ['privacy','פרטיות','Privacy','',0,[],'עוגיות cookies'],
  ['terms','תנאי שימוש','Terms of use','',0,[]],
  ['home','עמוד הבית','Home page','',0,[]]]]
];
// The ten people stand as faces under their topic, with their own pages.
const FACES=['valjean','javert','fantine','cosette','marius','eponine','enjolras','gavroche','thenardiers','bishop'];
const FACE_MOODS='brk';
const href=(route,to,url)=>!to?url(route):to[0]==='/'?url(to.slice(1).split('/')[0])+to.slice(to.indexOf('/',1)+1):url(route)+to;

// What the filters show. state: {mood, safe, hits}; hits is null, or the set of keys the find box found.
const moodFits=(moods,s)=>!s.mood||moods.includes(s.mood);
const plotFits=(plot,s)=>!s.safe||plot===0;
function shown(s){const out=new Set();
 for(const [,,,,pages] of TOPICS)for(const [route,,,moods,plot,inside] of pages){if(!moodFits(moods,s)||!plotFits(plot,s))continue;
  const whole=!s.hits||s.hits.has(route),parts=inside.map((_,i)=>`${route}:${i}`).filter(k=>whole||s.hits.has(k));
  if(whole||parts.length){out.add(route);for(const k of parts)out.add(k)}}
 for(const id of FACES)if(moodFits(FACE_MOODS,s)&&(!s.hits||s.hits.has('character-'+id)))out.add('character-'+id);
 return out}

// The find box uses the site search itself, over the words of this map, so Hebrew prefixes and slips of the keyboard work here too.
function docs(S,R,meta){const two=(he,en)=>({he,en}),add=(key,he,en,body,words='')=>{const n=S.normalize,a=n(words);return {id:key,kind:'page',key,route:key,category:'map',title:two(he,en),body:two(...body),search:{he:{title:n(he),body:n(body[0])},en:{title:n(en),body:n(body[1])}},aliases:words,aliasList:words?[words]:[],aliasSearch:a,aliasPhrases:[],aliasTokens:new Set(a.split(' ').filter(Boolean))}};
 const out=[];for(const [,the,ten,,pages] of TOPICS)for(const [route,he,en,,,inside,words] of pages){const m=meta?.pages?.[route],about=l=>[l==='he'?the:ten,m?.title?.[l]||'',m?.description?.[l]||''].join(' ');
  out.push(add(route,he,en,[about('he'),about('en')],words));inside.forEach(([,ihe,ien],i)=>out.push(add(`${route}:${i}`,ihe,ien,['',''])))}
 for(const id of FACES){const c=(R.characters||[]).find(x=>x.id===id);if(c)out.push(add('character-'+id,c.name.he,c.name.en,['דמות הדמויות','character characters']))}
 return out}
function find(S,index,query,lang){if(!S.normalize(query))return null;const r=S.search(index,query,{lang,limit:500}),many=S.normalize(query).split(' ').length,strong=r.results.filter(x=>x.score>=11*many);
 // A word in a name beats the same word somewhere in a description.
 return new Set((strong.length?strong:r.results).map(x=>x.doc.key))}

// What the browser already remembers of earlier visits. Nothing new is kept for this page.
function been(load){const out=new Map(),has=k=>{const v=load(k);return v&&!['null','[]','{}','0'].includes(v)},read=k=>{try{return JSON.parse(load(k)||'null')}catch{return null}};
 for(const [route,...keys] of [['door','barricade-door'],['which-character','barricade-which','barricade-which-seen'],['sewers','barricade-sewers','barricade-sewers-seen'],['quiz','barricade-quiz-run','barricade-quiz-seen'],['world','barricade-world-seen'],['novel-journey','barricade-completed-chapters-v1']])if(keys.some(has))out.set(route,'been');
 const last=read('barricade-last-reading');if(['part','book','chapter'].includes(last?.kind))out.set('novel-journey','been');if(last?.kind==='song')out.set('musical-journey','been');
 const saved=read('barricade-bookmarks');if(Array.isArray(saved))for(const r of saved)if(typeof r==='string')out.set(r,'saved');return out}

function html({lang,R,url}){const t=(he,en)=>lang==='he'?he:en,T=x=>esc(t(x[1],x[2]));
 const page=([route,he,en,moods,plot,inside])=>`<li data-sm="${route}"><a class="sm-page" href="${url(route)}"><b dir="auto">${esc(t(he,en))}</b>${plot?`<small class="sm-plot">${t(...PLOT[plot])}</small>`:''}</a>${inside.length?`<ul>${inside.map((x,i)=>`<li data-sm="${route}:${i}"><a href="${esc(href(route,x[0],url))}">${T(x)}</a></li>`).join('')}</ul>`:''}</li>`;
 const faces=`<ul class="sm-faces">${FACES.map(id=>{const c=(R.characters||[]).find(x=>x.id===id);return c?`<li data-sm="character-${id}"><a href="${url('character-'+id)}"><img src="/assets/cast/${id}-face.webp" width="400" height="400" alt="" loading="lazy" decoding="async"><b>${esc(c.name[lang])}</b></a></li>`:''}).join('')}</ul>`;
 return `<div class="sm wrap"><nav class="sm-topics" aria-label="${t('קפיצה לנושא','Jump to a topic')}"><ul>${TOPICS.map(x=>`<li data-sm-tile="${x[0]}"><a href="#sm-${x[0]}"><img src="/assets/${x[3]}" width="${x[3].startsWith('sets')?880:x[3].startsWith('cast')?400:900}" height="${x[3].startsWith('sets')?496:x[3].startsWith('cast')?400:932}" alt="" loading="lazy" decoding="async"><b>${T(x)}</b></a></li>`).join('')}</ul></nav>
 <form class="sm-tools" role="search" aria-label="${t('חיפוש וסינון במפה','Find and filter on the map')}"><label class="sm-find"><span>${t('מה אתם מחפשים?','What are you looking for?')}</span><input type="search" autocomplete="off" enterkeyhint="search" placeholder="${t('מתכון, מושבים, אפונין','recipe, seats, Éponine')}"></label>${window.ViewBar?.chips('sm-mood',t('מה מתאים לכם עכשיו?','What suits you now?'),MOODS.map(m=>[m[0],t(m[1],m[2])]),'')||''}<label class="sm-safe"><input type="checkbox"><span>${t('רק עמודים בלי ספוילרים','Only pages without spoilers')}</span></label></form>
 <p class="sm-count" role="status"></p>
 <p class="sm-none" hidden>${t('אין במפה עמוד כזה.','There is no such page on the map.')} <button type="button" class="btn" data-sm-search>${t('לחפש בתוך כל העמודים','Search inside every page')}</button> <button type="button" class="btn secondary" data-sm-all>${t('להציג שוב הכול','Show everything again')}</button></p>
 <div class="sm-list">${TOPICS.map(x=>`<section id="sm-${x[0]}" data-sm-topic aria-labelledby="sm-${x[0]}-title"><h2 id="sm-${x[0]}-title">${T(x)}</h2><ul class="sm-pages">${x[4].map(page).join('')}</ul>${x[0]==='people'?faces:''}</section>`).join('')}</div><noscript><style>.sm-tools{display:none!important}</style></noscript></div>`}

function mount(el,{lang,R,load}){const t=(he,en)=>lang==='he'?he:en,$=s=>el.querySelector(s),off=new AbortController(),on=(n,e,f)=>n.addEventListener(e,f,{signal:off.signal}),S=window.SiteSearch,form=$('.sm-tools'),box=$('[type=search]'),safe=$('[type=checkbox]');let index;
 const mood=()=>el.querySelector('[name=sm-mood]:checked')?.value||'';
 function apply(){index??=S?docs(S,R,window.SITE_METADATA):[];const hits=S?find(S,index,box.value,lang):null,see=shown({mood:mood(),safe:safe.checked,hits}),filtered=!!(hits||mood()||safe.checked);
  for(const li of el.querySelectorAll('[data-sm]'))li.hidden=!see.has(li.dataset.sm);
  for(const s of el.querySelectorAll('[data-sm-topic]')){const any=!!s.querySelector('.sm-pages>li:not([hidden]),.sm-faces>li:not([hidden])');s.hidden=!any;el.querySelector(`[data-sm-tile="${s.id.slice(3)}"]`).hidden=!any}
  const n=[...see].filter(k=>!k.includes(':')).length;$('.sm-topics').hidden=!!hits;$('.sm-none').hidden=n>0;
  $('.sm-count').textContent=!filtered||!n?'':n===1?t('עמוד אחד','One page'):t(`${n} עמודים`,`${n} pages`)}
 on(box,'input',apply);on(form,'change',apply);on(form,'submit',e=>{e.preventDefault();apply();box.blur()});
 on(el,'click',e=>{if(e.target.closest('[data-sm-all]')){form.reset();apply();box.focus()}
  // The same words go on to the search inside the pages.
  const go=e.target.closest('[data-sm-search]');if(go&&S){const words=box.value;S.open(go);const field=document.getElementById('site-search-input');if(field&&words){field.value=words;field.dispatchEvent(new Event('input',{bubbles:true}))}}});
 if(load)for(const [route,kind] of been(load)){const a=el.querySelector(`[data-sm="${CSS.escape(route)}"]>a`);a?.insertAdjacentHTML('beforeend',`<small class="sm-been">${kind==='saved'?t('שמרתם','Saved'):t('כבר הייתם','You’ve been')}</small>`)}
 // The browser may bring back what was typed before a reload or the back button.
 if(box.value||safe.checked||mood())apply();
 return ()=>off.abort()}
window.SiteMap={TOPICS,FACES,MOODS,shown,docs,find,been,href};
Piece('site-map',{html,mount});
})();
