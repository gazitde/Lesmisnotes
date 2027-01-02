// Builds dist/search-data.js: the short answers plus one entry for every item on the background pages.
// The file is fetched only when somebody opens the search, so ordinary pages carry none of it.
import fs from 'node:fs';import vm from 'node:vm';
import {ANSWERS,SPELLINGS,SONG_WORDS} from '../config/search-answers.mjs';
const PARTS=['א׳','ב׳','ג׳','ד׳','ה׳'];
export function searchData({storyText}={}){
 const c={window:{}};vm.runInNewContext(fs.readFileSync('dist/stories.js','utf8'),c);const D=c.window.FieldNotes.data,out=[];
 const where=ref=>{const [p,b,ch]=ref.split('.');return [`חלק ${PARTS[p-1]}, ספר ${b}, פרק ${ch}`,`Part ${p}, Book ${b}, Chapter ${ch}`]};
 const add=(id,to,cat,t,b,s=0,k='')=>out.push({id,to,c:cat,t,b,...(s?{s:1}:{}),...(k?{k}:{})});
 const both=f=>[f(0),f(1)];
 for(const n of D.NAMES)add('name-'+n.id,'/names/#name-'+n.id,'characters',both(i=>`${n.f}: ${['איך אומרים ומה השם אומר','how to say it, and what it means'][i]}`),both(i=>[n.p[i],n.m[i]].filter(Boolean).join('. ')));
 D.LEGENDS.forEach((l,i)=>add('legend-'+(i+1),'/names/#legend-'+(i+1),'history',l.c,both(j=>['לא נכון. ,לא הוכח. ,נכון. '.split(',')[l.v],['False. ','Not proven. ','True. '][l.v]][j]+l.d[j])));
 for(const p of D.PEOPLE)add('person-'+p.id,'/names/#person-'+p.id,'history',p.n,both(i=>p.v[i]+'. '+p.d[i]),p.s);
 D.WORDS.forEach((w,i)=>add('word-'+(i+1),'/names/#word-'+(i+1),'story',[w[0],w[0]],w[2]));
 for(const p of D.PRICES)add(`price-${p.c.replace(/\./g,'-')}-${p.q}`,`/prices/#price-${p.c.replace(/\./g,'-')}-${p.q}`,'history',both(i=>`${p.w[i]}: ${p.a[i]}`),both(i=>`${p.d[i]} ${where(p.c)[i]}.`),p.s);
 for(const [y,items] of D.YEARS)for(const s of [0,1]){const list=items.filter(i=>!!i.s===!!s);if(list.length)add(`year-${y}${s?'-plot':''}`,'/timeline/#year-'+y,'history',both(i=>`${y} ${['בציר הזמן','on the timeline'][i]}`),both(i=>list.map(x=>(x.n||x.f||x.h)[i]).join(' ')),s)}
 D.MOVES.forEach((m,i)=>add('move-'+(i+1),'/paris-1980/','songs',both(()=>`${m.f} → ${m.e}`),both(j=>`${m.sa[j]} → ${m.sb[j]}. ${m.d[j]}`)));
 if(storyText)add('my-story','/my-story/','pages',['הסיפור של מי שבנה את האתר','The story of the person who made this site'],storyText);
 return {answers:ANSWERS,sections:out,spellings:SPELLINGS,songs:SONG_WORDS};
}
export function writeSearchData(options){fs.writeFileSync('dist/search-data.js','/* Built by scripts/search-data.mjs. */\nwindow.SITE_SEARCH_DATA='+JSON.stringify(searchData(options)).replace(/</g,'\\u003c')+';\n')}
