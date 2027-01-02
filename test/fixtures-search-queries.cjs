// What people type, and where it should lead. Each line: language|query|acceptable address parts.
const MAIN=`
he|ולז'אן|character-valjean
he|ולגאן|character-valjean
he|ז'אן ולז'אן|character-valjean
he|ואלז'אן|character-valjean
he|ולזאן 24601|character-valjean
he|ז'אבר|character-javert
he|ג'אבר|character-javert
he|לז'אבר|character-javert
he|זאוור|character-javert
he|פנטין|character-fantine
he|פאנטין|character-fantine
he|קוזט|character-cosette
he|קוזטה|character-cosette
he|קוסט|character-cosette
he|אפונין|character-eponine
he|אפונינה|character-eponine
he|אאפונין|character-eponine
he|מריוס|character-marius
he|מאריוס|character-marius
he|אנז'ולרא|character-enjolras
he|אנג'ולראס|character-enjolras
he|גברוש|character-gavroche
he|גאברוש|character-gavroche
he|תנרדייה|character-thenardiers
he|טנרדיה|character-thenardiers
he|הבישוף|character-bishop
he|הבישוף מדין|character-bishop
he|מי זה ז'אבר|character-javert
he|מי זאת פנטין|character-fantine
he|למה ולז'אן נכנס לכלא|character-valjean|synopsis|story
he|חלמתי חלום|dreamed-dream
he|חלמתי חלום מילים|dreamed-dream
he|לבדי|on-my-own
he|און מיי אואן|on-my-own
he|כוכבים|stars
he|השב אותו הביתה|bring-him-home
he|עוד יום אחד|one-day-more
he|שיר העם|people-sing
he|האם תשמע את העם שר|people-sing
he|כסאות ריקים|empty-chairs
he|אדון הבית|master-house
he|מעט גשם|little-fall-rain
he|מי אני|who-am-i|which-character
he|רשימת השירים|musical-journey|synopsis
he|תקציר|synopsis
he|תקציר המחזמר|synopsis
he|תקציר הספר|/novel|reading
he|עלילה|synopsis|/story
he|איך נגמר עלובי החיים|synopsis|/story
he|כמה זמן נמשך המחזמר|synopsis|before
he|מאיזה גיל|before
he|איפה מציגים|watch|world
he|כרטיסים|watch|before|israel
he|חיפה|israel|watch|haifa
he|תיאטרון חיפה 2027|israel|watch
he|הבימה|israel
he|רוני דלומי|israel|on-my-own|habima
he|אמיר דדון|israel|dadon|habima
he|דודו פישר|israel|fisher|dudu
he|לונדון|london|watch
he|הסרט|screen
he|הסרט 2012|screen
he|יו ג'קמן|screen
he|אן האת'ווי|screen
he|ההבדל בין הספר למחזמר|compare
he|הבדלים בין הספר לסרט|compare|screen
he|ויקטור הוגו|/hugo
he|מי כתב את עלובי החיים|/hugo
he|המהפכה הצרפתית|history
he|מרד יוני 1832|history
he|הבריקדה|history|barricade|places
he|נפוליאון|history|timeline
he|ציר זמן|timeline
he|כמה עולה לחם|prices
he|פרנק|prices
he|כסף|prices
he|איך מבטאים ולז'אן|/names
he|פירוש השם קוזט|/names
he|דמויות אמיתיות|/names
he|1980|paris-1980
he|המחזמר הצרפתי המקורי|paris-1980
he|חידון|/quiz
he|משחקים|/door|which-character|/quiz|sewers
he|איזו דמות אני|which-character
he|מבחן אישיות|which-character
he|חידה יומית|/door
he|מי בדלת|/door
he|ביוב|sewers
he|התעלות של פריז|sewers
he|סבתא רינה|my-story
he|דוסון קריק|my-story
he|ספרים בירושלים|my-story
he|מי בנה את האתר|my-story|about
he|לוח קריאה|reading-2027
he|פרק ביום|reading-2027
he|איך להתחיל לקרוא את הספר|novel|reading
he|כמה עמודים|novel|reading
he|תרגום לעברית|israel
he|מתכונים|recipes
he|מרק|recipes
he|מתכון ללחם|recipes
he|גלובוס|/world
he|קונצרט 25|concert-2010
he|מפה|/map|/places
he|פריז|/map|/places|paris|/history
he|הפמוטים|bishop
he|פרודיה|listening
he|צור קשר|contact
en|valjean|character-valjean
en|jean val jean|character-valjean
en|val jean|character-valjean
en|valjohn|character-valjean
en|javier|character-javert
en|jabert|character-javert
en|who is javert|character-javert
en|eponine|character-eponine
en|epponine|character-eponine
en|fantene|character-fantine
en|enjolras|character-enjolras
en|enjorlas|character-enjolras
en|gavroche|character-gavroche
en|gavrosh|character-gavroche
en|thenardiers|character-thenardiers
en|tenardier|character-thenardiers
en|innkeeper|thenardiers|master-house
en|bishop|character-bishop
en|candlesticks|bishop
en|who wrote les miserables|/hugo
en|i dreamed a dream|dreamed-dream
en|i dreamed a dream lyrics|dreamed-dream
en|i dreamt a dream|dreamed-dream
en|do you hear the people sing|people-sing
en|can you hear the people sing|people-sing
en|one day more|one-day-more
en|bring him home|bring-him-home
en|empty chairs|empty-chairs
en|castle on a cloud|castle-cloud
en|look down|beggars|work-song
en|song list|musical-journey|synopsis
en|what is les mis about|synopsis|/story|/before
en|synopsis|synopsis
en|act 1 summary|synopsis
en|how does it end|synopsis|/story
en|how long is les mis|before|synopsis
en|is it suitable for kids|before
en|age recommendation|before
en|best seats|before
en|where is it playing|watch|world
en|tickets|watch|before
en|sydney 2027|sydney|watch
en|tour|watch|world
en|movie|screen
en|hugh jackman|screen
en|anne hathaway|screen
en|movie vs musical|screen|compare
en|difference between book and musical|compare
en|is les mis about the french revolution|history
en|french revolution|history
en|june rebellion|history
en|napoleon|history|timeline|waterloo
en|waterloo|history|timeline|p2-b1|part|novel|map
en|timeline|timeline
en|how much is a franc|prices
en|cost of bread|prices
en|how to pronounce enjolras|/names
en|pronunciation|/names
en|is javert a real person|/names
en|vidocq|/names|history|hugo
en|original french version|paris-1980
en|quiz|/quiz
en|which character am i|which-character
en|daily riddle|/door
en|games|/door|which-character|/quiz|sewers
en|sewers|sewers
en|dawson's creek|my-story
en|who made this site|my-story|about
en|reading schedule|reading-2027
en|how many chapters|novel|reading
en|abridged or unabridged|novel|reading
en|25th anniversary concert|concert-2010
en|alfie boe|concert-2010|boe
en|recipes|recipes
en|barricade location|places|/map|history
en|hebrew version|israel
en|parody|listening
en|contact|contact
`;
const HELD=`
he|בולז'אן|character-valjean
he|ושל ז'אבר|character-javert
he|מיהו אנז'ולרס|character-enjolras
he|פנטינה|character-fantine
he|זוג הפונדקאים|character-thenardiers|master-house
he|הסוף של המחזמר|synopsis|/story
he|תקציר עלובי החיים מערכה ראשונה|synopsis
he|משך ההצגה|before|synopsis
he|האם מתאים לילדים|before
he|הצגות בעולם|watch|world
he|ראסל קרואו|screen
he|סוזן בויל|listening|dreamed-dream
he|כמה עלתה כיכר לחם|prices
he|איך אומרים ז'אבר|/names
he|האם ולז'אן היה אמיתי|/names
he|חידות|/door|/quiz
he|מהדורה מקוצרת|novel|reading|israel
he|קונצרט העשור|concert-1995
he|האם זה על המהפכה הצרפתית|history
he|הקאמרי|israel
he|ברלין|world|watch
he|גן לוקסמבורג|luxembourg|places|map
he|סבא|my-story
he|הצעקה של העם|people-sing
he|כל השירים במחזמר|musical-journey|synopsis|/musical
en|valjean's number|character-valjean
en|cosete|character-cosette
en|mariuss|character-marius
en|the thenardiers|character-thenardiers
en|bishop of digne|character-bishop
en|dreamed a dream susan boyle|dreamed-dream|listening
en|how does les mis end|synopsis|/story
en|plot summary|synopsis|/story
en|running time|before|synopsis
en|can i take my children|before
en|productions in 2027|watch|world
en|russell crowe|screen
en|what year is les miserables set|timeline|history
en|how much did bread cost|prices
en|how do you say javert|/names
en|was valjean real|/names
en|personality test|which-character
en|riddle|/door
en|concept album|paris-1980
en|book club questions|reading-2027|novel
en|luxembourg gardens|luxembourg|places|map
en|exile|hugo
en|tenth anniversary|concert-1995
en|bread soup|recipes
en|globe|world
`;
const parse=s=>s.trim().split('\n').map(l=>{const [lang,q,...p]=l.split('|');return{lang,q,re:new RegExp(p.map(x=>x.replace(/[.+?]/g,'\\$&')).join('|'))}});
module.exports={MAIN:parse(MAIN),HELD:parse(HELD)};
