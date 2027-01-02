'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C={window:{__PRERENDER_STATIC:true}};vm.createContext(C);vm.runInContext(fs.readFileSync('dist/pieces.js','utf8'),C);const V=C.window.ViewBar;
test('the bar says the same words everywhere, and the scene is what opens first',()=>{
 const he=V.html({lang:'he',how:['שורה','Line']}),en=V.html({lang:'en',how:['שורה','Line']});
 assert.match(he,/איך זה עובד/);assert.match(he,/תצוגה קלאסית/);assert.match(en,/How this works/);assert.match(en,/Classic view/);
 assert.match(he,/aria-pressed="false"/);assert.match(he,/hidden>שורה</);assert.doesNotMatch(V.html({lang:'en'}),/data-vb-how/);
 const ids=[...he.matchAll(/id="(vb-\d+)"/g),...en.matchAll(/id="(vb-\d+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,2);
});
test('nobody writes the words of the switch by hand',()=>{for(const f of [...fs.readdirSync('dist').filter(f=>/\.js$/.test(f)),...fs.readdirSync('dist/pieces').filter(f=>/\.js$/.test(f)).map(f=>'pieces/'+f)]){if(['pieces.js','comfort.js','policies.js'].includes(f))continue;assert.doesNotMatch(fs.readFileSync('dist/'+f,'utf8'),/תצוגה קלאסית/,f)}});
