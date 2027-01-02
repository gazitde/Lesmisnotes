'use strict';
// A very small page for tests of the classic views: markup in, simple selectors, bubbling events. No layout and no styles.
const VOID=new Set(['img','input','br','hr','link','meta']),NAMED={amp:'&',lt:'<',gt:'>',quot:'"','#39':"'",nbsp:' '};
const plain=s=>s.replace(/&(#39|[a-z]+);/g,(m,n)=>NAMED[n]??m),camel=s=>s.replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),kebab=s=>s.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
class Event{constructor(type,o={}){Object.assign(this,o,{type,defaultPrevented:false})}preventDefault(){this.defaultPrevented=true}stopPropagation(){this.stopped=true}}
class Target{constructor(){this.on={}}addEventListener(t,f){(this.on[t]??=[]).push(f)}removeEventListener(t,f){this.on[t]=(this.on[t]||[]).filter(x=>x!==f)}
 dispatchEvent(e){e.target??=this;for(let n=this;n&&!e.stopped;n=n.parentElement)for(const f of [...(n.on[e.type]||[])])f(e);return !e.defaultPrevented}}
class Element extends Target{
 constructor(tag){super();this.tagName=tag.toUpperCase();this.attrs={};this.kids=[];this.parentElement=null;this.style={setProperty(){}};const el=this;
  this.dataset=new Proxy({},{get:(_,k)=>typeof k==='string'?el.attrs['data-'+kebab(k)]:undefined,set:(_,k,v)=>(el.attrs['data-'+kebab(k)]=String(v),true),has:(_,k)=>'data-'+kebab(k) in el.attrs});
  const list=()=>(el.attrs.class||'').split(/\s+/).filter(Boolean);this.classList={contains:c=>list().includes(c),add:(...c)=>{el.attrs.class=[...new Set([...list(),...c])].join(' ')},remove:(...c)=>{el.attrs.class=list().filter(x=>!c.includes(x)).join(' ')},toggle(c,on=!this.contains(c)){this[on?'add':'remove'](c);return on}}}
 getAttribute(k){return this.attrs[k]??null}setAttribute(k,v){this.attrs[k]=String(v)}removeAttribute(k){delete this.attrs[k]}hasAttribute(k){return k in this.attrs}
 get className(){return this.attrs.class||''}set className(v){this.attrs.class=v}get id(){return this.attrs.id||''}get name(){return this.attrs.name||''}get type(){return this.attrs.type||''}
 get hidden(){return 'hidden' in this.attrs}set hidden(v){if(v)this.attrs.hidden='';else delete this.attrs.hidden}get disabled(){return 'disabled' in this.attrs}set disabled(v){if(v)this.attrs.disabled='';else delete this.attrs.disabled}get open(){return 'open' in this.attrs}
 get checked(){return 'checked' in this.attrs}set checked(v){if(v){if(this.type==='radio')for(const r of this.root().querySelectorAll(`[name=${this.name}]`))delete r.attrs.checked;this.attrs.checked=''}else delete this.attrs.checked}
 get value(){if(this.tagName==='SELECT'){if(this.set!==undefined)return this.set;const o=this.querySelectorAll('option');return (o.find(x=>'selected' in x.attrs)||o[0])?.attrs.value??''}return this.set??this.attrs.value??''}set value(v){this.set=String(v)}
 get children(){return this.kids.filter(k=>k instanceof Element)}get firstElementChild(){return this.children[0]||null}get nextElementSibling(){const c=this.parentElement.children;return c[c.indexOf(this)+1]||null}get parentNode(){return this.parentElement}
 get isConnected(){return true}root(){let n=this;while(n.parentElement)n=n.parentElement;return n}contains(x){for(;x;x=x.parentElement)if(x===this)return true;return false}
 get textContent(){return this.kids.map(k=>typeof k==='string'?k:k.textContent).join('')}set textContent(v){this.kids=[String(v)]}
 set innerHTML(v){this.kids=parse(v,this)}get innerHTML(){return this.kids.map(k=>typeof k==='string'?k:`<${k.tagName.toLowerCase()}${Object.entries(k.attrs).map(([a,b])=>` ${a}="${b}"`).join('')}>${k.innerHTML}</>`).join('')}
 append(...n){for(const x of n){x.remove?.();x.parentElement=this;this.kids.push(x)}}remove(){const p=this.parentElement;if(p)p.kids=p.kids.filter(k=>k!==this);this.parentElement=null}
 before(n){n.parentElement=this.parentElement;this.parentElement.kids.splice(this.parentElement.kids.indexOf(this),0,n)}
 insertAdjacentHTML(where,v){if(where==='beforeend')this.kids.push(...parse(v,this));else{const p=this.parentElement;p.kids.splice(p.kids.indexOf(this)+1,0,...parse(v,p))}}
 matches(s){return s.split(',').some(one=>{const parts=one.trim().split(/\s+/);let n=this;if(!simple(n,parts.pop()))return false;while(parts.length){const p=parts.pop();do n=n.parentElement;while(n&&!simple(n,p));if(!n)return false}return true})}
 closest(s){for(let n=this;n;n=n.parentElement)if(n.matches(s))return n;return null}
 querySelectorAll(s){const out=[],walk=n=>{for(const k of n.children){if(k.matches(s))out.push(k);walk(k)}};walk(this);return out}querySelector(s){return this.querySelectorAll(s)[0]||null}
 getBoundingClientRect(){return {top:0,left:0,width:900,height:600,right:900,bottom:600}}get clientWidth(){return this.closest('.vb-off')?0:900}
 focus(){Element.focused=this}scrollIntoView(){Element.scrolled=this}click(){this.dispatchEvent(new Event('click'))}setPointerCapture(){}
 getContext(){return new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:10}):()=>({addColorStop(){}}),set:()=>true})}
}
const TOKEN=/^([a-z0-9]+)?((?:[.#][\w-]+|\[[^\]]+\]|:not\(\[[^\]]+\]\))*)$/i;
function simple(n,s){const m=TOKEN.exec(s);if(!m)throw Error('Selector out of scope: '+s);if(m[1]&&n.tagName!==m[1].toUpperCase())return false;
 for(const [p] of m[2].matchAll(/[.#][\w-]+|:not\(\[[^\]]+\]\)|\[[^\]]+\]/g)){if(p[0]==='.'){if(!n.classList.contains(p.slice(1)))return false}else if(p[0]==='#'){if(n.id!==p.slice(1))return false}else{const no=p[0]===':',[,k,v]=/\[([\w-]+)(?:=["']?([^"'\]]*)["']?)?\]/.exec(p),hit=k in n.attrs&&(v===undefined||n.attrs[k]===v);if(hit===no)return false}}return true}
function parse(html,parent){const top={kids:[]},stack=[top];for(const [all,close,tag,attrs] of html.matchAll(/<(\/)?([a-z][a-z0-9]*)((?:\s+[^\s=>"]+(?:="[^"]*"|=[^\s>"]+)?)*)\s*\/?>|[^<]+/gi)){const at=stack.at(-1);if(!tag){at.kids.push(plain(all));continue}
  if(close){const i=stack.findLastIndex(n=>n.tagName===tag.toUpperCase());if(i>0)stack.length=i;continue}
  const el=new Element(tag);for(const [,k,a,b] of attrs.matchAll(/([^\s=>"]+)(?:="([^"]*)"|=([^\s>"]+))?/g))el.attrs[k]=plain(a??b??'');el.parentElement=at===top?parent:at;at.kids.push(el);if(!VOID.has(tag.toLowerCase())&&!/\/>$/.test(all))stack.push(el)}
 return top.kids}
// One window for a test: the classic view is switched with flip(), as the display settings do it.
function page(lang='he'){const window=new Target(),body=new Element('body'),html=new Element('html');html.append(body);html.attrs.lang=lang;
 const document={documentElement:html,createElement:t=>new Element(t),querySelector:s=>html.querySelector(s),querySelectorAll:s=>html.querySelectorAll(s),getElementById:id=>html.querySelector('#'+id),head:new Element('head')};
 class Quiet{observe(){}disconnect(){}}
 Object.assign(window,{window,document,console,URLSearchParams,location:{search:'',pathname:'/',origin:'https://example.test'},history:{replaceState(a,b,u){window.address=u},pushState(a,b,u){window.address=u}},performance:{now:()=>0},requestAnimationFrame:f=>{(window.later??=[]).push(f);return 1},cancelAnimationFrame(){},ResizeObserver:Quiet,IntersectionObserver:Quiet,getComputedStyle:()=>({fontSize:'16px'}),innerWidth:1000,scrollBy(){},setTimeout,clearTimeout,setInterval,clearInterval});
 const scope={};for(const k of ['addEventListener','removeEventListener','dispatchEvent'])scope[k]=window[k].bind(window);Object.assign(window,scope);
 window.Comfort={view(on){if(on)html.dataset.view='classic';else delete html.attrs['data-view'];window.dispatchEvent({type:'viewchange'})}};
 return {window,body,flip:on=>window.Comfort.view(on),focused:()=>Element.focused,scrolled:()=>Element.scrolled,set(el,value){if(el.type==='radio')el.checked=true;else el.value=value;el.dispatchEvent(new Event('change'));if(el.type==='search')el.dispatchEvent(new Event('input'))}}}
module.exports={page,Element,Event};
