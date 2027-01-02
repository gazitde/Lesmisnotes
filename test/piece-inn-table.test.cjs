'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const data=JSON.parse(fs.readFileSync('docs/recipe-source-audit.json','utf8')),code=fs.readFileSync('dist/pieces/inn-table.js','utf8');
for(const lang of ['he','en'])test(`inn table: five dishes, one recipe open, all five in the page (${lang})`,()=>{
 const html=fs.readFileSync(`dist/${lang}/recipes/index.html`,'utf8'),table=html.slice(html.indexOf('data-piece="inn-table"'),html.indexOf('inn-recipes'));
 for(const r of data.recipes)assert.ok(table.includes(`href="#recipe-${r.id}" data-recipe-jump="${r.id}"`),'A dish leads to its recipe also without JavaScript');
 assert.equal((table.match(/aria-current="true"/g)||[]).length,1);assert.equal((html.match(/data-recipe-card="[^"]+" hidden="until-found"/g)||[]).length,4);
 assert.equal((html.match(/data-recipe-cook="/g)||[]).length,5);
});
test('cooking view: a timer for every time that a step states, and for nothing else',()=>{
 const times=new Function('return '+code.match(/function times\([\s\S]*?\n\}/)[0])(),expected={'bishops-bread-soup':[[1,0],[5,0],[6,8]],'warm-brie':[[18,20],[5,0]],'lemon-cream-fish':[[10,15]],'small-apple-turnover':[[5,0],[3,0],[20,25],[10,0]],'tahini-walnut-loaf':[[40,45],[45,60]]};
 const numbers={he:text=>text.replaceAll('עוד 3 דקות','3 דקות'),en:text=>text};
 for(const r of data.recipes)for(const lang of ['he','en'])assert.deepEqual(r.steps[lang].flatMap(s=>times(numbers[lang](s),lang==='he')).map(x=>[x.min,x.max]),expected[r.id],r.id+' '+lang);
});
test('cooking view: words are kept, screen and sound wait for the visitor',()=>{
 const lines=new Function('return '+code.match(/const lines=(.*?);\n/)[1])();
 for(const r of data.recipes)for(const lang of ['he','en'])for(const s of r.steps[lang])assert.equal(lines(s).join(' '),s);
 assert.ok(/let box=null[^\n]*lock=null,sound=false/.test(code));assert.ok(!/localStorage|sessionStorage|ctx\.save/.test(code));
 assert.ok(code.length+fs.statSync('dist/pieces/inn-table.css').size<42000);
});
