/* The twenty-four moments of "Which character are you?". Eight places, three moments for each; a round takes one of every place.
   An answer never belongs to one character. The ten are split between the answers by motive, in another way in every place (LEANS),
   and the three moments of a place are split alike, so every mix of moments is equally fair.
   Two places come back later in the round: 5 is what became of 0, and 6 is what became of the thing picked up in 1.
   An answer: what it says, what you did (the character who walks up to you says it back), and who answers from the dark, he and en. */
(()=>{'use strict';
const LEANS=[
 [['valjean','eponine'],['javert','marius','enjolras'],['bishop','cosette','fantine'],['thenardiers','gavroche']],
 [['fantine','marius','cosette'],['bishop','valjean'],['eponine','thenardiers'],['enjolras','gavroche','javert']],
 [['enjolras','marius','fantine','gavroche','eponine'],['valjean','javert','bishop','cosette','thenardiers']],
 [['bishop','fantine','valjean'],['gavroche','thenardiers'],['enjolras','javert'],['cosette','marius','eponine']],
 [['fantine','valjean'],['marius','eponine'],['javert','enjolras','thenardiers'],['bishop','cosette','gavroche']],
 [['cosette','javert'],['valjean','bishop','eponine'],['marius','fantine'],['gavroche','thenardiers','enjolras']],
 [['bishop','gavroche','valjean','enjolras','fantine'],['cosette','marius','eponine','javert','thenardiers']],
 [['valjean','javert','marius'],['bishop','fantine'],['gavroche','eponine','enjolras'],['cosette','thenardiers']]];
const a=(he,en,didHe,didEn,who,sayHe,sayEn,at)=>({t:[he,en],did:[didHe,didEn],say:[who,sayHe,sayEn],at});
/* kind: tell (say what you do), pick (take a thing), two (one way or the other), beside (who you stand next to), unsaid (the line you leave out).
   then: how the moment opens, by the answer that was given in the earlier place. */
const PLACES=[
[ // 0: something that isn't yours
 {kind:'tell',q:['מצאתם ברחוב ארנק מלא כסף, עם כתובת.','You find a wallet full of cash in the street, with an address.'],a:[
  a('משחילים אותו בתיבת הדואר והולכים','I drop it through the letterbox and go','השחלתם ארנק מלא בתיבת דואר והלכתם','dropped a full wallet through a letterbox and walked away','valjean','ככה עדיף. תודות זה דבר מסובך.','Better that way. Thanks are a complicated business.'),
  a('מחזירים ביד, עם רשימה של מה שהיה בו','I hand it back, with a list of what was in it','החזרתם ארנק עם רשימה של מה שהיה בו','returned a wallet with a list of what was in it','javert','בשני עותקים, אני מקווה.','In two copies, I hope.'),
  a('קודם מחפשים בפנים תמונה של מישהו','First I look inside for a photo of someone','חיפשתם בארנק קודם כול תמונה','looked in a wallet for a photo before anything else','cosette','ומי היה בתמונה?','And who was in the photo?'),
  a('מחזירים. על הפרס לא נתווכח','I return it. I won’t argue about the reward','החזרתם ארנק ולא התווכחתם על הפרס','returned a wallet and didn’t argue about the reward','thenardiers','גם אנחנו לא מתווכחים. אנחנו נוקבים בסכום.','We never argue either. We name a figure.')]},
 {kind:'tell',q:['מישהו לוקח תפוח מהדוכן ובורח. רק אתם ראיתם.','Somebody takes an apple from a stall and runs. Only you saw.'],a:[
  a('משלמים עליו בשקט וממשיכים ללכת','I quietly pay for it and walk on','שילמתם על תפוח של מישהו אחר ולא אמרתם מילה','paid for somebody else’s apple and never said a word','eponine','אני ראיתי. אני לא אגיד.','I saw you. I won’t tell.'),
  a('אומרים בקול שראינו. ככה לא עושים','I say out loud that I saw it. That’s not how it’s done','אמרתם בקול מה ראיתם','said out loud what you had seen','javert','סוף סוף, עד.','At last, a witness.'),
  a('חושבים אם מי שברח אכל הבוקר','I wonder if the runner had any breakfast','שאלתם את עצמכם אם גנב התפוח אכל בבוקר','wondered whether an apple thief had eaten breakfast','bishop','אם לא, התפוח היה קטן מדי.','If not, the apple was too small.'),
  a('מתפעלים מהמהירות','I admire the speed','התפעלתם מהמהירות של גנב תפוחים','admired the speed of an apple thief','gavroche','ואת הסיבוב בפינה ראיתם? יפה, מה?','And the turn at the corner, did you see that? Lovely, eh?')]},
 {kind:'tell',q:['השכנים בחו״ל, והשליח השאיר אצלכם חבילה שלהם. משהו בפנים מצייץ.','The neighbours are abroad and the courier left you their parcel. Something inside is chirping.'],a:[
  a('פותחים, מכבים, סוגרים כאילו לא היינו שם','I open it, switch it off and close it as if I was never there','השתקתם חבילה של שכנים וסגרתם אותה כמו שהייתה','silenced a neighbour’s parcel and closed it just as it was','eponine','אף אחד לא יידע. חוץ ממני.','Nobody will know. Except me.'),
  a('לא פותחים. זאת חבילה של מישהו אחר','I don’t open it. It’s somebody else’s','לא פתחתם חבילה שמצייצת, כי היא לא שלכם','left a chirping parcel shut, because it wasn’t yours','javert','כמה ציוצים בדקה? צריך לרשום.','How many chirps a minute? It should be written down.'),
  a('מתקשרים לשאול אם זאת מתנה למישהו','I ring to ask if it’s a present for someone','התקשרתם לשאול למי המתנה','rang up to ask who the present was for','fantine','אם זה לילדה, תגידו שהגיע בשלום.','If it’s for a little girl, tell them it arrived safely.'),
  a('פותחים הימורים על מה יש בפנים','I start taking bets on what’s inside','פתחתם הימורים על חבילה מצייצת','took bets on a chirping parcel','gavroche','שעון. לא, תרנגול. אני על תרנגול.','A clock. No, a cockerel. Put me down for a cockerel.')]}],
[ // 1: a thing to pick up
 {kind:'pick',q:['מישהו השאיר דברים על המדרכה. אתם לוקחים רק אחד.','Somebody left things out on the pavement. You take only one.'],a:[
  a('פתק בלי שם','A note with no name','הרמתם פתק בלי שם','picked up a note with no name on it','marius','קראתם? אל תספרו לי. טוב, תספרו.','Did you read it? Don’t tell me. All right, tell me.','note'),
  a('חצי נר','Half a candle','הרמתם חצי נר','picked up half a candle','bishop','חצי נר מספיק לשניים.','Half a candle is enough for two.','candle'),
  a('מפתח של משהו','A key to something','הרמתם מפתח בלי לדעת של מה','picked up a key without knowing what it opens','eponine','אני יודעת איזו דלת.','I know which door.','key'),
  a('משרוקית','A whistle','הרמתם משרוקית','picked up a whistle','gavroche','עכשיו! מה, לא עכשיו?','Now! What, not now?','whistle')]},
 {kind:'pick',q:['עוברים דירה, וקרטון אחד נקרע. מה תופסים קודם?','Moving day, and a box bursts. What do you catch first?'],a:[
  a('המכתבים','The letters','תפסתם קודם את המכתבים','caught the letters first','marius','תתחילו מהכי ישן. ואז שוב מהתחלה.','Start with the oldest. Then start again.','letters'),
  a('הלחם של השכנים','The neighbours’ loaf','תפסתם קודם את הלחם','caught the bread first','valjean','לחם מחזיקים בשתי ידיים.','Bread you hold with both hands.','loaf'),
  a('המראה הסדוקה','The cracked mirror','תפסתם קודם מראה סדוקה','caught a cracked mirror first','thenardiers','סדוקה? אנחנו היינו אומרים עתיקה.','Cracked? We’d have said antique.','mirror'),
  a('המצפן','The compass','תפסתם קודם את המצפן','caught the compass first','gavroche','אני הולך לפי האף. גם מגיעים.','I go by my nose. You get there too.','compass')]},
 {kind:'pick',q:['שוק פשפשים, רגע לפני שסוגרים. מה בא איתכם הביתה?','A flea market, just before closing. What goes home with you?'],a:[
  a('תמונה של מישהי זרה','A picture of a stranger','הבאתם הביתה תמונה של מישהי זרה','brought home a picture of a stranger','cosette','צריך לה שם. בואו נמצא לה.','She needs a name. Let’s find her one.','portrait'),
  a('קומקום','A teapot','הבאתם הביתה קומקום בשביל מי שיבוא','brought home a teapot for whoever might come','bishop','שש כוסות. ליתר ביטחון, שמונה.','Six cups. To be safe, eight.','teapot'),
  a('תיבה נעולה','A locked box','הבאתם הביתה תיבה נעולה בלי מפתח','brought home a locked box with no key','thenardiers','אל תפתחו. סגורה היא שווה יותר.','Don’t open it. It’s worth more shut.','chest'),
  a('שעון מעורר','An alarm clock','הבאתם הביתה שעון שמעיר את כל הבניין','brought home a clock that wakes the whole building','enjolras','סוף סוף משהו שמעיר את הרחוב.','At last, something to wake the street.','clock')]}],
[ // 2: now, or not so fast
 {kind:'two',q:['האוטובוס האחרון כבר בתחנה. אם תרוצו, אולי.','The last bus is already at the stop. If you run, maybe.'],a:[
  a('רצים','I run','רצתם אחרי האוטובוס האחרון','ran for the last bus','gavroche','אני תלוי מאחור. יש מקום!','I’m hanging on the back. There’s room!'),
  a('הולכים ברגל. לילה יפה','I walk. It’s a fine night','ויתרתם על האוטובוס האחרון והלכתם ברגל','let the last bus go and walked','javert','הבא יוצא ב־5:42. בדקתי.','The next one leaves at 5:42. I checked.')]},
 {kind:'two',q:['מחר בבוקר יש פגישה חשובה. חבר כותב: כוכבים נופלים, עולים לגג?','An important meeting in the morning. A friend writes: shooting stars, come up on the roof?'],a:[
  a('כבר על הגג','Already on the roof','עליתם לגג בלילה שלפני פגישה חשובה','went up on the roof the night before an important meeting','marius','ביקשתי שלוש פעמים את אותו הדבר.','I made the same wish three times.'),
  a('מסתכלים מהחלון, והשעון מכוון','From the window, with the alarm set','ראיתם כוכבים נופלים מהחלון, עם שעון מכוון','watched shooting stars from the window, with the alarm set','valjean','גם מהחלון הם נופלים.','They fall past the window too.')]},
 {kind:'two',q:['גשם חזק, ואין לכם מטרייה.','It’s pouring, and you have no umbrella.'],a:[
  a('יוצאים. זה רק מים','Out I go. It’s only water','יצאתם לגשם בלי מטרייה','walked out into the rain without an umbrella','eponine','אני אוהבת גשם. הוא לא שואל שאלות.','I like rain. It doesn’t ask questions.'),
  a('מחכים מתחת לגגון. תמיד מתחילה שם שיחה','I wait under the awning. A chat always starts there','חיכיתם מתחת לגגון שתתחיל שיחה','waited under an awning for somebody to start talking','thenardiers','יש לנו מטריות. המחיר עלה לפני רגע.','We have umbrellas. The price went up a moment ago.')]}],
[ // 3: whom to stand beside
 {kind:'beside',q:['מסיבה שאתם לא מכירים בה אף אחד. ליד מי נעמדים?','A party where you know nobody. Who do you stand next to?'],a:[
  a('זו שלבד ליד הדלת','The one alone by the door','נעמדתם ליד מי שעמדה לבד','stood next to somebody who was on her own','fantine','היא תזכור את זה. תאמינו לי.','She’ll remember it. Believe me.','magloire'),
  a('זה שכולם צוחקים סביבו','The one everybody’s laughing with','נעמדתם איפה שצוחקים','stood where the laughing was','thenardiers','מקום מצוין. שם אף אחד לא מסתכל על הכיסים.','Excellent spot. Nobody there is minding their pockets.','courfeyrac'),
  a('זה שלא מאמין לאף מילה','The one who doesn’t believe a word','בחרתם לעמוד ליד מי שלא מאמין לאף מילה','chose to stand by the one who didn’t believe a word','enjolras','אותו? הוא לא מאמין בכלום. אני מאמין בשביל שנינו.','Him? He believes in nothing. I believe enough for both of us.','grantaire'),
  a('זה שמדבר עם העציץ','The one talking to the plant','נעמדתם ליד מי שדיבר עם העציץ','stood next to the one talking to a plant','cosette','ומה העציץ ענה?','And what did the plant say?','mabeuf')]},
 {kind:'beside',q:['רכבת, וארבעה מקומות פנויים. ליד מי יושבים?','A train with four free seats. Who do you sit next to?'],a:[
  a('הילד שנוסע לבד','The boy travelling alone','ישבתם ליד הילד שנסע לבד','sat next to a boy who was travelling alone','valjean','תשאלו אותו אם יש לו כסף לדרך חזרה.','Ask him if he has the fare home.','gervais'),
  a('זה שאין לו כרטיס','The one without a ticket','ישבתם ליד מי שאין לו כרטיס','sat next to the one without a ticket','gavroche','גם לי אין. זוזו קצת.','Me neither. Shove up.','montparnasse'),
  a('זה שנואם לכל הקרון','The one addressing the whole carriage','ישבתם ליד מי שנאם לכל הקרון','sat by the man addressing the whole carriage','javert','מותר לנאום. עומדים מאחורי הקו הצהוב.','Speeches are allowed. Behind the yellow line.','hugo'),
  a('זה ששקע בספר ופספס את התחנה','The one so deep in a book he missed his stop','ישבתם ליד מי ששכח לרדת בתחנה שלו','sat by the one who had read past his stop','marius','זה קרה לי אתמול. והיום.','That happened to me yesterday. And today.','mabeuf')]},
 {kind:'beside',q:['יוצאים לטיול, וכולם מתחלקים לזוגות. עם מי הולכים?','A long hike, and everyone pairs up. Who do you walk with?'],a:[
  a('זה שהולך לאט','The one who walks slowly','הלכתם בקצב של מי שהולך לאט','walked at the pace of the slowest one','valjean','את התיק שלו אני לוקח.','I’ll take his bag.','fauchelevent'),
  a('זה שכבר באמצע בדיחה','The one who’s already telling a joke','הלכתם עם מי שכבר היה באמצע בדיחה','walked with the one who was already telling a joke','gavroche','אני מכיר את הסוף! לא, תמשיכו.','I know the ending! No, go on.','courfeyrac'),
  a('זה עם המפה, והדעות','The one with the map, and the opinions','הלכתם עם מי שהיו לו מפה ודעות','walked with the one who had a map and opinions','enjolras','מפה זה טוב. את הדעות נתקן בדרך.','A map is good. We’ll fix the opinions on the way.','gillenormand'),
  a('זו ששותקת ומסתכלת','The one who looks and says nothing','הלכתם עם מי ששותקת ומסתכלת','walked with the one who looks and says nothing','eponine','היא ראתה הכול. בסוף תשאלו אותה.','She’s seen everything. Ask her at the end.','simplice')]}],
[ // 4: the line you leave out
 {kind:'unsaid',q:['חבר מבקש עזרה במעבר דירה. איזו שורה תמחקו לפני ששולחים?','A friend needs help moving. Which line do you delete before sending?'],open:['בטח שאבוא.','Of course I’ll come.'],a:[
  a('כואב לי הגב כבר שבוע','My back’s been bad all week','מחקתם שכואב לכם הגב','deleted the line about your bad back','valjean','ספה זה כלום. פעם הרמתי עגלה.','A sofa is nothing. I once lifted a cart.'),
  a('התגעגעתי אליך','I’ve missed you','מחקתם ״התגעגעתי אליך״','deleted “I’ve missed you”','eponine','ראיתי שמחקתם.','I saw you delete it.'),
  a('אין לי מושג איך נוריד את הספה','I’ve no idea how we’ll get the sofa down','מחקתם שאין לכם מושג','deleted the part where you had no idea','thenardiers','נכון מאוד. דבר כזה לא אומרים ללקוח.','Quite right. Never say that to a customer.'),
  a('אמרתי לך שהדירה ההיא קטנה','I told you that flat was too small','מחקתם ״אמרתי לך״','deleted “I told you so”','bishop','דירה קטנה זה דווקא נעים. מוצאים בה את כולם.','A small place is rather nice. You can find everybody.')]},
 {kind:'unsaid',q:['ראיתם הצגה של חברה, והיא שואלת איך היה. מה לא תגידו?','You’ve seen a friend’s play and she asks how it was. What do you leave out?'],open:['איזה ערב.','What an evening.'],a:[
  a('באתי ישר ממשמרת לילה','I came straight from a night shift','לא סיפרתם שבאתם ישר ממשמרת לילה','never mentioned you’d come straight from a night shift','fantine','קצת רואים. לא נורא.','It shows a little. Never mind.'),
  a('בכיתי בסצנה הקטנה שלך','I cried at your one small scene','לא סיפרתם שבכיתם בסצנה הקטנה שלה','never told her you cried at her one small scene','marius','אני בכיתי כבר במלתחה.','I was crying by the cloakroom.'),
  a('לא הבנתי את הסוף','I didn’t understand the ending','לא הודיתם שלא הבנתם את הסוף','never admitted you hadn’t understood the ending','javert','אני הבנתי הכול. חוץ מלמה הם שרו.','I understood everything. Except why they were singing.'),
  a('אמרתי לך שהכובע גדול מדי','I did say the hat was too big','לא הזכרתם שצדקתם לגבי הכובע','never mentioned that you’d been right about the hat','gavroche','הכובע היה הכי טוב!','The hat was the best bit!')]},
 {kind:'unsaid',q:['אחותכם בטלפון: מה שלומכם? על מה לא תספרו לה?','Your sister’s on the phone: how are you? What do you keep back?'],open:['הכול בסדר.','All fine here.'],a:[
  a('לא ישנתי טוב כל השבוע','I haven’t slept properly all week','לא סיפרתם לאחותכם שאתם לא ישנים','never told your sister you weren’t sleeping','valjean','היא שמעה. אחיות שומעות.','She heard. Sisters do.'),
  a('נראה לי שהתאהבתי','I think I’m in love','לא סיפרתם לאחותכם שהתאהבתם','never told your sister you were in love','eponine','גם אני לא מספרת.','I don’t tell either.'),
  a('עשיתי טעות בעבודה','I made a mistake at work','לא סיפרתם לאחותכם על הטעות בעבודה','never told your sister about the mistake at work','javert','טעות? בטופס או במהות?','A mistake? In the form, or in substance?'),
  a('צדקתי לגבי האוטו ההוא','I was right about that car','לא הזכרתם לאחותכם שצדקתם','never reminded your sister that you’d been right','gavroche','״צדקתי״ זאת המילה הכי משעממת בפריז.','“I was right” is the dullest thing you can say in Paris.')]}],
[ // 5: what became of 0
 {kind:'tell',then:[['בעל הארנק תלה מודעות: מי החזיר לי אותו?','The wallet’s owner has put up posters: who brought it back?'],['בעל הארנק מתקשר. ברשימה שלכם היה מטבע אחד יותר מדי.','The wallet’s owner rings. Your list had one coin too many.'],['בעל הארנק מתקשר. הוא רוצה לספר לכם מי בתמונה.','The wallet’s owner rings. They’d like to tell you who’s in the photo.'],['בעל הארנק מתקשר. הפרס הוא עוגה, ואפו אותה בבית.','The wallet’s owner rings. The reward is a cake, home-made.']],
  q:['מזמינים אתכם לקפה.','You’re invited for coffee.'],a:[
  a('באים, ושואלים איך ארנק כזה נופל','I go, and ask how you drop a wallet like that','שאלתם איך ארנק כזה נופל','asked how anyone drops a wallet like that','javert','השאלה הראשונה הנכונה.','The correct first question.'),
  a('״תעבירו את זה הלאה״, ונשארים בבית','“Pass it on to somebody”, and I stay at home','ביקשתם שיעבירו את זה הלאה, וויתרתם על הקפה','asked them to pass it on and skipped the coffee','bishop','ככה זה ממשיך ללכת.','That’s how it keeps going.'),
  a('מתרגשים ומגיעים יום לפני','I’m so excited I turn up a day early','הגעתם לקפה יום לפני הזמן','turned up for coffee a day early','marius','רק יום?','Only a day?'),
  a('באים, ויוצאים שותפים למשהו','I go, and we leave as partners in something','יצאתם מקפה עם אדם זר כשותפים','left coffee with a stranger as partners','thenardiers','שותפים! מי חותם ראשון?','Partners! Who signs first?')]},
 {kind:'tell',then:[['למחרת, זה שברח עם התפוח שמע מי שילם עליו.','The next day, the apple runner has heard who paid for it.'],['למחרת, זה שברח עם התפוח מחכה לכם ליד הדוכן, אדום כמוהו.','The next day, the apple runner is waiting for you at the stall, as red as the apple.'],['למחרת, זה שברח עם התפוח עומד שוב ליד הדוכן. הפעם רק מסתכל.','The next day, the apple runner is back at the stall. Only looking, this time.'],['למחרת, זה שברח עם התפוח מזהה אתכם ומחייך.','The next day, the apple runner recognises you and grins.']],
  q:['מה אומרים לו?','What do you say?'],a:[
  a('״למה לא ביקשת?״','“Why didn’t you ask?”','שאלתם אותו ״למה לא ביקשת?״','asked “why didn’t you ask?”','cosette','גם אני הייתי שואלת. בנימוס.','I’d have asked that too. Politely.'),
  a('״יש לי שניים. קח״','“I’ve got two. Here”','חלקתם תפוח עם מי שכבר לקח אחד','shared an apple with someone who’d already taken one','valjean','את הגדול, אני מקווה.','The bigger one, I hope.'),
  a('״גם לי היה פעם בוקר כזה״','“I had a morning like that once”','סיפרתם לאדם זר על בוקר רע שלכם','told a stranger about a bad morning of your own','fantine','כשמספרים את זה, זה נהיה קל יותר. קצת.','It gets lighter when you tell it. A little.'),
  a('״בפעם הבאה הולכים יחד״','“Next time we go together”','הצעתם לו ללכת יחד בפעם הבאה','said that next time you’d go together','enjolras','יחד זה כבר משהו אחר לגמרי.','Together is another matter altogether.')]},
 {kind:'tell',then:[['השכנים חזרו. החבילה נראית להם מסודרת מדי.','The neighbours are back. The parcel looks a little too tidy to them.'],['השכנים חזרו. החבילה סגורה, והציוץ נגמר ביום שלישי.','The neighbours are back. The parcel is shut, and the chirping stopped on Tuesday.'],['השכנים חזרו. מסתבר שהמתנה הייתה בשבילכם.','The neighbours are back. It turns out the present was for you.'],['השכנים חזרו. הם שמעו על ההימורים.','The neighbours are back. They’ve heard about the betting.']],
  q:['הם מזמינים אתכם לארוחת ערב.','They ask you to dinner.'],a:[
  a('באים, ושואלים סוף סוף מה צייץ','I go, and finally ask what was chirping','שאלתם בארוחה מה צייץ שם','asked over dinner what had been chirping','cosette','שעון קוקייה! הציפור רק רצתה לצאת.','A cuckoo clock! The bird only wanted to come out.'),
  a('באים, ושוטפים כלים לפני ששמים לב','I go, and wash up before anyone notices','שטפתם כלים לפני שמישהו שם לב','did the washing-up before anyone noticed','valjean','אתם שוטפים, אני מנגב.','You wash, I’ll dry.'),
  a('באים, ומספרים יותר ממה שהתכוונו','I go, and tell them more than I meant to','סיפרתם על עצמכם יותר ממה שהתכוונתם','told them more about yourselves than you meant to','marius','אצלי זה קורה כבר במרק.','With me it happens during the soup.'),
  a('באים, ועד הקינוח יש ועד בית חדש','I go, and by dessert there’s a new residents’ committee','הקמתם ועד בית לפני הקינוח','set up a residents’ committee before dessert','enjolras','יש לי סעיף לסדר היום.','I have an item for the agenda.')]}],
[ // 6: what became of the thing from 1
 {kind:'two',then:[['הפתק עוד בכיס. מישהו ברחוב מחפש משהו על הרצפה.','The note’s still in your pocket. Somebody in the street is searching the ground.'],['חצי הנר עוד בכיס. בבת אחת נגמר החשמל בכל הרחוב.','The half candle’s still in your pocket. All at once the whole street goes dark.'],['המפתח עוד בכיס. מישהי עומדת מול דלת נעולה ומחטטת בתיק.','The key’s still in your pocket. Somebody’s at a locked door, digging in her bag.'],['המשרוקית עוד בכיס. מישהו רץ וצועק לאוטובוס שיעצור.','The whistle’s still in your pocket. Somebody’s running and shouting for a bus to stop.']],
  q:['מוציאים מהכיס, או מחכים רגע?','Out of the pocket, or wait a moment?'],a:[
  a('מוציאים. בשביל רגע כזה הרמתי','Out it comes. That’s why I picked it up','הוצאתם מהכיס בלי לחשוב פעמיים','took it out of your pocket without thinking twice','gavroche','ועכשיו הכיס ריק. אפשר למלא.','And now the pocket’s empty. Room for more.'),
  a('מחכים. קודם מבינים מה קורה','I wait. First I see what’s going on','חיכיתם רגע כדי להבין מה קורה','waited a moment to see what was going on','eponine','אני מחכה איתכם.','I’ll wait with you.')]},
 {kind:'two',then:[['המכתבים על השולחן החדש. השכנה רואה בול שחסר לה באוסף.','The letters are on the new table. The neighbour spots a stamp her collection needs.'],['הלחם על השולחן החדש. השכנה לא הספיקה לקנות.','The loaf is on the new table. The neighbour didn’t get to the baker in time.'],['המראה על השולחן החדש. לשכנה יש הערב פגישה, ואין לה מראה.','The mirror is on the new table. The neighbour has a date tonight, and no mirror.'],['המצפן על השולחן החדש. הבן של השכנה יוצא מחר לטיול ראשון לבד.','The compass is on the new table. The neighbour’s son sets off on his first hike tomorrow.']],
  q:['מה אומרים לשכנה?','What do you say to the neighbour?'],a:[
  a('״קחי, בשמחה״','“Take it, please”','אמרתם לשכנה חדשה ״קחי, בשמחה״','told a new neighbour “take it, please”','enjolras','אם כל הבניין היה כזה, לא היה לי על מה לנאום.','If the whole building were like you, I’d have nothing to make speeches about.'),
  a('״רגע, קודם תספרי לי קצת״','“Wait, tell me a little first”','ביקשתם לשמוע סיפור לפני שנתתם','asked for the story before you gave','thenardiers','נכון. גם מידע זה תשלום.','Right. Information is payment too.')]},
 {kind:'two',then:[['התמונה מהשוק תלויה אצלכם. מישהי עוצרת מול החלון: זו סבתא שלה.','The picture from the market is on your wall. Somebody stops at the window: that’s her grandmother.'],['הקומקום מהשוק אצלכם על האדן. מישהי עוצרת מול החלון: כזה היה לסבתא שלה.','The teapot from the market is on your sill. Somebody stops at the window: her grandmother had one.'],['התיבה מהשוק אצלכם על האדן. מישהי עוצרת מול החלון: המפתח אצל סבתא שלה.','The box from the market is on your sill. Somebody stops at the window: her grandmother has the key.'],['השעון מהשוק מצלצל אצלכם. מישהי עוצרת מול החלון: ככה העירו אותה אצל סבתא.','The clock from the market goes off. Somebody stops at the window: that’s how she woke at her grandmother’s.']],
  q:['היא לא מבקשת. רק מסתכלת.','She doesn’t ask. She only looks.'],a:[
  a('עוטפים ונותנים לה','I wrap it up and give it to her','עטפתם ונתתם את זה למי שרק הסתכלה','wrapped it up for somebody who was only looking','valjean','טוב שעטפתם. ככה לא רואים כמה קשה לכם להיפרד ממנו.','Good that you wrapped it. That way nobody sees how hard it was to part with.'),
  a('מזמינים אותה לבוא לראות מתי שתרצה','I tell her to come and see it whenever she likes','הזמנתם אותה לבוא לראות מתי שתרצה','told her to come and see it whenever she liked','cosette','היא תבוא. תשאירו כיסא ליד החלון.','She’ll come. Leave a chair by the window.')]}],
[ // 7: what should be left of you
 {kind:'tell',q:['ומה הייתם רוצים שיגידו עליכם?','And what would you like people to say about you?'],a:[
  a('שבאתם כשאמרתם שתבואו','That you came when you said you would','רציתם שיגידו שבאתם כשאמרתם','wanted people to say you came when you said you would','javert','בשעה עגולה, אני מניח.','On the hour, I assume.'),
  a('שאצלכם אפשר להוריד נעליים','That people could take their shoes off at yours','רציתם שאצלכם יורידו נעליים','wanted people to take their shoes off at yours','bishop','ליד האש. עד הבוקר הן יתייבשו.','By the fire. They’ll be dry by morning.'),
  a('שהלכתם ראשונים כשכולם היססו','That you went first when everyone hesitated','רציתם שיגידו שהלכתם ראשונים','wanted to be the ones who went first','gavroche','אני הייתי לפניכם. טוב, ביחד.','I was ahead of you. All right, together.'),
  a('שמכל דבר יצאתם עם סיפור','That you came out of everything with a story','רציתם לצאת מכל דבר עם סיפור','wanted to come out of everything with a story','cosette','אז תספרו. מההתחלה.','Then tell it. From the beginning.')]},
 {kind:'tell',q:['איזו מחמאה תשמרו הכי הרבה זמן?','Which compliment would you keep the longest?'],a:[
  a('״אף פעם לא הייתי צריך להזכיר לכם״','“I never had to remind you”','שמרתם את המחמאה שלא היה צריך להזכיר לכם','kept the compliment about never needing a reminder','valjean','זה כל מה שרציתי לשמוע.','That’s all I ever wanted to hear.'),
  a('״נרדמתי אצלכם על הספה״','“I fell asleep on your sofa”','לקחתם כמחמאה שנרדמו לכם על הספה','took it as a compliment that somebody fell asleep on your sofa','fantine','ושמתם עליו שמיכה?','And did you put a blanket over him?'),
  a('״עם אף אחד אחר לא הייתי קופץ״','“I wouldn’t have jumped with anyone else”','שמרתם מחמאה ממי שקפץ איתכם','kept a compliment from somebody who jumped with you','eponine','אני קפצתי לפניכם. לא ראיתם.','I jumped before you. You didn’t see.'),
  a('״ואיך בסוף עוד הצלחתם לצחוק?״','“And how were you still laughing at the end?”','שמרתם מחמאה על זה שצחקתם בסוף','kept a compliment about laughing at the end','thenardiers','תמיד צוחקים בסוף. זה מסיח את הדעת.','Always laugh at the end. It’s distracting.')]},
 {kind:'tell',q:['ומה כתוב עליכם בגב הספר?','And what does the back of the book say about you?'],a:[
  a('״הבטיחו בעמוד 3, וזכרו בעמוד 1,000״','“Promised on page 3, remembered on page 1,000”','רציתם לזכור בעמוד 1,000 מה שהבטחתם בעמוד 3','wanted to remember on page 1,000 what you promised on page 3','marius','אלף עמודים זה לא הרבה, כשמחכים.','A thousand pages isn’t long, when you’re waiting.'),
  a('״תמיד היה אצלם עוד כיסא״','“There was always one more chair”','רציתם שתמיד יהיה אצלכם עוד כיסא','wanted always to have one more chair','bishop','שניים. אחד לאורח של האורח.','Two. One for the guest’s guest.'),
  a('״כולם עצרו, והם המשיכו״','“Everyone stopped, and they went on”','רציתם להמשיך כשכולם עוצרים','wanted to go on when everyone stops','enjolras','את המשפט הזה תדפיסו בגדול.','Print that line large.'),
  a('״כל פרק התחיל רע ונגמר בסדר״','“Every chapter began badly and ended all right”','רציתם שכל פרק יתחיל רע וייגמר בסדר','wanted every chapter to begin badly and end all right','thenardiers','חוץ מהפרק עם החשבון.','Except the chapter with the bill.')]}]];
/* What the character adds after saying back what you did. Three each, one a round. */
const LAST={
 valjean:[['מזה אפשר להתחיל.','A person could start from there.'],['אני יודע כמה זה שוקל.','I know what that weighs.'],['לא חייבים לספר על זה לאף אחד.','You don’t have to tell anyone about it.']],
 javert:[['בדקתי פעמיים. אין לי הערות.','I checked twice. I have no remarks.'],['עקבי מאוד. מאושר.','Very consistent. Approved.'],['רשמתי, עם השעה.','I’ve written it down, with the time.']],
 bishop:[['ידעתי עוד לפניכם. השולחן ערוך.','I knew before you did. The table’s laid.'],['אצלי זה מספיק. הדלת פתוחה.','For me that’s enough. The door’s open.'],['ואתם עוד שואלים מי אתם?','And you’re still asking who you are?']],
 fantine:[['מישהו צריך להגיד לכם תודה. אז תודה.','Somebody should thank you. So, thank you.'],['תשאירו משהו גם לעצמכם.','Keep a little for yourselves too.'],['על זה אני אחשוב הרבה אחרי שתלכו.','I’ll think about that long after you’ve gone.']],
 thenardiers:[['אנשים כמונו! יש לנו חדר פנוי, כמעט בחינם.','Our kind of people! We have a room, nearly free.'],['מקצוענים. תשאירו את המעיל אצלנו.','Professionals. Leave your coat with us.'],['איזה מזל שנפגשנו. המזל עולה קצת.','What luck that we met. Luck costs a little.']],
 cosette:[['ועכשיו תספרו לי את מה שלא סיפרתם.','Now tell me the part you left out.'],['יש לי ספסל בגינה ומיליון שאלות.','I have a bench in the garden and a million questions.'],['ולמה דווקא ככה? באמת, אני רוצה לדעת.','And why like that? Really, I want to know.']],
 marius:[['הלכתי אחריכם חצי רחוב כדי להגיד לכם את זה.','I followed you half the street to tell you that.'],['אם אני אכתוב לכם, תענו?','If I write to you, will you answer?'],['אני מתרגש. תכף זה יעבור. לא, לא יעבור.','I’m moved. It’ll pass. No, it won’t.']],
 eponine:[['חשבתם שאף אחד לא ראה. אני ראיתי.','You thought nobody saw. I saw.'],['אני הולכת איתכם עד הפינה.','I’ll walk you to the corner.'],['אל תגידו שאני אמרתי לכם.','Don’t say it was me who told you.']],
 enjolras:[['אז מה אתם עושים מחר בבוקר?','So what are you doing tomorrow morning?'],['עם עוד עשרה כמוכם אפשר להזיז רחוב.','With ten more like you, we could move a street.'],['אל תעמדו בצד. יש לכם מקום מקדימה.','Don’t stand at the side. There’s a place for you in front.']],
 gavroche:[['אתם בסדר. אני אומר את זה פעם בשנה.','You’re all right. I say that once a year.'],['בואו, אני מכיר קיצור.','Come on, I know a short cut.'],['ואני חשבתי שאני היחיד.','And here I thought I was the only one.']]};
window.WHICH_DATA={last:LAST,sets:[0,1,2].map(v=>PLACES.map((p,s)=>{const m=p[v];return {kind:m.kind,q:m.q,open:m.open,then:m.then,
 a:m.a.map((x,k)=>[...x.t,Object.fromEntries(LEANS[s][k].map(c=>[c,m.a.length>2?2:1])),{did:x.did,say:x.say,at:x.at||''}])}}))};
})();
