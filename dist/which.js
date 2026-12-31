/* Which character are you? Eight questions, ten puppets that step forward or back with every answer. Nothing is stored or sent. */
(()=>{'use strict';
let lang='en',root=null,answers=[],opts={};
const t=(he,en)=>lang==='he'?he:en,esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CAST=['bishop','valjean','javert','fantine','thenardiers','cosette','marius','eponine','enjolras','gavroche'];
const Q=[
 {q:['מצאתם ברחוב ארנק מלא כסף. מה עכשיו?','You find a wallet full of cash in the street. Now what?'],a:[
  ['מחזירים אותו, גם אם זה לוקח חצי יום','I return it, even if it takes half a day',{valjean:3,marius:1}],
  ['מוסרים במשטרה וממלאים טופס','I hand it in to the police and fill out the form',{javert:3}],
  ['מחזירים, ובדרך קונים כריך למי שיושב בפינה','I return it, and buy a sandwich for whoever is sitting on the corner',{bishop:2,fantine:1,gavroche:1}],
  ['קודם כול סופרים','First I count it',{thenardiers:3}]]},
 {q:['חבר דופק בדלת באמצע הלילה.','A friend knocks at your door in the middle of the night.'],a:[
  ['פותחים, מחממים מרק ולא שואלים כלום','I open, warm some soup and ask nothing',{bishop:3}],
  ['פותחים, ואז לא נרדמים מרוב דאגה','I open, then lie awake worrying',{fantine:3,cosette:1}],
  ['מצוין, יוצאים לסיבוב בעיר','Perfect, let’s go for a walk in town',{gavroche:2,eponine:2}],
  ['שואלים מה השעה','I ask what time it is',{javert:2}],
  ['בכיף. ארוחת בוקר בתוספת תשלום','Of course. Breakfast is extra',{thenardiers:2}]]},
 {q:['מה יש לכם בכיס?','What’s in your pocket?'],a:[
  ['מכתב שקראתם כבר עשר פעמים','A letter I’ve read ten times',{fantine:3,marius:1}],
  ['פתק שכתבתם ועוד לא מסרתם','A note I wrote and haven’t delivered',{eponine:2,marius:2}],
  ['חצי לחמנייה, לחלוק','Half a roll, for sharing',{gavroche:2,bishop:1}],
  ['פרח מיובש','A pressed flower',{cosette:3}],
  ['רשימת מטלות, הכול מסומן','A to-do list, all ticked',{javert:2,valjean:1}],
  ['מפית ועליה נאום','A napkin with a speech on it',{enjolras:3}]]},
 {q:['ובקבוצת הוואטסאפ אתם אלה ש…','And in the group chat, you’re the one who…'],a:[
  ['משכנעים את כולם לבוא','gets everyone to come',{enjolras:3}],
  ['קוראים הכול ולא מגיבים','reads everything and never replies',{eponine:3}],
  ['שולחים בדיחות בשתיים בלילה','sends jokes at two in the morning',{gavroche:3}],
  ['כותבים בפרטי לשאול אם הכול בסדר','writes privately to ask if you’re all right',{valjean:2,fantine:1,cosette:1}],
  ['מזכירים שיש כללים לקבוצה','reminds everyone that the group has rules',{javert:2}],
  ['מוכרים ספה','is selling a sofa',{thenardiers:2}]]},
 {q:['מה מוציא אתכם מדעתכם?','What drives you up the wall?'],a:[
  ['שרואים עוול וממשיכים ללכת','People who see a wrong and keep walking',{enjolras:2,gavroche:1}],
  ['שלא נותנים למישהו הזדמנות שנייה','When someone isn’t given a second chance',{valjean:2,bishop:2}],
  ['שמסתירים ממני דברים ״לטובתי״','Being kept in the dark “for my own good”',{cosette:3}],
  ['שלא רואים אותי','Not being noticed',{eponine:3}],
  ['שעוקפים בתור','Queue jumpers',{javert:3}],
  ['שמבקשים קבלה','Customers who ask for a receipt',{thenardiers:3}]]},
 {q:['ברחוב מתחיל פתאום להתנגן שיר שאתם אוהבים.','A song you love starts playing in the street.'],a:[
  ['שרים בקול רם','I sing out loud',{gavroche:2,enjolras:1}],
  ['נעצרים ונזכרים במישהו','I stop and think of someone',{fantine:2,marius:2,eponine:1}],
  ['מצטרפים בקול שני, בשקט','I join in softly, with the harmony',{cosette:2,valjean:1,bishop:1}],
  ['מעבירים כובע','I pass a hat around',{thenardiers:2}],
  ['בודקים אם מותר להשמיע מוזיקה בשעה הזאת','I check whether music is allowed at this hour',{javert:2}]]},
 {q:['יום חופשי, בלי תוכניות.','A day off, no plans.'],a:[
  ['ספר, גינה ותה','A book, a garden and tea',{cosette:2,bishop:2}],
  ['הפגנה, ואחריה ויכוח עד הלילה','A demonstration, then arguing until midnight',{enjolras:3,marius:1}],
  ['הליכה ארוכה בלי יעד','A long walk to nowhere',{eponine:2,valjean:1}],
  ['בית קפה, ומקווים שמישהו מסוים יעבור','A café, hoping a certain someone walks by',{marius:3}],
  ['עוזרים לחברים לעבור דירה','I help friends move house',{valjean:3}],
  ['סוף סוף מסדרים את הארון','I finally tidy the closet',{javert:1,fantine:1}]]},
 {q:['ומה הייתם רוצים שיגידו עליכם?','And what would you like people to say about you?'],a:[
  ['שקיימתם כל הבטחה','That you kept every promise',{valjean:2,javert:1,fantine:1}],
  ['שהאמנתם במשהו','That you believed in something',{enjolras:2,marius:1}],
  ['שתמיד היה אצלכם מקום ליד השולחן','That there was always room at your table',{bishop:3}],
  ['שלא פחדתם','That you weren’t afraid',{gavroche:2,eponine:1}],
  ['שאהבתם בכל הלב','That you loved with your whole heart',{marius:2,cosette:1,fantine:2}],
  ['שהיה איתכם שמח','That you were good fun',{thenardiers:2,gavroche:1}]]}
];
const WHO={
 valjean:{n:['ז׳אן ולז׳אן','Jean Valjean'],x:['אתם לא מוותרים על אנשים, וגם לא על עצמכם. אתם סוחבים דברים כבדים בלי לספר, ומנסים להיות קצת יותר טובים מאתמול.','You don’t give up on people, or on yourself. You carry heavy things without mentioning it, and try to be a little better than yesterday.'],w:'bishop',v:'javert'},
 javert:{n:['ז׳אבר','Javert'],x:['אצלכם מילה היא מילה ושעה היא שעה. אפשר לסמוך עליכם בעיניים עצומות. רק תזכרו שמותר גם לטעות.','Your word is your word, and nine o’clock is nine o’clock. People can rely on you completely. Just remember that mistakes are allowed too.'],w:'bishop',v:'thenardiers'},
 bishop:{n:['הבישוף מיריאל','Bishop Myriel'],x:['הדלת אצלכם פתוחה, ותמיד אפשר להוסיף צלחת. אתם רואים באנשים משהו שהם עוד לא רואים בעצמם.','Your door is open and there’s always room for one more plate. You see something in people that they don’t see yet.'],w:'valjean',v:'thenardiers'},
 fantine:{n:['פנטין','Fantine'],x:['אתם נותנים הכול למי שאתם אוהבים, לפעמים יותר ממה שיש. גם בימים עייפים, החלום שלכם עדיין שם.','You give everything to the people you love, sometimes more than you have. Even on tired days, your dream is still there.'],w:'cosette',v:'thenardiers'},
 cosette:{n:['קוזט','Cosette'],x:['אתם סקרנים ועדינים, ושואלים את מה שאחרים מתחמקים ממנו. גם אחרי ימים קשים אתם מוצאים מה לגדל.','You’re curious and gentle, and you ask what others avoid. Even after hard days, you find something to grow.'],w:'marius',v:'thenardiers'},
 marius:{n:['מריוס','Marius'],x:['אתם מתאהבים מהר, ברעיון או באדם, ואז שוכחים לאכול. כשאתם בפנים, אתם בפנים עם כל הלב.','You fall fast, for an idea or a person, and then forget to eat. When you’re in, you’re all in.'],w:'enjolras',v:'javert'},
 eponine:{n:['אפונין','Éponine'],x:['אתם שמים לב לפני כולם, ונאמנים גם כשאף אחד לא רואה. העיר בלילה היא המקום שלכם.','You notice things before anyone else, and you’re loyal even when nobody sees it. The city at night belongs to you.'],w:'gavroche',v:'thenardiers'},
 thenardiers:{n:['בני הזוג תנרדייה','The Thénardiers'],x:['אתם תמיד נופלים על הרגליים, ובדרך כלל עם משהו ביד. לידכם אף פעם לא משעמם. כדאי רק לבדוק את החשבון.','You always land on your feet, usually with something in your hand. It’s never dull around you. People should just check the bill.'],w:'thenardiers',v:'javert'},
 enjolras:{n:['אנז׳ולרא','Enjolras'],x:['כשאתם מדברים, אנשים קמים מהכיסא. אתם רואים איך העולם צריך להיראות, ולא מבינים למה מחכים.','When you speak, people get out of their chairs. You can see how the world ought to be, and can’t understand what everyone is waiting for.'],w:'gavroche',v:'javert'},
 gavroche:{n:['גברוש','Gavroche'],x:['אתם מכירים כל קיצור דרך וכל שומר בשמו. הראשונים לצחוק, והראשונים לעזור.','You know every shortcut and every guard by name. First to laugh, first to help.'],w:'eponine',v:'javert'}
};
const name=id=>t(...WHO[id].n),url=(id,l=lang)=>`/${l}/which-character/${id?id+'/':''}`;
function scores(list=answers){const s=Object.fromEntries(CAST.map(c=>[c,0]));list.forEach((a,i)=>{for(const [k,v] of Object.entries(Q[i].a[a][2]))s[k]+=v});return s}
// Equal totals go to whoever was chosen more recently.
function winner(list=answers){const s=scores(list);let best=CAST[0],b=-1;for(const c of CAST){let v=s[c];list.forEach((a,i)=>{if(Q[i].a[a][2][c])v+=.01*(i+1)});if(v>b){b=v;best=c}}return best}
const fig=(id,cls='')=>`<img class="cast-figure ${cls}" src="/assets/cast/${id}-s.webp" srcset="/assets/cast/${id}-s.webp 1x, /assets/cast/${id}.webp 2x" alt="" decoding="async">`;
function row(){const s=scores(),m=Math.max(1,...Object.values(s));if(!answers.length)for(const c of CAST)s[c]=.6;return `<ul class="which-row" aria-hidden="true">${CAST.map(c=>`<li data-who="${c}" style="--f:${(s[c]/m).toFixed(2)}">${fig(c)}</li>`).join('')}</ul>`}
function question(){const i=answers.length,q=Q[i];return `<div class="which-question"><p class="which-count">${t(`${i+1} מתוך ${Q.length}`,`${i+1} of ${Q.length}`)}</p><h2 id="which-title" tabindex="-1">${esc(t(...q.q))}</h2><div class="which-answers" role="group" aria-labelledby="which-title">${q.a.map((a,k)=>`<button type="button" data-which="${k}">${esc(t(a[0],a[1]))}</button>`).join('')}</div>${i?`<button type="button" class="which-back" data-which-back>${t('לשאלה הקודמת','Previous question')}</button>`:''}</div>`}
function result(id,mine){const w=WHO[id];return `<div class="which-result" data-result="${id}"><div class="which-winner">${fig(id)}</div><div class="which-words"><p class="which-count">${mine?t('ויצא לכם…','And you are…'):t('מישהו יצא…','Someone turned out to be…')}</p><h2 id="which-title" tabindex="-1">${esc(name(id))}</h2><p class="which-text">${esc(t(...w.x))}</p>
 <p class="which-pairs">${w.w===id?t('מסתדרים בעיקר זה עם זה.','Best company: each other.'):`${t('תסתדרו עם ','You’d get along with ')}<b>${esc(name(w.w))}</b>.`} ${t('קצת פחות עם ','Less so with ')}<b>${esc(name(w.v))}</b>.</p>
 <div class="which-actions">${mine?`<button type="button" class="btn" data-which-share="${id}">${t('לשתף את התוצאה','Share your result')}</button>`:''}<button type="button" class="${mine?'btn secondary':'btn'}" data-which-again>${mine?t('לשחק שוב','Play again'):t('ומי אתם?','And who are you?')}</button><a class="text-link" href="/${lang}/character-${id}/">${t('להכיר את ','Meet ')}${esc(name(id))}</a></div></div></div>`}
function page(o){lang=o.lang;const shared=WHO[o.who]?o.who:'';answers=[];
 return `<div class="which-page"><section class="which-stage" style="--c:${opts.colors?.[shared]||'#8a4526'}"><nav class="breadcrumb wrap" aria-label="${t('נתיב ניווט','Breadcrumb')}"><ol><li><a href="/${lang}/home/">${t('בית','Home')}</a></li>${shared?`<li><a href="${url()}">${t('איזו דמות אתם?','Which character are you?')}</a></li><li><span aria-current="page">${esc(name(shared))}</span></li>`:`<li><span aria-current="page">${t('איזו דמות אתם?','Which character are you?')}</span></li>`}</ol></nav>
 <div class="wrap which-head"><h1>${t('איזו דמות אתם?','Which character are you?')}</h1><p>${t('שמונה שאלות, עשר דמויות. בלי ספוילרים.','Eight questions, ten characters. No spoilers.')}</p></div>
 <div class="wrap" id="which-room" aria-live="polite">${shared?result(shared,false):question()}</div>${shared?'':row()}<noscript><p class="wrap">${t('כדי לשחק צריך JavaScript.','You need JavaScript to play.')}</p></noscript></section></div>`}
function paint(focus=true){const done=answers.length===Q.length,room=root.querySelector('#which-room'),line=root.querySelector('.which-row'),stage=root.querySelector('.which-stage');
 room.innerHTML=done?result(winner(),true):question();
 if(!line&&!done)stage.insertAdjacentHTML('beforeend',row());else if(line){const s=scores(),m=Math.max(1,...Object.values(s));if(!answers.length)for(const c of CAST)s[c]=.6;line.querySelectorAll('li').forEach(li=>li.style?.setProperty('--f',(s[li.dataset.who]/m).toFixed(2)))}
 stage.classList.toggle('is-done',done);if(done)stage.style.setProperty('--c',opts.colors?.[winner()]||'#8a4526');
 if(focus){const h=root.querySelector('#which-title');h.focus({preventScroll:true});if(stage.getBoundingClientRect().top<-160)stage.scrollIntoView({block:'start'})}}
async function share(id,button){const link=location.origin+url(id),title=t(`${id==='thenardiers'?'יצאנו':'יצאתי'} ${name(id)}. ומי אתם?`,`${id==='thenardiers'?'We’re the Thénardiers':'I’m '+name(id)}. Which Les Misérables character are you?`);
 try{if(navigator.share){await navigator.share({title,text:title,url:link});return}await navigator.clipboard.writeText(title+' '+link);button.textContent=t('הקישור הועתק','Link copied')}catch(e){if(e?.name!=='AbortError')button.textContent=link}}
function click(e){const b=e.target.closest('button');if(!b||!root.contains(b))return;const d=b.dataset;if('which' in d){answers.push(+d.which);paint()}else if('whichBack' in d){answers.pop();paint()}else if('whichAgain' in d){answers=[];if(location.pathname!==url()&&location.pathname+'/'!==url())history.pushState(null,'',url());paint()}else if(d.whichShare)share(d.whichShare,b)}
function mount(el,o={}){cleanup();if(window.__PRERENDER_STATIC||!el.querySelector)return;root=el.querySelector('.which-page');if(!root)return;opts=o;root.addEventListener('click',click)}
function cleanup(){root?.removeEventListener?.('click',click);root=null}
function metadata(id){if(!WHO[id])return null;const n=WHO[id].n;return {title:{he:`${id==='thenardiers'?'יצאנו':'יצאתי'} ${n[0]}. איזו דמות מעלובי החיים אתם?`,en:`${id==='thenardiers'?'We’re the Thénardiers':'I’m '+n[1]}. Which Les Misérables character are you?`},description:{he:WHO[id].x[0],en:WHO[id].x[1]},canonicalRoute:'which-character/'+id,socialImage:{path:`/assets/share/which/${id}.jpg`,width:1200,height:630,type:'image/jpeg',alt:{he:`בובה של ${n[0]} על במה, והשאלה איזו דמות אתם`,en:`A puppet of ${n[1]} on a stage, with the question which character are you`}},trail:l=>[{label:l==='he'?'בית':'Home',href:`/${l}/home/`},{label:l==='he'?'איזו דמות אתם?':'Which character are you?',href:`/${l}/which-character/`},{label:n[l==='he'?0:1],href:`/${l}/which-character/${id}/`}]}}
window.WhichCharacter={page,mount,cleanup,metadata,has:id=>!!WHO[id],cast:CAST,names:WHO,questions:Q,winner,setColors:c=>{opts.colors=c}};
})();
