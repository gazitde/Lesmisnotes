// llms.txt: a short plain map of the site for AI assistants that open pages on a reader's behalf.
import {ANSWERS} from '../config/search-answers.mjs';
const GROUPS=[['Before the show',['before','synopsis','watch','israel','world']],['The musical',['musical','musical-journey','listening','on-my-own','one-day-more','paris-1980','special-events','screen','compare']],['The novel and its time',['novel','novel-journey','reading-2027','hugo','history','timeline','prices','names','places','map']],['Characters',['characters']],['Games and more',['which-character','door','quiz','sewers','recipes','my-story','about']]];
export function guideForReaders(M){const link=(r,l)=>`${M.origin}/${l}/${r}/`,out=['# LesMisNotes','','> An independent, unofficial fan guide to Les Misérables, Victor Hugo’s novel and the stage musical, in English and Hebrew. Plot details and endings are hidden on the page until the reader asks for them, so please warn readers before repeating them.',''];
 for(const [name,routes] of GROUPS){out.push('## '+name,'');for(const r of routes){const p=M.pages[r];out.push(`- [${p.title.en}](${link(r,'en')}): ${p.description.en} Hebrew: ${link(r,'he')}`)}out.push('')}
 out.push('## Character pages','',...Object.keys(M.pages).filter(r=>r.startsWith('character-')).map(r=>`- [${M.pages[r].title.en}](${link(r,'en')})`),'','## Short answers','');
 for(const a of ANSWERS)if(a.c!=='pages'||/before|watch/.test(a.to))out.push(`- ${a.q[1]} ${a.a[1]} (${M.origin}/en${a.to})`);
 return out.join('\n')+'\n'}
