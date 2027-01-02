'use strict';
// Just enough of a page to run one piece in Node: HTML in, a tree with selectors, attributes and bubbling events out. No layout.
const VOID=new Set('area br col hr img input link meta source'.split(' ')),ENT={amp:'&',lt:'<',gt:'>',quot:'"','#39':"'"},plain=s=>s.replace(/&(#39|\w+);/g,(m,k)=>ENT[k]??m);
class Node{
 constructor(tag,doc){this.tag=tag;this.doc=doc;this.attrs=new Map();this.kids=[];this.parentElement=null;this.heard={};this.scrolled=0}
 getAttribute(n){return this.attrs.has(n)?this.attrs.get(n):null} setAttribute(n,v){this.attrs.set(n,String(v));if(n==='style')this._style=null} hasAttribute(n){return this.attrs.has(n)} removeAttribute(n){this.attrs.delete(n)}
 toggleAttribute(n,on=!this.hasAttribute(n)){on?this.attrs.set(n,this.attrs.get(n)??''):this.attrs.delete(n);return on}
 get id(){return this.getAttribute('id')||''} set id(v){this.setAttribute('id',v)} get className(){return this.getAttribute('class')||''} set className(v){this.setAttribute('class',v)}
 get hidden(){return this.hasAttribute('hidden')} set hidden(v){v?this.setAttribute('hidden',v===true?'':v):this.removeAttribute('hidden')} get open(){return this.hasAttribute('open')} set open(v){this.toggleAttribute('open',!!v)}
 get name(){return this.getAttribute('name')||''} set tabIndex(v){this.setAttribute('tabindex',v)} get src(){return this.getAttribute('src')||''} set src(v){this.setAttribute('src',v)} set srcset(v){this.setAttribute('srcset',v)} set width(v){this.setAttribute('width',v)} get disabled(){return this.hasAttribute('disabled')} set disabled(v){this.toggleAttribute('disabled',!!v)}
 get checked(){return this._checked??this.hasAttribute('checked')} set checked(v){if(v&&this.getAttribute('type')==='radio')for(const r of this.doc.body.querySelectorAll('input'))if(r!==this&&r.name===this.name)r._checked=false;this._checked=!!v}
 get value(){if(this._value!==undefined)return this._value;if(this.tag==='select'){const o=this.querySelectorAll('option');return (o.find(x=>x.hasAttribute('selected'))||o[0])?.getAttribute('value')??''}return this.getAttribute('value')??''} set value(v){this._value=String(v)}
 get isConnected(){for(let n=this;n;n=n.parentElement)if(n===this.doc.body)return true;return false} get children(){return this.kids.filter(k=>k.tag)} get firstElementChild(){return this.children[0]||null}
 get dataset(){const key=k=>'data-'+k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());return new Proxy(this,{get:(t,k)=>t.attrs.get(key(k)),set:(t,k,v)=>(t.setAttribute(key(k),v),true)})}
 get classList(){const all=()=>this.className.split(/\s+/).filter(Boolean),put=l=>{this.className=l.join(' ')},api={contains:c=>all().includes(c),add:(...c)=>put([...new Set([...all(),...c])]),remove:(...c)=>put(all().filter(x=>!c.includes(x))),toggle:(c,on=!api.contains(c))=>(on?api.add(c):api.remove(c),on)};return api}
 get style(){return this._style??=(()=>{const m=new Map((this.getAttribute('style')||'').split(';').filter(Boolean).map(x=>x.split(':').map(y=>y.trim())));return {setProperty:(k,v)=>m.set(k,String(v)),getPropertyValue:k=>m.get(k)||''}})()}
 get textContent(){return this.kids.map(k=>k.tag?k.textContent:k.text).join('')} set textContent(v){this.kids=[{text:String(v)}]}
 set innerHTML(html){this.kids=[];parse(String(html),this)}
 append(...n){for(const x of n){x.remove?.();x.parentElement=this;this.kids.push(x)}} remove(){const p=this.parentElement;if(p)p.kids.splice(p.kids.indexOf(this),1);this.parentElement=null}
 before(n){n.remove();n.parentElement=this.parentElement;this.parentElement.kids.splice(this.parentElement.kids.indexOf(this),0,n)} after(n){n.remove();n.parentElement=this.parentElement;this.parentElement.kids.splice(this.parentElement.kids.indexOf(this)+1,0,n)}
 matches(sel){return sel.split(',').some(s=>fits(this,s.trim().replace(/\s*>\s*/g,' ').split(/\s+(?![^[]*\])/)))} closest(sel){for(let n=this;n;n=n.parentElement)if(n.matches(sel))return n;return null}
 querySelectorAll(sel){const out=[],walk=n=>{for(const k of n.children){if(k.matches(sel))out.push(k);walk(k)}};walk(this);return out} querySelector(sel){return this.querySelectorAll(sel)[0]||null}
 addEventListener(t,f){(this.heard[t]??=[]).push(f)} removeEventListener(t,f){this.heard[t]=(this.heard[t]||[]).filter(x=>x!==f)}
 // What a visitor does: fire('click'), or a value first and then input and change.
 fire(type,more={}){const e={type,target:this,button:0,preventDefault(){},stopPropagation(){},...more};for(let n=this;n;n=n.parentElement)for(const f of [...(n.heard[type]||[])])f.call(n,e)}
 choose(v){if(this.tag==='input'&&this.getAttribute('type')==='radio')this.checked=true;else this.value=v;this.fire('input');this.fire('change')}
 focus(){this.doc.activeElement=this} scrollIntoView(){this.scrolled++} getBoundingClientRect(){return {top:200,bottom:300,left:0,right:100,width:100,height:100}}
}
const one=(n,s)=>{const parts=s.match(/^[\w*-]+|[.#][\w-]+|:not\([^)]*\)|:[\w-]+|\[[^\]]+\]/g)||[];return parts.every(p=>{if(p[0]==='.')return n.classList.contains(p.slice(1));if(p[0]==='#')return n.id===p.slice(1);if(p.startsWith(':not('))return !one(n,p.slice(5,-1));if(p===':checked')return n.checked;if(p[0]==='['){const m=p.slice(1,-1).match(/^([\w-]+)(?:([\^*]?)="?([^"]*)"?)?$/),v=n.getAttribute(m[1]);return v!==null&&(m[3]===undefined||(m[2]==='^'?v.startsWith(m[3]):m[2]==='*'?v.includes(m[3]):v===m[3]))}return p==='*'||n.tag===p})};
const fits=(n,path)=>{if(!one(n,path.at(-1)))return false;let up=n.parentElement;for(let i=path.length-2;i>=0;i--){while(up&&!one(up,path[i]))up=up.parentElement;if(!up)return false;up=up.parentElement}return true};
function parse(html,root){let at=root;for(const m of html.replace(/<!--[\s\S]*?-->/g,'').matchAll(/<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[^\s=>\/]+(?:="[^"]*")?|\s+)*)\s*\/?>|([^<]+)/g)){if(m[1]){for(let n=at;n&&n!==root;n=n.parentElement)if(n.tag===m[1].toLowerCase()){at=n.parentElement;break}}else if(m[2]){const n=new Node(m[2].toLowerCase(),root.doc);for(const a of m[3].matchAll(/([^\s=]+)(?:="([^"]*)")?/g))n.attrs.set(a[1],plain(a[2]??''));n.parentElement=at;at.kids.push(n);if(!VOID.has(n.tag))at=n}else at.kids.push({text:plain(m[4])})}}
// A page around the scripts of the site: {window, body, view(classic)}. files: names in dist, without .js.
module.exports=function page(files,{lang='he',path='/he/',search='',hash=''}={}){
 const vm=require('node:vm'),fs=require('node:fs'),doc={activeElement:null,heard:{}},win=new Node('window',doc);doc.body=new Node('body',doc);doc.documentElement=new Node('html',doc);doc.documentElement.dir=lang==='he'?'rtl':'ltr';doc.documentElement.append(doc.body);
 Object.assign(doc,{createElement:t=>new Node(t,doc),addEventListener:(...a)=>win.addEventListener(...a),removeEventListener:(...a)=>win.removeEventListener(...a),getElementById:id=>doc.body.querySelectorAll('[id]').find(n=>n.id===id)||null,querySelector:s=>doc.body.querySelector(s),querySelectorAll:s=>doc.body.querySelectorAll(s)});
 const C={console,URLSearchParams,document:doc,location:{pathname:path,search,hash},history:{state:null,replaceState(_,__,u){C.location.hash=u.includes('#')?u.slice(u.indexOf('#')):''}},matchMedia:()=>({matches:true}),setTimeout:()=>0,clearTimeout(){},clearInterval(){},innerHeight:800,innerWidth:400,scrollBy(){},scrollTo(){},addEventListener:(t,f)=>win.addEventListener(t,f),removeEventListener:(t,f)=>win.removeEventListener(t,f),AbortController,CSS:{escape:s=>s}};C.window=C;
 vm.createContext(C);for(const f of files)vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),C,{filename:f});
 C.Comfort={view(on){on?doc.documentElement.setAttribute('data-view','classic'):doc.documentElement.removeAttribute('data-view');win.fire('viewchange')}};
 return {window:C,body:doc.body,doc,fire:(t,e)=>win.fire(t,e),view:on=>C.Comfort.view(on),
  place(name,ctx){const el=doc.createElement('div');el.className='piece piece-'+name;doc.body.append(el);el.innerHTML=C.Pieces[name].html(ctx);const end=C.Pieces[name].mount(el,ctx);return {el,end,room:()=>el.querySelector('.classic-room')}}};
};
