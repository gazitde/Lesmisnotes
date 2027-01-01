/* Which character are you? Eight questions, ten puppets that step forward or back with every answer.
   A friend's result travels in the link itself: /which-character/valjean/ opens with Valjean waiting, and the answer is a pair, /which-character/valjean-gavroche/. Your own result stays in this browser, so a friend's link can show the pair at once. Nothing is sent. */
(()=>{'use strict';
let lang='en',root=null,answers=[],opts={},friend='';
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
// After each answer, one of the ten has something to say about it.
const SAYS=[[["valjean","החזרתי פעם משהו באיחור. מאז אני מקפיד.","I once returned something late. I’ve been careful ever since."],["javert","סוף סוף מישהו ממלא טופס.","At last, somebody who fills in the form."],["bishop","ואם הוא יהיה רעב גם מחר, גם מחר.","And if he’s hungry tomorrow, then tomorrow too."],["thenardiers","ואחר כך סופרים שוב, לבד.","And then you count it again, alone."]],[["bishop","שם לא צריך. יש מרק.","No need for a name. There’s soup."],["fantine","גם אני לא הייתי נרדמת.","I wouldn’t have slept either."],["gavroche","אני כבר בחוץ!","I’m already outside!"],["javert","שתיים ועשר דקות. רשמתי.","Ten past two. I’ve made a note."],["thenardiers","והנר? הנר בנפרד.","And the candle? The candle’s separate."]],[["fantine","רק עשר?","Only ten?"],["eponine","תנו לי, אני אמסור. אני תמיד מוסרת.","Give it to me, I’ll deliver it. I always do."],["gavroche","את החתיכה הגדולה נותנים.","You give away the big half."],["cosette","גם לי יש אחד, בין הדפים.","I’ve got one too, between the pages."],["javert","הכול מסומן. תענוג.","Every box ticked. A pleasure."],["enjolras","תקראו אותו בקול!","Read it out loud!"]],[["enjolras","אז ניפגש בשמונה.","Then we meet at eight."],["eponine","ראיתי שקראתם.","I saw that you’d read it."],["gavroche","שלחתי לכם עוד אחת.","I’ve just sent you another one."],["valjean","טוב ששאלתם. לא כולם שואלים.","Good of you to ask. Not everyone does."],["javert","סעיף שלוש במיוחד.","Rule three in particular."],["thenardiers","כמעט חדשה. אל תסתכלו מתחת.","Nearly new. Don’t look underneath."]],[["enjolras","אז למה אנחנו עוד יושבים?","Then why are we still sitting down?"],["bishop","וגם שלישית.","And a third one."],["cosette","אמרו לי ״אחר כך״. מתי זה אחר כך?","They told me “later”. When is later?"],["eponine","אני ראיתי אתכם.","I saw you."],["javert","תור הוא תור.","A queue is a queue."],["thenardiers","קבלה? איזו קבלה?","Receipt? What receipt?"]],[["gavroche","יותר חזק, לא שומעים אתכם בבסטיליה!","Louder, they can’t hear you at the Bastille!"],["fantine","גם אצלי יש מישהו בתוך השיר.","There’s someone inside that song for me too."],["cosette","שמעתי אתכם. היה יפה.","I heard you. It was lovely."],["thenardiers","אני אקח את הצד השני של הרחוב.","I’ll take the other side of the street."],["javert","עד עשר. לא דקה יותר.","Until ten. Not a minute more."]],[["cosette","יש אצלנו מקום בגינה.","There’s room in our garden."],["enjolras","מי מביא כיסאות?","Who’s bringing the chairs?"],["eponine","אני מכירה דרך יפה, בלי אנשים.","I know a nice way, with nobody on it."],["marius","גם אני פה. לגמרי במקרה.","I’m here too. Entirely by chance."],["valjean","את הארון הכבד תשאירו לי.","Leave the heavy wardrobe to me."],["javert","לפי צבע או לפי גודל?","By colour or by size?"]]];
const PAIRS=()=>window.WHICH_PAIRS||{};
const key=(a,b)=>CAST.indexOf(a)<=CAST.indexOf(b)?a+'-'+b:b+'-'+a;
const two=id=>{const [a,b]=String(id||'').split('-');return WHO[a]&&WHO[b]&&key(a,b)===id?[a,b]:null};
const name=id=>t(...WHO[id].n),url=(id,l=lang)=>`/${l}/which-character/${id?id+'/':''}`;
function scores(list=answers){const s=Object.fromEntries(CAST.map(c=>[c,0]));list.forEach((a,i)=>{for(const [k,v] of Object.entries(Q[i].a[a][2]))s[k]+=v});return s}
// Equal totals go to whoever was chosen more recently.
function winner(list=answers){const s=scores(list);let best=CAST[0],b=-1;for(const c of CAST){let v=s[c];list.forEach((a,i)=>{if(Q[i].a[a][2][c])v+=.01*(i+1)});if(v>b){b=v;best=c}}return best}
const fig=(id,cls='')=>`<img class="cast-figure ${cls}" src="/assets/cast/${id}-s.webp" srcset="/assets/cast/${id}-s.webp 1x, /assets/cast/${id}.webp 2x" alt="" decoding="async">`;
function row(){const s=scores(),m=Math.max(1,...Object.values(s));if(!answers.length)for(const c of CAST)s[c]=.6;return `<ul class="which-row" aria-hidden="true">${CAST.map(c=>`<li data-who="${c}" style="--f:${(s[c]/m).toFixed(2)}">${fig(c)}</li>`).join('')}</ul>`}
function says(){const i=answers.length-1,x=SAYS[i]?.[answers[i]];return x?`<p class="which-says"><b>${esc(name(x[0]))}:</b> ${esc(t(x[1],x[2]))}</p>`:''}
// Who came second. A close one only, and never somebody with no answers.
function second(list=answers){const s=scores(list),w=winner(list);return CAST.filter(c=>c!==w&&s[c]>=3).sort((a,b)=>s[b]-s[a])[0]||''}
const last=()=>{const v=opts.load?.();return WHO[v]?v:''};
function question(){const i=answers.length,q=Q[i];return `<div class="which-question"><p class="which-count">${t(`${i+1} מתוך ${Q.length}`,`${i+1} of ${Q.length}`)}</p><h2 id="which-title" tabindex="-1">${esc(t(...q.q))}</h2><div class="which-answers" role="group" aria-labelledby="which-title">${q.a.map((a,k)=>`<button type="button" data-which="${k}">${esc(t(a[0],a[1]))}</button>`).join('')}</div><div class="which-foot">${says()}${i?`<button type="button" class="which-back" data-which-back>${t('לשאלה הקודמת','Previous question')}</button>`:last()?`<button type="button" class="which-back" data-which-known>${t(`בפעם הקודמת יצא לכם ${name(last())}. לראות שוב`,`Last time you were ${name(last())}. See it again`)}</button>`:''}</div></div>`}
const meet=id=>`<a class="text-link" href="/${lang}/character-${id}/">${t('להכיר את ','Meet ')}${esc(name(id))}</a>`;
const shareButton=(id,label)=>window.ShareBar?.html({kind:two(id)?'character_pair':'character_result',lang,path:url(id),text:shareText(id),label,tone:'dark'})||'';
// mine: you have just finished. Otherwise the page was opened from a friend's link.
function result(id,mine){const w=WHO[id];return `<div class="which-result" data-result="${id}"><div class="which-winner">${fig(id)}</div><div class="which-words"><p class="which-count">${mine?t('ויצא לכם…','And you are…'):t('מי ששלח לכם את זה יצא','Whoever sent you this is')}</p><h2 id="which-title" tabindex="-1">${esc(name(id))}</h2><p class="which-text">${mine?esc(t(...w.x)):t('עכשיו תורכם. שמונה שאלות, ותראו מי אתם ומה יוצא לכם ביחד.','Your turn. Eight questions, and you’ll see who you are, and what the two of you make together.')}</p>
 ${mine?`<p class="which-pairs">${w.w===id?t('מסתדרים בעיקר זה עם זה.','Best company: each other.'):`${t('תסתדרו עם ','You’d get along with ')}<b>${esc(name(w.w))}</b>.`} ${t('קצת פחות עם ','Less so with ')}<b>${esc(name(w.v))}</b>.${second()?` ${t('ויש בכם גם קצת מ־','And there’s a little in you of ')}<b>${esc(name(second()))}</b>.`:''}</p>`:''}
 <div class="which-actions">${mine?shareButton(id,t('לשלוח לחבר ולגלות איזה צמד אתם','Send it to a friend, see what pair you make')):''}<button type="button" class="${mine?'btn secondary':'btn'}" data-which-again${mine?'':' data-keep'}>${mine?t('לשחק שוב','Play again'):t('לגלות מי אני','Find out who I am')}</button>${!mine&&last()?`<button type="button" class="btn secondary" data-which-known>${t(`כבר יצא לי ${name(last())}. איזה צמד אנחנו?`,`I’m already ${name(last())}. What pair are we?`)}</button>`:''}${meet(id)}</div>${mine&&window.BookFact?.(lang,id)||''}</div></div>`}
// The pair: two puppets on one stage. me is empty when the page was opened from a link.
function pair(a,b,me=''){const P=PAIRS()[key(a,b)]||['','','',''],[x,y]=me?[me,me===a?b:a]:[a,b];
 return `<div class="which-result which-duo" data-result="${key(a,b)}"><div class="which-winner">${fig(x)}${fig(y,'is-second')}</div><div class="which-words"><p class="which-count">${me?(x===y?t(`גם אתם יצאתם ${name(x)}`,`You’re ${x==='thenardiers'?'':'a '}${name(x)} too`):t(`אתם ${name(x)}, והחבר יצא ${name(y)}`,`You’re ${name(x)}, and your friend is ${name(y)}`)):x===y?t(`פעמיים ${name(x)}`,`${name(x)}, twice`):`${esc(name(x))} ${t('ו','and ')}${esc(name(y))}`}</p><h2 id="which-title" tabindex="-1">${esc(t(P[0],P[1]))}</h2><p class="which-text">${esc(t(P[2],P[3]))}</p>
 <div class="which-actions">${me?shareButton(key(a,b),t('לשלוח לחבר את הצמד שלכם','Send your friend the two of you'))+shareButton(me,t('עם מי עוד?','Who else?'))+'':`<button type="button" class="btn" data-which-again>${t('ומי אתם?','And who are you?')}</button>`}</div><p class="which-meets">${meet(x)}${x===y?'':meet(y)}</p></div></div>`}
function page(o){lang=o.lang;const duo=two(o.who),shared=WHO[o.who]?o.who:'';answers=[];friend=shared;
 return `<div class="which-page"><section class="which-stage" style="--c:${opts.colors?.[shared||duo?.[0]]||'#8a4526'}"><nav class="breadcrumb wrap" aria-label="${t('נתיב ניווט','Breadcrumb')}"><ol><li><a href="/${lang}/home/">${t('בית','Home')}</a></li>${shared||duo?`<li><a href="${url()}">${t('איזו דמות אתם?','Which character are you?')}</a></li><li><span aria-current="page">${duo?esc(t(...(PAIRS()[o.who]||['','']))):esc(name(shared))}</span></li>`:`<li><span aria-current="page">${t('איזו דמות אתם?','Which character are you?')}</span></li>`}</ol></nav>
 <div class="wrap which-head"><h1>${t('איזו דמות אתם?','Which character are you?')}</h1><p>${t('שמונה שאלות, עשר דמויות. בלי ספוילרים.','Eight questions, ten characters. No spoilers.')}</p></div>
 <div class="wrap" id="which-room" aria-live="polite">${duo?pair(...duo):shared?result(shared,false):question()}</div>${shared||duo?'':row()}<noscript><p class="wrap">${t('כדי לשחק צריך JavaScript.','You need JavaScript to play.')}</p></noscript></section></div>`}
function paint(focus=true,known=''){const done=!!known||answers.length===Q.length,room=root.querySelector('#which-room'),line=root.querySelector('.which-row'),stage=root.querySelector('.which-stage');
 const me=known||(done?winner():'');if(done&&!known)opts.save?.(me);room.innerHTML=done?(friend?pair(friend,me,me):result(me,true)):question();if(done&&friend)history.replaceState(history.state,'',url(key(friend,me)));
 if(!line&&!done)stage.insertAdjacentHTML('beforeend',row());else if(line){const s=scores(),m=Math.max(1,...Object.values(s));if(!answers.length)for(const c of CAST)s[c]=.6;line.querySelectorAll('li').forEach(li=>li.style?.setProperty('--f',(s[li.dataset.who]/m).toFixed(2)))}
 stage.classList.toggle('is-done',done);if(done)stage.style.setProperty('--c',opts.colors?.[me]||'#8a4526');
 if(focus){const h=root.querySelector('#which-title');h.focus({preventScroll:true});if(stage.getBoundingClientRect().top<(done?-8:-160))stage.scrollIntoView({block:'start'})}}
function shareText(id){const d=two(id);if(d){const P=PAIRS()[id];return t(`${name(d[0])} ו${name(d[1])}: ${P[0]}. זה אנחנו`,`${name(d[0])} and ${name(d[1])}: ${P[1]}. That’s us`)}
 return t(`${id==='thenardiers'?'יצאנו':'יצאתי'} ${name(id)} מ״עלובי החיים״. תענו על שמונה שאלות ונראה איזה צמד אנחנו`,`${id==='thenardiers'?'We’re the Thénardiers':'I’m '+name(id)} from Les Misérables. Answer eight questions and let’s see what pair we make`)}
function click(e){const b=e.target.closest('button');if(!b||!root.contains(b))return;const d=b.dataset;if('which' in d){answers.push(+d.which);paint()}else if('whichKnown' in d){answers=[];paint(true,last())}else if('whichBack' in d){answers.pop();paint()}else if('whichAgain' in d){answers=[];if(!('keep' in d))friend='';if(location.pathname!==url()&&location.pathname+'/'!==url())history.pushState(null,'',url());paint()}}
function mount(el,o={}){cleanup();if(window.__PRERENDER_STATIC||!el.querySelector)return;root=el.querySelector('.which-page');if(!root)return;opts=o;root.addEventListener('click',click);if(last())known()}
// The page is drawn before the browser's memory is at hand, so the way back to your own result is added here.
function known(){const room=root.querySelector('#which-room'),id=WHO[friend]?friend:'';if(id)room.innerHTML=result(id,false);else if(!root.querySelector('.which-result'))room.innerHTML=question()}
function cleanup(){root?.removeEventListener?.('click',click);root=null}
const trail=(id,label)=>l=>[{label:l==='he'?'בית':'Home',href:`/${l}/home/`},{label:l==='he'?'איזו דמות אתם?':'Which character are you?',href:`/${l}/which-character/`},{label:label[l==='he'?0:1],href:`/${l}/which-character/${id}/`}];
const picture=(id,alt)=>({path:`/assets/share/which/${id}.jpg`,width:1200,height:630,type:'image/jpeg',alt});
function metadata(id){const d=two(id);if(d){const P=PAIRS()[id],[a,b]=d.map(k=>WHO[k].n);return {title:{he:`${a[0]} ו${b[0]}: ${P[0]}`,en:`${a[1]} and ${b[1]}: ${P[1]}`},description:{he:P[2],en:P[3]},canonicalRoute:'which-character/'+id,socialImage:picture(id,{he:`הבובות של ${a[0]} ושל ${b[0]} זו לצד זו על במה`,en:`The puppets of ${a[1]} and ${b[1]} side by side on a stage`}),trail:trail(id,P)}}
 if(!WHO[id])return null;const n=WHO[id].n;return {title:{he:`${id==='thenardiers'?'יצאנו':'יצאתי'} ${n[0]}. ומי אתם? נראה איזה צמד אנחנו`,en:`${id==='thenardiers'?'We’re the Thénardiers':'I’m '+n[1]}. Who are you? Let’s see what pair we make`},description:{he:'שמונה שאלות על עלובי החיים, בלי ספוילרים. בסוף רואים איזו דמות אתם, ואיזה צמד יצא לכם עם מי ששלח.',en:'Eight spoiler-free questions about Les Misérables. At the end you see who you are, and what pair you make with whoever sent this.'},canonicalRoute:'which-character/'+id,socialImage:picture(id,{he:`בובה של ${n[0]} על במה, והשאלה ומי אתם`,en:`A puppet of ${n[1]} on a stage, with the question and you?`}),trail:trail(id,n)}}
window.WhichCharacter={page,mount,cleanup,metadata,has:id=>!!WHO[id]||!!two(id),two,key,shareText,cast:CAST,names:WHO,questions:Q,winner,setColors:c=>{opts.colors=c}};
})();
