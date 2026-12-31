// RFC 5545 calendar for the 2027 reading year. Entries name only Part, Book and Chapter, so they reveal no plot.
const escapeText=v=>v.replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
// Lines are folded at 75 octets without splitting a character.
function fold(line){
 const out=[];let part='',size=0;
 for(const ch of line){const n=Buffer.byteLength(ch);if(size+n>74){out.push(part);part='';size=0;}part+=ch;size+=n;}
 out.push(part);return out.join('\r\n ');
}
const day=n=>new Date(Date.UTC(2027,0,n)).toISOString().slice(0,10).replace(/-/g,'');
export function readingCalendar(chapters,lang,origin){
 const he=lang==='he',name=he?'עלובי החיים, פרק ביום 2027':'Les Misérables, a chapter a day 2027';
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LesMisNotes//Reading year 2027//'+lang.toUpperCase(),'CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+escapeText(name),'REFRESH-INTERVAL;VALUE=DURATION:P7D'];
 for(const c of chapters){
  const notes=`${origin}/${lang}/novel-journey/?focus=chapter%3A${c.id}&essays=all`;
  const title=he?`עלובי החיים: חלק ${c.part}, ספר ${c.book}, פרק ${c.chapter}`:`Les Misérables: Part ${c.part}, Book ${c.book}, Chapter ${c.chapter}`;
  const text=he?`פרק ${c.ordinal} מתוך 365\nהפרק באנגלית: ${c.url}\nהמדריך לפרק, אחרי הקריאה: ${notes}`:`Chapter ${c.ordinal} of 365\nRead the chapter: ${c.url}\nChapter notes, after reading: ${notes}`;
  lines.push('BEGIN:VEVENT',`UID:2027-${c.id}-${lang}@lesmisnotes.com`,'DTSTAMP:20261231T000000Z','DTSTART;VALUE=DATE:'+day(c.ordinal),'DTEND;VALUE=DATE:'+day(c.ordinal+1),'SUMMARY:'+escapeText(title),'DESCRIPTION:'+escapeText(text),'URL:'+notes,'TRANSP:TRANSPARENT','END:VEVENT');
 }
 return [...lines,'END:VCALENDAR',''].map(fold).join('\r\n');
}
