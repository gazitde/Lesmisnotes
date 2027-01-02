'use strict';
// A small page for tests that have no browser: enough of the DOM to draw a piece, press its buttons and read what shows.
// No layout: every box is 0 by 0. CSS is not applied either, so "shown" here means the hidden attribute and the classes.
const fs=require('node:fs'),vm=require('node:vm');
const VOID=/^(?:img|input|br|hr|source|path|use|circle|line|rect|link|meta)$/,ENT={amp:'&',lt:'<',gt:'>',quot:'"','#39':"'",nbsp:' '},plain=s=>s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g,(_,e)=>ENT[e]);
const camel=s=>s.replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),kebab=s=>s.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
class Text{constructor(s){this.data=s;this.nodeType=3}get textContent(){return this.data}}
class Evt{constructor(type,o={}){this.type=type;Object.assign(this,o)}preventDefault(){this.defaultPrevented=true}stopPropagation(){this.stopped=true}}
function parse(html,doc){const top=new El('#top',doc),open=[top];
 for(const m of html.matchAll(/<!--[\s\S]*?-->|<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[^\s"'>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?|\s*\/)*)\s*>|([^<]+)/g)){const here=open.at(-1);
  if(m[1]){const i=open.findLastIndex(e=>e.tag===m[1].toLowerCase());if(i<1)throw new Error('A closing tag with nothing open: '+m[1]);if(i!==open.length-1)throw new Error(`<${open.at(-1).tag}> is not closed before </${m[1]}>`);open.length=i}
  else if(m[2]){const e=new El(m[2].toLowerCase(),doc);for(const a of (m[3]||'').matchAll(/([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g))e.attrs.set(a[1],plain(a[2]??a[3]??a[4]??''));here.add(e);if(!VOID.test(e.tag)&&!/\/\s*$/.test(m[3]||''))open.push(e)}
  else if(m[4])here.add(new Text(plain(m[4])))}
 if(open.length>1)throw new Error('Never closed: '+open.at(-1).tag);return top.kids}
// Selectors: tag, #id, .class, [attr], [attr=x], [attr^=x], :checked, :not(), :is(), descendants and >.
const split=(s,by)=>{const out=[''];let deep=0;for(const c of s){if('(['.includes(c))deep++;if(')]'.includes(c))deep--;if(c===by&&!deep)out.push('');else out[out.length-1]+=c}return out.map(x=>x.trim()).filter(Boolean)};
function one(e,s){for(const m of s.matchAll(/([\w-]+)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:(\^|\*)?="?([^"\]]*)"?)?\]|:(not|is)\(((?:[^()]|\([^)]*\))*)\)|:checked|\*/g)){
  if(m[1]){if(e.tag!==m[1])return false}else if(m[2]){if(e.id!==m[2])return false}else if(m[3]){if(!e.classList.contains(m[3]))return false}
  else if(m[4]){const v=e.attrs.get(m[4]);if(v===undefined)return false;if(m[6]!==undefined&&!(m[5]==='^'?v.startsWith(m[6]):m[5]==='*'?v.includes(m[6]):v===m[6]))return false}
  else if(m[7]){if(hit(e,m[8])!==(m[7]==='is'))return false}else if(m[0]===':checked'&&!e.checked)return false}return true}
function chain(e,list){if(!one(e,list.at(-1)))return false;let rest=list.slice(0,-1);if(!rest.length)return true;if(rest.at(-1)==='>')return !!e.parentElement&&chain(e.parentElement,rest.slice(0,-1));for(let p=e.parentElement;p;p=p.parentElement)if(chain(p,rest))return true;return false}
function hit(e,s){return split(s,',').some(x=>chain(e,split(x.replace(/>/g,' > '),' ')))}
class El{
 constructor(tag,doc){this.tag=tag;this.tagName=tag.toUpperCase();this.doc=doc;this.nodeType=1;this.attrs=new Map();this.kids=[];this.parentElement=null;this.on={};const set=new Map();this.style={setProperty:(k,v)=>set.set(k,v),getPropertyValue:k=>set.get(k)||''};
  const e=this;this.dataset=new Proxy({},{get:(_,k)=>e.attrs.get('data-'+kebab(String(k))),set:(_,k,v)=>{e.attrs.set('data-'+kebab(k),String(v));return true}});
  const words=()=>(e.attrs.get('class')||'').split(/\s+/).filter(Boolean),keep=l=>e.attrs.set('class',l.join(' '));this.classList={contains:c=>words().includes(c),add:(...c)=>keep([...new Set([...words(),...c])]),remove:(...c)=>keep(words().filter(x=>!c.includes(x))),toggle(c,f){const yes=f??!words().includes(c);yes?this.add(c):this.remove(c);return yes}}}
 add(n,i=this.kids.length){n.parentElement?.kids.splice(n.parentElement.kids.indexOf(n),1);n.parentElement=this;this.kids.splice(i,0,n)}
 append(...n){for(const x of n)this.add(x)}prepend(n){this.add(n,0)}before(n){n.remove?.();this.parentElement.add(n,this.parentElement.kids.indexOf(this))}remove(){if(this.parentElement){this.parentElement.kids.splice(this.parentElement.kids.indexOf(this),1);this.parentElement=null}}
 set innerHTML(v){for(const k of this.kids)k.parentElement=null;this.kids=[];for(const k of [...parse(String(v),this.doc)])this.add(k);this.watched?.()}
 set textContent(v){this.kids=[];this.add(new Text(String(v)))}get textContent(){return this.kids.map(k=>k.textContent).join('')}
 get content(){return this}get childNodes(){return this.kids}get attributes(){return [...this.attrs].map(([name,value])=>({name,value}))}appendChild(n){this.add(n);return n}insertBefore(n,at){this.add(n,this.kids.indexOf(at))}replaceChildren(){this.innerHTML=''}
 get children(){return this.kids.filter(k=>k.nodeType===1)}get firstElementChild(){return this.children[0]||null}get lastElementChild(){return this.children.at(-1)||null}get isConnected(){for(let p=this;p;p=p.parentElement)if(p===this.doc.body)return true;return false}
 get id(){return this.attrs.get('id')||''}set id(v){this.attrs.set('id',v)}get className(){return this.attrs.get('class')||''}set className(v){this.attrs.set('class',v)}get name(){return this.attrs.get('name')||''}get type(){return this.attrs.get('type')||''}
 get hidden(){return this.attrs.has('hidden')}set hidden(v){this.toggleAttribute('hidden',!!v)}get disabled(){return this.attrs.has('disabled')}set disabled(v){this.toggleAttribute('disabled',!!v)}get open(){return this.attrs.has('open')}set open(v){const was=this.open;this.toggleAttribute('open',!!v);if(was!==!!v)this.dispatchEvent(new Evt('toggle'))}
 get checked(){return this.ticked??this.attrs.has('checked')}set checked(v){if(v)for(const r of this.doc.querySelectorAll(`[name="${this.name}"]`))r.ticked=false;this.ticked=!!v}
 get value(){if(this.tag==='select'){const o=this.querySelectorAll('option');return (o.find(x=>x.attrs.get('value')===this.chosen)||o.find(x=>x.attrs.has('selected'))||o[0])?.attrs.get('value')??''}return this.typed??this.attrs.get('value')??''}set value(v){if(this.tag==='select')this.chosen=String(v);else this.typed=String(v)}
 getAttribute(k){return this.attrs.get(k)??null}setAttribute(k,v){this.attrs.set(k,String(v))}removeAttribute(k){this.attrs.delete(k)}hasAttribute(k){return this.attrs.has(k)}toggleAttribute(k,f=!this.attrs.has(k)){f?this.attrs.has(k)||this.attrs.set(k,''):this.attrs.delete(k);return f}
 all(){return this.children.flatMap(k=>[k,...k.all()])}querySelectorAll(s){return this.all().filter(e=>hit(e,s))}querySelector(s){return this.querySelectorAll(s)[0]||null}matches(s){return hit(this,s)}closest(s){for(let e=this;e;e=e.parentElement)if(hit(e,s))return e;return null}contains(n){for(let p=n;p;p=p.parentElement)if(p===this)return true;return false}
 addEventListener(t,f,o={}){const l=this.on[t]??=[];l.push({f,o});o.signal?.addEventListener('abort',()=>this.removeEventListener(t,f))}removeEventListener(t,f){this.on[t]=(this.on[t]||[]).filter(x=>x.f!==f)}
 dispatchEvent(e){e.target=this;for(let p=this;p&&!e.stopped;p=e.type==='toggle'?null:p.parentElement){for(const {f} of [...(p.on[e.type]||[])])f.call(p,e);p['on'+e.type]?.(e)}if(!e.stopped&&e.type!=='toggle')for(const {f} of this.doc.all?.on[e.type]||[])f.call(this.doc,e);return !e.defaultPrevented}
 click(){if(this.type==='radio'){this.checked=true;this.dispatchEvent(new Evt('input'));this.dispatchEvent(new Evt('change'))}return this.dispatchEvent(new Evt('click',{button:0}))}choose(v){this.value=v;this.dispatchEvent(new Evt('input'));this.dispatchEvent(new Evt('change'))}
 focus(){this.doc.activeElement=this}scrollIntoView(){this.doc.reached=this}scrollBy(){}getBoundingClientRect(){return {left:0,top:0,right:0,bottom:0,width:0,height:0}}get offsetWidth(){return 0}get offsetHeight(){return 0}get scrollWidth(){return 0}get clientWidth(){return 0}getContext(){return null}
}
// A page with the given scripts from dist/ and one or more pieces in it. at: the address. body: what stands around the pieces.
function page({scripts,at='/he/home/',view=false,body}){
 const doc={},timers=[],w={console,URLSearchParams,Event:Evt,CustomEvent:Evt,AbortController,CSS:{escape:s=>s},matchMedia:()=>({matches:true}),getComputedStyle:()=>({direction:'rtl'}),setTimeout:f=>timers.push(f),clearTimeout(){},requestAnimationFrame:f=>timers.push(f),cancelAnimationFrame(){},scrollBy(){}};
 Object.assign(doc,{documentElement:new El('html',doc),body:new El('body',doc),createElement:t=>new El(t,doc),getElementById:id=>doc.body.all().find(e=>e.id===id)||null,querySelector:s=>doc.body.querySelector(s),querySelectorAll:s=>doc.body.querySelectorAll(s),activeElement:null,reached:null});
 const all=new El('document',doc);doc.all=all;doc.addEventListener=(t,f,o)=>all.addEventListener(t,f,o);doc.removeEventListener=(t,f)=>all.removeEventListener(t,f);
 if(view)doc.documentElement.dataset.view='classic';const u=new URL(at,'https://x.test'),out=new El('window',doc);w.document=doc;w.location={pathname:u.pathname,search:u.search,hash:u.hash};w.window=w;
 w.addEventListener=(t,f,o)=>out.addEventListener(t,f,o);w.removeEventListener=(t,f)=>out.removeEventListener(t,f);w.dispatchEvent=e=>out.dispatchEvent(e);for(const n of ['ResizeObserver','IntersectionObserver'])w[n]=class{observe(){}disconnect(){}};w.MutationObserver=class{constructor(f){this.f=f}observe(e){e.watched=this.f}disconnect(){}};
 w.Comfort={stop(){},view(on){if(on)doc.documentElement.dataset.view='classic';else doc.documentElement.removeAttribute('data-view');w.dispatchEvent(new Evt('viewchange'))}};
 vm.createContext(w);for(const f of scripts)vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),w);if(scripts.length)w.R=Object.assign(w.RESEARCH,w.EXTRA_CONTENT);
 return {w,doc,R:w.R,tick(){while(timers.length)timers.shift()()},
  draw(name,ctx){doc.body.innerHTML=body?body(w.Pieces[name].html(ctx)):`<div data-piece="${name}">${w.Pieces[name].html(ctx)}</div>`;const el=doc.querySelector(`[data-piece="${name}"]`);el.end=w.Pieces[name].mount(el,ctx);return el},
  press(el,s){const b=el.querySelector(s);if(!b)throw new Error('Nothing to press: '+s);b.click();return b},toggle(el){el.querySelector('[data-vb-switch]').click()},
  room:el=>el.querySelector('.classic-room'),rows:el=>el.querySelectorAll('[data-row]').filter(r=>!r.closest('[hidden]'))}}
// The whole site on one built page (npm run build first): its own scripts in their own order, the address and the browser's memory.
function site(at,{view=false,spoiler=false}={}){const p=page({scripts:[],at,view}),{w,doc}=p,html=fs.readFileSync('dist'+w.location.pathname+'index.html','utf8'),memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
 doc.body.innerHTML='<a class="skip" href="#main"></a><div id="app"></div><div id="toast"></div>';w.localStorage=memory();w.sessionStorage=memory();if(spoiler)w.sessionStorage.setItem('barricade-spoilers','on');w.navigator={};w.scrollTo=()=>{};w.URL=URL;
 const go=function(state,_,to){this.state=state;const u=new URL(to,'https://x.test'+w.location.pathname);Object.assign(w.location,{pathname:u.pathname,search:u.search,hash:u.hash})};w.history={state:null,pushState:go,replaceState:go};w.location.href='https://x.test'+at;
 for(const [,f] of html.matchAll(/<script src="\/([\w\/-]+)\.js/g))if(!/^(?:comfort|vendor)/.test(f))vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),w,{filename:f});return p}
module.exports={page,site,Evt};
