'use strict';
/* What the quiz barricade is built of. Every question names a few things that suit it (quiz-more.js); a right answer brings one.
   Each thing: [its name with "the", its name with "a", what happened because it was missing], in Hebrew and English, and the size of its picture. */
(()=>{
const THINGS={
 bread:[['הלחם','the loaf'],['לחם','a loaf'],['בלי הלחם השומרים נרדמו רעבים.','Without the loaf, the guards fell asleep hungry.'],236,103],
 candlestick:[['הפמוט','the candlestick'],['פמוט','a candlestick'],['בלי הפמוט היה חושך, בדיוק איפה שז׳אבר עמד.','Without the candlestick it was dark, exactly where Javert stood.'],99,236],
 bed:[['המיטה','the bed'],['מיטה','a bed'],['בלי המיטה אף אחד לא ישן, ואף אחד לא שם לב לז׳אבר.','Without the bed nobody slept, and nobody noticed Javert.'],290,177],
 cart:[['העגלה','the cart'],['עגלה','a cart'],['בלי העגלה נשאר פתח ברוחב של מפקח אחד.','Without the cart there was a gap exactly one inspector wide.'],290,165],
 bell:[['הפעמון','the bell'],['פעמון','a bell'],['בלי הפעמון אף אחד לא שמע את ז׳אבר מגיע.','Without the bell, nobody heard Javert coming.'],220,190],
 bench:[['הספסל','the bench'],['ספסל','a bench'],['בלי הספסל כולם עמדו, ורק ז׳אבר מצא איפה לשבת.','Without the bench everybody stood, and only Javert found a seat.'],261,223],
 chest:[['התיבה','the chest'],['תיבה','a chest'],['בלי התיבה לא היה מאחורי מה להתחבא.','Without the chest there was nothing to hide behind.'],220,236],
 letter:[['המכתב','the letter'],['מכתב','a letter'],['בלי המכתב אף אחד לא ידע שז׳אבר בדרך.','Without the letter, nobody knew Javert was on his way.'],228,177],
 coins:[['המטבעות','the coins'],['מטבעות','some coins'],['בלי המטבעות לא היה במה לשחד את ז׳אבר. הוא ממילא לא לוקח.','Without the coins there was nothing to bribe Javert with. He doesn’t take bribes anyway.'],215,132],
 hat:[['הצילינדר','the top hat'],['צילינדר','a top hat'],['בלי הצילינדר ז׳אבר זיהה את כולם מיד.','Without the top hat, Javert recognised everybody at once.'],236,201],
 flag:[['הדגל','the flag'],['דגל','a flag'],['בלי הדגל ז׳אבר חשב שזו סתם ערמת רהיטים, ובא לפנות אותה.','Without the flag, Javert took it for a heap of furniture and came to clear it away.'],182,236],
 doll:[['הבובה','the doll'],['בובה','a doll'],['בלי הבובה לא היה מי שיישאר רגוע.','Without the doll, nobody stayed calm.'],159,218],
 book:[['הספר','the book'],['ספר','a book'],['בלי הספר אף אחד לא זכר איך הסיפור הזה נגמר.','Without the book, nobody remembered how this story ends.'],236,108],
 key:[['המפתח','the key'],['מפתח','a key'],['בלי המפתח לא היה איך לנעול, וז׳אבר פשוט נכנס.','Without the key there was no way to lock up, and Javert simply walked in.'],236,143],
 ticket:[['הכרטיס','the ticket'],['כרטיס','a ticket'],['בלי הכרטיס ז׳אבר נכנס בחינם.','Without the ticket, Javert got in for free.'],236,147],
 spotlight:[['הזרקור','the spotlight'],['זרקור','a spotlight'],['בלי הזרקור אף אחד לא ראה את ז׳אבר בפינה.','Without the spotlight, nobody saw Javert in the corner.'],140,236],
 stand:[['עמוד התווים','the music stand'],['עמוד תווים','a music stand'],['בלי עמוד התווים כל אחד שר משהו אחר, וז׳אבר עבר ברעש.','Without the music stand everyone sang something different, and Javert slipped past in the noise.'],191,236],
 bottle:[['הבקבוק','the bottle'],['בקבוק','a bottle'],['בלי הבקבוק גרנטר דווקא נשאר ער. זה לא עזר.','Without the bottle, Grantaire actually stayed awake. It didn’t help.'],163,227],
 lantern:[['הפנס','the lantern'],['פנס','a lantern'],['בלי הפנס, היחיד עם אור היה ז׳אבר.','Without the lantern, the only one with a light was Javert.'],120,228],
 broom:[['המטאטא','the broom'],['מטאטא','a broom'],['בלי המטאטא נשארו עקבות, וז׳אבר יודע לקרוא עקבות.','Without the broom there were footprints left, and Javert can read footprints.'],147,236],
 shackles:[['האזיקים','the shackles'],['אזיקים','some shackles'],['בלי האזיקים לא היה במה לעצור את ז׳אבר. הוא הביא משלו.','Without the shackles there was nothing to hold Javert. He brought his own.'],236,112],
 ring:[['הטבעת','the ring'],['טבעת','a ring'],['בלי הטבעת אף אחד לא ידע מי הציל את מי.','Without the ring, nobody knew who had saved whom.'],232,190],
 chair:[['הכיסא','the chair'],['כיסא','a chair'],['בלי הכיסא היה חסר מקום אחד, וז׳אבר הסכים לעמוד.','Without the chair there was one seat short, and Javert agreed to stand.'],157,236],
 suitcase:[['המזוודה','the suitcase'],['מזוודה','a suitcase'],['בלי המזוודה ז׳אבר הבין שאף אחד לא הולך לשום מקום.','Without the suitcase, Javert understood that nobody was going anywhere.'],223,173],
 elephant:[['הפיל','the elephant'],['פיל','an elephant'],['בלי הפיל היה חור. גדול.','Without the elephant there was a hole. A big one.'],217,236],
 scales:[['המאזניים','the scales'],['מאזניים','some scales'],['בלי המאזניים ז׳אבר שקל את העניין לבדו.','Without the scales, Javert weighed the matter by himself.'],270,198],
 drum:[['התוף','the drum'],['תוף','a drum'],['בלי התוף אף אחד לא העיר את השומרים.','Without the drum, nobody woke the guards.'],195,174]
};
// Which thing belongs to each question met so far, in the order of the round. Nothing comes twice: when everything that suits
// a question is already there, it brings any other piece of furniture, as people did. There are more things than questions in the longest round.
const ANY=['chair','suitcase','bottle','bench','drum','key','bed','broom','cart','hat','book','lantern','coins','chest','bread','candlestick','bell','letter','flag','scales','doll','ticket','stand','shackles','spotlight','ring','elephant'];
function assign(content,run,upto=run.ids.length){const used=new Set(),out={};for(const id of run.ids.slice(0,upto)){const list=window.QuizEngine.question(content,id)?.things||[],thing=list.find(k=>!used.has(k))||ANY.find(k=>!used.has(k));used.add(thing);out[id]=thing}return out}
// A question that would bring something already on the pile costs a little, so the engine prefers another of the same level.
function cost(content,run,q){const have=new Set(Object.values(assign(content,run,run.index+1)));return (q.things||[]).some(k=>!have.has(k))?0:1}
window.QUIZ_THINGS=THINGS;window.QuizThings={assign,cost};
})();
