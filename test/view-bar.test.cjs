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
test('a game stays the same game in both views: its own element stays, and it is told of every move but the first drawing',()=>{
 for(const first of [false,true]){const html={dataset:first?{view:'classic'}:{}},on={},log=[],bar={listeners:{},addEventListener(k,f){this.listeners[k]=f},removeEventListener(){},querySelector:s=>s==='[data-vb-switch]'?{setAttribute(k,v){log.push(v)}}:null,before(){}},stage={before(r){log.push('marker '+(r.className||'plain'))},getBoundingClientRect:()=>({top:200})};
  const w={addEventListener(k,f){on[k]=f},removeEventListener(){},scrollBy(){}},c={window:w,document:{documentElement:html,createElement:()=>({className:'',remove(){},getBoundingClientRect:()=>({top:200})})}};vm.createContext(c);vm.runInContext(fs.readFileSync('dist/pieces.js','utf8'),c);let moves=0;
  const end=w.ViewBar.same({querySelector:()=>bar},()=>stage,()=>{moves++});assert.equal(moves,0);for(const v of first?['','classic']:['classic','']){if(v)html.dataset.view=v;else delete html.dataset.view;on.viewchange()}assert.equal(moves,2);assert.ok(log.includes('marker plain'),'No empty box is left on the page');end()}
});
test('the bar stands under each of the four games, in both languages, and the static page holds no second copy of the game',()=>{
 for(const p of ['sewers','door','which-character','quiz'])for(const l of ['he','en']){const s=fs.readFileSync(`dist/${l}/${p}/index.html`,'utf8');assert.equal(s.split('data-view-bar').length,2,`${l}/${p}`);assert.ok(s.indexOf('data-view-bar')>s.indexOf({sewers:'sw-stage',door:'dr-stage','which-character':'which-stage',quiz:'qz-stage'}[p]));assert.doesNotMatch(s,/classic-room/)}
 for(const [f,hidden] of [['sewers','.sw-canvas'],['door','.dr-room'],['which','.which-row'],['quiz','.qz-pile']]){const css=fs.readFileSync(`dist/${f}.css`,'utf8');assert.ok(css.slice(css.indexOf('html[data-view=classic]')).includes(hidden),f)}
});
