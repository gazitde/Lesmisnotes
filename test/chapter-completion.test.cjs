'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.env.LESMIS_SOURCE||path.resolve(__dirname,'..');
const code=name=>fs.readFileSync(path.join(root,'dist',name+'.js'),'utf8');
const content={window:{}};vm.createContext(content);for(const name of ['research','extras'])vm.runInContext(code(name),content);
const chapters=content.window.EXTRA_CONTENT.chapterCompanion.chapters;
const KEY='barricade-completed-chapters-v1',first='p1-b1-c1',second='p1-b1-c2',third='p1-b1-c3';
function harness({disk=new Map(),functional,language='en',time=Date.now(),blocked=false}={}) {
 const reads=[],writes=[],sessions=[],listeners={};let now=time,lang=language;
 const doc={querySelectorAll:()=>[],getElementById:()=>null,querySelector:()=>null,addEventListener(){}};
 const localStorage={getItem(k){reads.push(k);if(blocked===true||blocked==='completion'&&k===KEY)throw Error('blocked');return disk.get(k)||null},setItem(k,v){writes.push(k);if(blocked===true||(blocked==='completion'||blocked==='write')&&k===KEY)throw Error('quota');disk.set(k,v)},removeItem:k=>disk.delete(k)};
 const context={window:{addEventListener:(name,cb)=>(listeners[name]||=[]).push(cb)},document:doc,localStorage,sessionStorage:{getItem:()=>null,setItem:(k,v)=>sessions.push([k,v]),removeItem(){}},Date:{now:()=>now},Map,Set};
 vm.createContext(context);vm.runInContext(code('privacy'),context);vm.runInContext(code('chapter-completion'),context);
 const p=context.window.SitePrivacy;if(typeof functional==='boolean')p.choose({functional,analytics:false,media:false});
 const tracker=context.window.ChapterCompletion.create({privacy:p,chapters,document:doc,getLanguage:()=>lang});
 const choose=value=>{const change=p.choose({functional:value,analytics:false,media:false});if(change.previous?.functional&&!value)p.forgetMemory();tracker.syncPrivacy()};
 p.subscribe(({previous,current})=>{if(previous?.functional&&!current?.functional)p.forgetMemory();tracker.syncPrivacy()});
 return {tracker,p,disk,reads,writes,sessions,doc,context,choose,block:value=>{blocked=value},emitStorage:event=>(listeners.storage||[]).forEach(fn=>fn(event)),lang:value=>lang=value,expire:()=>{now+=181*86400000;p.refresh()},plain:()=>JSON.parse(JSON.stringify(tracker.snapshot()))};
}
const stored=ids=>JSON.stringify({version:1,completed:ids});
test('canonical catalogue is 365 unique real chapter IDs',()=>{assert.equal(chapters.length,365);assert.equal(new Set(chapters.map(c=>c.id)).size,365);assert.equal(harness().plain().total,365)});
test('opening chapters, navigation rendering and language changes never imply completion',()=>{const h=harness();for(const c of chapters)h.tracker.chapterHTML(c.id);h.tracker.progressHTML();h.lang('he');h.tracker.progressHTML();assert.deepEqual(h.plain().completed,[]);assert.equal(h.disk.has(KEY),false);assert.equal(h.sessions.length,0)});
test('marking is explicit and idempotent; undo removes only the exact chapter',()=>{const h=harness({functional:true});assert.equal(h.tracker.mark(first),true);assert.equal(h.tracker.mark(first),false);h.tracker.mark(second);assert.deepEqual(h.plain().completed,[first,second]);assert.equal(h.writes.filter(k=>k===KEY).length,2);assert.equal(h.tracker.undo(first),true);assert.equal(h.tracker.undo(first),false);assert.deepEqual(h.plain().completed,[second]);assert.equal(h.writes.filter(k=>k===KEY).length,3);assert.equal(h.tracker.mark('p1-b1-c999'),false);assert.equal(h.tracker.mark('<script>'),false)});
test('with remembering turned off there are no completion storage reads or writes; reload clears session marks',()=>{for(const functional of [false]){const disk=new Map([[KEY,stored([second])]]),h=harness({disk,functional});h.tracker.mark(first);assert.deepEqual(h.plain().completed,[first]);assert.ok(!h.reads.includes(KEY));assert.ok(!h.writes.includes(KEY));assert.equal(disk.get(KEY),stored([second]));assert.deepEqual(harness({disk}).plain().completed,[]);assert.match(h.tracker.progressHTML(),/disappear on reload or close/);assert.match(h.tracker.progressHTML(),/type="button" class="text-button" data-action="privacy-open"/);assert.equal((h.tracker.progressHTML().match(/id="chapter-completion-storage"/g)||[]).length,1)}});
test('granting consent merges remembered IDs with explicit session choices',()=>{const disk=new Map([[KEY,stored([first,second])]]),h=harness({disk,functional:false});h.tracker.mark(third);h.tracker.mark(second);h.tracker.undo(second);h.choose(true);assert.deepEqual(h.plain().completed,[first,third]);assert.deepEqual(JSON.parse(disk.get(KEY)),{version:1,completed:[first,third]});assert.deepEqual(harness({disk}).plain().completed,[first,third])});
test('opted-in reload restores completion separately from the reading position and spoiler keys',()=>{const h=harness({functional:true});h.p.save('barricade-last-reading','{"kind":"chapter","key":"p2-b3-c5"}');h.tracker.mark(first);assert.deepEqual(harness({disk:h.disk}).plain().completed,[first]);assert.equal(h.disk.get('barricade-last-reading'),'{"kind":"chapter","key":"p2-b3-c5"}');assert.equal(h.sessions.length,0);assert.equal(h.disk.has('barricade-spoilers'),false)});
test('withdrawal stops use but preserves old storage; regrant restores it only after consent',()=>{const h=harness({functional:true});h.tracker.mark(first);h.choose(false);assert.deepEqual(h.plain().completed,[]);assert.equal(h.disk.get(KEY),stored([first]));h.tracker.mark(second);assert.equal(h.disk.get(KEY),stored([first]));h.choose(true);assert.deepEqual(h.plain().completed,[first,second])});
test('expiry and cross-tab revocation use existing privacy hooks',()=>{const h=harness({functional:true});h.tracker.mark(first);h.expire();assert.equal(h.p.allowed('functional'),true);assert.deepEqual(h.plain().completed,[first]);assert.equal(h.disk.get(KEY),stored([first]));const off=harness({functional:false});off.expire();assert.equal(off.p.allowed('functional'),false,'Turned off stays off, also after the record expires');const open=harness();open.tracker.mark(first);open.disk.set(open.p.key,JSON.stringify({version:4,savedAt:Date.now(),expiresAt:Date.now()+180*86400000,functional:false,analytics:false,media:false}));open.p.refresh();assert.deepEqual(open.plain().completed,[],'Turning it off in another tab clears this one');const x=harness({functional:true});x.tracker.mark(second);const choice=JSON.parse(x.disk.get(x.p.key));choice.functional=false;x.disk.set(x.p.key,JSON.stringify(choice));x.context.window.SitePrivacy.refresh();assert.deepEqual(x.plain().completed,[]);assert.equal(x.disk.get(KEY),stored([second]))});
test('erase removes the new optional key and clears in-memory state without affecting privacy choice',()=>{const h=harness({functional:true});h.tracker.mark(first);h.p.eraseOptional();h.p.choose({functional:false,analytics:false,media:false});h.tracker.clear();assert.equal(h.disk.has(KEY),false);assert.deepEqual(h.plain().completed,[]);assert.equal(h.p.choice().functional,false);assert.ok(h.p.optionalKeys.includes(KEY))});
test('corrupted and future-version data is bounded and cannot add unknown chapters or free text',()=>{for(const value of ['broken','null','[]','{}',JSON.stringify({version:2,completed:[first]}),JSON.stringify({version:1,completed:'all'}),JSON.stringify({version:1,completed:Array(366).fill(first)}),' '.repeat(20001)]){const h=harness({disk:new Map([[KEY,value]]),functional:true});assert.deepEqual(h.plain().completed,[]);h.tracker.mark(first);assert.equal(h.disk.get(KEY),stored([first]))}const h=harness({disk:new Map([[KEY,JSON.stringify({version:1,completed:[first,first,'private text',5,null,{},'p9-b1-c1',second],name:'private'})]]),functional:true});assert.deepEqual(h.plain().completed,[first,second]);h.tracker.mark(third);assert.equal(h.disk.get(KEY),stored([first,second,third]))});
test('Hebrew/English controls and accessible progress preserve IDs across repeated rendering',()=>{const h=harness();h.tracker.mark(first);assert.match(h.tracker.chapterHTML(first),/data-completion-undo="p1-b1-c1">Undo/);assert.match(h.tracker.chapterHTML(second),/>Mark chapter read<\/button>/);assert.match(h.tracker.progressHTML(),/max="365" value="1"/);assert.match(h.tracker.progressHTML(),/aria-valuetext="1 of 365 chapters in the full novel marked read"/);h.lang('he');assert.match(h.tracker.chapterHTML(second),/>סיימתי את הפרק<\/button>/);assert.match(h.tracker.chapterHTML(first),/>ביטול הסימון<\/button>/);assert.match(h.tracker.progressHTML(),/1 מתוך 365 פרקי הרומן המלא סומנו כנקראו/);assert.deepEqual(h.plain().completed,[first]);for(const c of chapters)h.tracker.mark(c.id);assert.match(h.tracker.progressHTML(),/max="365" value="365"/);assert.equal(h.plain().count,365)});
test('unavailable browser storage does not break explicit marking or undo',()=>{for(const blocked of [true,'completion']){const h=harness({functional:true,blocked});h.tracker.mark(first);h.tracker.mark(second);assert.deepEqual(h.plain().completed,[first,second]);h.tracker.undo(first);assert.deepEqual(h.plain().completed,[second]);assert.match(h.tracker.progressHTML(),blocked===true?/disappear on reload or close/:/if browser storage is available/)}});
test('completion module has no analytics, network, account or direct-storage side effects; hooks remain separate',()=>{const module=code('chapter-completion'),app=code('app');assert.doesNotMatch(module,/\.track\(|\bfetch\(|\blocalStorage\b|\bsessionStorage\b|setSpoilers\(/);assert.match(app,/chapterCompletion\?\.syncPrivacy\(\)/);assert.match(app,/P\.eraseOptional\(\);P\.choose\(\{\.\.\.c,functional:false\}\);chapterCompletion\?\.clear\(\)/);assert.match(fs.readFileSync(path.join(root,'scripts/browser-test.mjs'),'utf8'),/browser-chapter-completion\.cjs/)});
test('click controller updates all visible controls and progress, announces once, and preserves keyboard focus',()=>{
 const h=harness({functional:false}),count={textContent:''},progress={value:0,setAttribute(key,value){this[key]=value}},notice={textContent:''},live={textContent:''};let focused='',prevented=0;
 const makeGroup=id=>{const label={hidden:true},mark={hidden:false,disabled:false,dataset:{completionMark:id},hasAttribute:name=>name==='data-completion-mark',focus:()=>{focused='mark:'+id}},undo={hidden:true,disabled:false,dataset:{completionUndo:id},hasAttribute:()=>false,focus:()=>{focused='undo:'+id}};const group={dataset:{chapterCompletion:id},querySelector:selector=>selector==='[data-completion-mark]'?mark:selector==='[data-completion-undo]'?undo:label};mark.closest=undo.closest=()=>group;return {group,mark,undo,label}};
 const a=makeGroup(first),b=makeGroup(second);
 h.doc.querySelectorAll=selector=>selector==='[data-chapter-completion]'?[a.group,b.group]:selector==='[data-completion-count]'?[count]:selector==='[data-completion-progress]'?[progress]:[];
 h.doc.querySelector=selector=>selector.startsWith('[data-chapter-completion=')?(selector.includes(first)?a.group:b.group):live;h.doc.getElementById=()=>notice;
 const click=button=>h.tracker.handleClick({target:{closest:()=>button},preventDefault(){prevented++}});
 assert.equal(click(a.mark),true);assert.equal(progress.value,1);assert.equal(progress['aria-valuetext'],'1 of 365 chapters in the full novel marked read');assert.equal(a.mark.hidden,true);assert.equal(a.undo.hidden,false);assert.equal(a.label.hidden,false);assert.equal(focused,'undo:'+first);assert.equal(b.mark.hidden,false);assert.match(live.textContent,/Chapter marked read\. 1 of 365/);const announced=live.textContent;
 click(a.mark);assert.equal(progress.value,1);assert.equal(live.textContent,announced);
 click(a.undo);assert.equal(progress.value,0);assert.equal(a.mark.hidden,false);assert.equal(a.undo.hidden,true);assert.equal(focused,'mark:'+first);assert.match(live.textContent,/Chapter mark removed\. 0 of 365/);assert.equal(prevented,3);assert.match(notice.textContent,/disappear on reload or close/);
 assert.equal(h.tracker.handleClick({target:{closest:()=>null}}),false);
});
test('sequential writes in stale consented tabs apply one intent to fresh storage without losing unrelated marks',()=>{
 const disk=new Map(),time=Date.now(),a=harness({disk,functional:true,time}),b=harness({disk,time});a.tracker.mark(first);b.tracker.mark(second);assert.deepEqual(JSON.parse(disk.get(KEY)).completed,[first,second]);a.tracker.undo(first);assert.deepEqual(JSON.parse(disk.get(KEY)).completed,[second]);b.emitStorage({key:KEY,newValue:disk.get(KEY)});assert.deepEqual(b.plain().completed,[second]);
 b.tracker.mark(third);a.emitStorage({key:KEY,newValue:disk.get(KEY)});assert.deepEqual(a.plain().completed,[second,third]);a.choose(false);b.p.refresh();b.tracker.mark(first);assert.deepEqual(JSON.parse(disk.get(KEY)).completed,[second,third]);b.choose(true);a.p.refresh();assert.deepEqual(a.plain().completed,[first,second,third]);a.tracker.undo(second);assert.deepEqual(JSON.parse(disk.get(KEY)).completed,[first,third]);
});
test('fresh optional reads are consent-gated and stale tabs recheck revocation before writing',()=>{
 const disk=new Map(),time=Date.now(),a=harness({disk,functional:true,time}),b=harness({disk,time});a.tracker.mark(first);a.choose(false);const writes=b.writes.filter(k=>k===KEY).length;b.tracker.mark(second);assert.equal(b.writes.filter(k=>k===KEY).length,writes);assert.deepEqual(JSON.parse(disk.get(KEY)).completed,[first]);assert.deepEqual(b.plain().completed,[second]);const reads=b.reads.filter(k=>k===KEY).length;assert.equal(b.p.readFreshOptional(KEY).available,false);b.emitStorage({key:KEY,newValue:stored([third])});assert.equal(b.reads.filter(k=>k===KEY).length,reads);assert.deepEqual(b.plain().completed,[second]);
});
test('erasure revision clears pending marks across false-to-false tabs even when no completion key exists',()=>{
 const disk=new Map(),time=Date.now(),a=harness({disk,functional:false,time}),b=harness({disk,time});b.tracker.mark(first);assert.equal(disk.has(KEY),false);a.p.eraseOptional();a.p.choose({functional:false,analytics:false,media:false});a.tracker.clear();const revision=a.p.choice().optionalErasedAt;assert.ok(Number.isSafeInteger(revision));b.p.refresh();assert.deepEqual(b.plain().completed,[]);b.choose(true);assert.deepEqual(b.plain().completed,[]);assert.equal(disk.has(KEY),false);assert.equal(b.p.choice().optionalErasedAt,revision);
 b.tracker.mark(second);const next=harness({disk});assert.deepEqual(next.plain().completed,[second],'an old erasure is a startup baseline, not a repeated deletion');next.choose(false);next.tracker.mark(third);next.choose(false);assert.deepEqual(next.plain().completed,[third],'ordinary unchanged settings are not an erasure');next.choose(true);assert.deepEqual(next.plain().completed,[second,third]);assert.equal(next.p.choice().optionalErasedAt,revision);
});
test('saved-key deletion clears another tab and a later explicit erase advances the revision',()=>{
 const disk=new Map(),time=Date.now(),a=harness({disk,functional:true,time}),b=harness({disk,time});a.tracker.mark(first);b.emitStorage({key:KEY,newValue:disk.get(KEY)});a.choose(false);b.p.refresh();b.tracker.mark(second);a.p.eraseOptional();a.p.choose({functional:false,analytics:false,media:false});a.tracker.clear();b.emitStorage({key:KEY,newValue:null});assert.deepEqual(b.plain().completed,[]);const before=a.p.choice().optionalErasedAt;a.p.eraseOptional();a.p.choose({functional:false,analytics:false,media:false});assert.ok(a.p.choice().optionalErasedAt>before);b.p.refresh();b.choose(true);assert.deepEqual(b.plain().completed,[]);assert.equal(disk.has(KEY),false);
});
test('write-only quota failure keeps a dirty intent overlay and recovers without losing marks',()=>{
 const h=harness({functional:true,blocked:'write'});h.tracker.mark(first);h.tracker.mark(second);assert.deepEqual(h.plain().completed,[first,second]);assert.equal(h.disk.has(KEY),false);h.tracker.undo(first);h.tracker.mark(third);assert.deepEqual(h.plain().completed,[second,third]);h.block(false);h.tracker.mark(first);assert.deepEqual(h.plain().completed,[first,second,third]);assert.deepEqual(JSON.parse(h.disk.get(KEY)).completed,[first,second,third]);
 const disk=new Map([[KEY,stored([first])]]),a=harness({disk,functional:true,blocked:'write'});a.tracker.undo(first);a.tracker.mark(second);disk.set(KEY,stored([first,third]));a.emitStorage({key:KEY,newValue:disk.get(KEY)});assert.deepEqual(a.plain().completed,[second,third],'remote updates preserve unpersisted local mark and undo intents');a.block(false);a.tracker.mark(first);assert.deepEqual(JSON.parse(disk.get(KEY)).completed,[first,second,third]);
});
test('a consent refresh that replaces the DOM focuses the new current control, never a detached button',()=>{
 const h=harness();let refreshed=false,focused=false;h.p.refresh=()=>{refreshed=true};
 const mark={hidden:false},undo={hidden:true,focus(){assert.equal(refreshed,true);focused=true}},label={hidden:true};const group={dataset:{chapterCompletion:first},querySelector:selector=>selector==='[data-completion-mark]'?mark:selector==='[data-completion-undo]'?undo:label};
 h.doc.querySelectorAll=selector=>selector==='[data-chapter-completion]'?[group]:[];h.doc.querySelector=selector=>selector.startsWith('[data-chapter-completion=')?group:null;
 const detached={hidden:false,dataset:{completionMark:first},hasAttribute:()=>true,closest(){throw Error('detached group must not be used')}};
 h.tracker.handleClick({target:{closest:()=>detached},preventDefault(){}});assert.equal(focused,true);assert.equal(h.plain().count,1);assert.equal(undo.hidden,false);
});

test('temporary storage warning is adjacent to every chapter and remembering remains an explicit post-completion choice',()=>{
 for(const language of ['he','en']){
  const h=harness({functional:false,language});
  let html=h.tracker.chapterHTML(first);
  assert.match(html,/data-completion-temporary>/);
  assert.match(html,/data-completion-remember hidden/);
  h.tracker.mark(first);html=h.tracker.chapterHTML(first);
  assert.match(html,/data-completion-remember>/);
  assert.match(html,/data-action="privacy-remember-progress"/);
  assert.match(html,language==='he'?/בלי להפעיל מדידה/:/without enabling analytics/);
  assert.equal(h.p.allowed('functional'),false);
  assert.equal(h.p.allowed('analytics'),false);
  assert.equal(h.disk.has(KEY),false);
  h.tracker.undo(first);assert.match(h.tracker.chapterHTML(first),/data-completion-remember hidden/);
  h.choose(true);html=h.tracker.chapterHTML(first);
  assert.match(html,/data-completion-temporary hidden/);
  assert.match(html,/data-completion-remember hidden/);
 }
});
test('contextual remembering copy never claims analytics is off when previously allowed',()=>{
 const h=harness();h.p.choose({functional:false,analytics:true,media:false});h.tracker.mark(first);
 assert.match(h.tracker.chapterHTML(first),/Your analytics choice stays unchanged/);
 assert.equal(h.p.allowed('functional'),false);
 assert.equal(h.p.allowed('analytics'),true);
});

test('persistence-required remembering fails safely without losing session completion when storage is blocked',()=>{
 const h=harness({blocked:true});h.tracker.mark(first);
 const result=h.p.choose({functional:true,analytics:false,media:false},{requirePersistence:true});
 assert.equal(result.persisted,false);assert.equal(h.p.allowed('functional'),false);
 h.tracker.syncPrivacy();h.tracker.mark(second);
 assert.deepEqual(h.plain().completed,[first,second]);
 assert.match(h.tracker.chapterHTML(first),/data-completion-temporary>/);
 assert.equal(h.disk.has(KEY),false);
});
