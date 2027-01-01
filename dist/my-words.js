'use strict';
(()=>{
// Five short passages in Dan-Eyal's words, each approved by him (1 January 2027). The English is a translation.
const WORDS={
 reading:['את הספר הזה הצלחתי לא לקרוא במשך שנים. קראתי כמה עמודים, ניסיתי שוב, לא הייתה כימיה, והוא עלה למדף למקום של כבוד (בתור פריט נוי הוא היה מצוין). בינתיים קראתי כמעט כל דבר אחר: אגתה כריסטי, אסימוב, סטיבן קינג. שנים אחר כך התחלתי מההתחלה, והפעם לא נשברתי. אז אם אתם תקועים בעמוד עשר, אפשר להחזיר אותו למדף. הוא יודע לחכות.',
  'I managed not to read this book for years. I read a few pages, tried again, there was no chemistry, and it went up on the shelf, in a place of honour (as an ornament it was excellent). Meanwhile I read almost everything else: Agatha Christie, Asimov, Stephen King. Years later I started from the beginning, and this time I didn’t give up. So if you’re stuck on page ten, you can put it back on the shelf. It knows how to wait.'],
 before:['לפעם הראשונה שלי הגעתי אחרי שקראתי את הספר, שני כרכים, עד הדמעה שבסוף. את העלילה כבר הכרתי, ובכל זאת יצאתי מכור. אם תראו רק מחזמר אחד בחייכם, זה המחזמר שהייתי שולח אתכם אליו. כל מה שכאן למטה נועד שתדעו מי נגד מי, ותתפנו לקולות.',
  'I came to my first time having read the book, two volumes, right up to the tear at the end. I already knew the plot, and I still came out hooked. If you see only one musical in your life, this is the one I would send you to. Everything below is here so that you know who’s against whom, and are free to listen to the voices.'],
 eponine:['אפונין הולכת ליד מישהו שלא רואה אותה. היום היו פוטרים את זה במילה ״פרנדזון״ וממשיכים הלאה. אני הכרתי את השיר מנערה בסדרת טלוויזיה, על במה של תחרות יופי, והרגשתי שהיא שרה גם עליי (אין לזה ביסוס עובדתי). יש בו העצב הזה, של להיות כל כך קרוב למישהו, ולבד.',
  'Éponine walks beside someone who doesn’t see her. Today people would say “friendzone” and move on. I got to know the song from a girl in a television series, on the stage of a beauty contest, and I felt she was singing about me too (there is no factual basis for this). It has that sadness in it, of being so close to someone, and alone.'],
 bishop:['יש בסיפור הזה הרבה כאב ואכזריות, ולצידם חסד שמצליח לשנות חיים שלמים. אצל הוגו הוא מתחיל בבוקר אחד, עם סל של כלי כסף ושני פמוטים. לפעמים יש חסד בעולם, וצריך לנסות להרבות בו (פמוטים מכסף הם לא תנאי).',
  'There is a lot of pain and cruelty in this story, and next to them a grace that manages to change whole lives. In Hugo it starts one morning, with a basket of silver and two candlesticks. Sometimes there is grace in the world, and we should try to add to it (silver candlesticks are not a requirement).'],
 world:['ראיתי את המחזמר בהבימה, בלונדון ובניו יורק, שם פעמיים, בשני ביקורים שונים. אני משתדל להגיע בכל פעם שיש הזדמנות, וזה לא קורה מספיק. בינתיים יש כאן גלובוס: # הפקות, ואפשר לסמן איפה כבר הייתם. האהבה, מתברר, מחזיקה יפה גם בלי תחזוקה שוטפת.',
  'I’ve seen the musical at Habima, in London and in New York, there twice, on two separate visits. I try to get to it whenever there’s a chance, and that doesn’t happen often enough. Meanwhile there is a globe here: # productions, and you can mark where you’ve already been. Love, it turns out, holds up nicely even without regular maintenance.']
};
const words=(id,l,count='')=>WORDS[id][l==='he'?0:1].replace('#',count);
const block=(id,l,count)=>`<figure class="my-words"><blockquote>${words(id,l,count)}</blockquote><figcaption>${l==='he'?'דן־אייל גזית, שבנה את האתר':'Dan-Eyal Gazit, who built this site'} · <a href="/${l}/my-story/">${l==='he'?'הסיפור המלא':'The whole story'}</a></figcaption></figure>`;
window.MyWords={words,block};
})();
