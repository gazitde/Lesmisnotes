'use strict';
// Historical snapshot checks still cover every untouched field. Normalize only
// this release's explicitly reviewed paths, after verifying the exact new value.
const fs=require('node:fs'),assert=require('node:assert/strict');
const changes=JSON.parse(fs.readFileSync('docs/editorial-changes-20261020.json','utf8'));
// Plain headings, 31 December 2026: undone first because it is the newest pass.
const plainHeadings=JSON.parse(fs.readFileSync('docs/editorial-changes-20261231.json','utf8'));
function beforePlainHeadings(input,kind){
 if(kind!=='extras')return input;
 const x=JSON.parse(JSON.stringify(input));
 for(const change of plainHeadings){
  const keys=change.path.split('.'),key=keys.pop();let owner=x;for(const k of keys)owner=owner[k];
  assert.equal(owner[key],change.after,`Reviewed plain heading: ${change.path}`);owner[key]=change.before;
 }
 return x;
}
// The barricade quiz, 2 January 2027: the questions moved out of extras.js and the track descriptions changed. Undone before everything else.
const quizChanges=JSON.parse(fs.readFileSync('docs/quiz-changes-20270102.json','utf8'));
function beforeBarricade(input,kind){
 if(kind!=='extras')return input;
 const x=JSON.parse(JSON.stringify(input));
 for(const change of quizChanges){
  const keys=change.path.split('.'),key=keys.pop();let owner=x;for(const k of keys)owner=owner[k];
  assert.deepEqual(owner[key],change.after,`Reviewed quiz change: ${change.path}`);owner[key]=change.before;
 }
 return x;
}
exports.beforeEditorial=(input,kind)=>{
 const x=require('./content-audit-baseline.cjs').beforeContentAudit(beforePlainHeadings(beforeBarricade(input,kind),kind),kind);
 if(kind==='extras'){
  assert.deepEqual(x.curtain.before.title,{en:'Before seeing Les Misérables',he:'לפני שרואים את עלובי החיים'},'Reviewed October 28 acquisition title');
  x.curtain.before.title.en='Before the curtain';
  x.curtain.before.title.he='לפני שהמסך עולה';
 }
 for(const change of changes){
  if(change.path==='app.copy'||change.path.startsWith('story.')!==(kind==='research'))continue;
  const keys=change.path.split('.');let owner=x;
  for(const key of keys.slice(0,-1))owner=owner[key];
  const key=keys.at(-1);assert.deepEqual(owner[key],change.after,`Reviewed editorial value: ${change.path}`);owner[key]=change.before;
 }
 return x;
};
