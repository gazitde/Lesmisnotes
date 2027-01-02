'use strict';
// The sewers without a browser: the game's own code on a small make-believe page, with a clock that is moved by hand.
const fs=require('node:fs'),vm=require('node:vm');
const W=390,H=844;
class El{constructor(tag='div',cls=''){Object.assign(this,{tag,cls:new Set(cls.split(' ').filter(Boolean)),kids:[],text:'',dataset:{},attrs:{},style:{setProperty(k,v){this[k]=v}},hidden:false,isConnected:true,listeners:{}});const c=this.cls;this.classList={add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x),toggle:(x,on)=>{(on??!c.has(x))?c.add(x):c.delete(x)}}}
 set className(v){this.cls.clear();v.split(' ').filter(Boolean).forEach(x=>this.cls.add(x))}get className(){return [...this.cls].join(' ')}
 set textContent(v){this.text=String(v);this.kids=[]}get textContent(){return this.kids.length?this.kids.map(k=>k.textContent).join(' '):this.text}
 parse(h){return [...h.matchAll(/<(button|p|span)([^>]*)>([\s\S]*?)<\/\1>/g)].map(m=>{const e=new El(m[1],m[2].match(/class="([^"]*)"/)?.[1]||'');e.text=m[3].replace(/<[^>]+>/g,'');return e})}
 set innerHTML(h){this.raw=h;this.kids=this.parse(h);this.text=this.kids.length?'':h.replace(/<[^>]+>/g,'')}get innerHTML(){return this.raw||''}
 insertAdjacentHTML(at,h){this.kids.push(...this.parse(h))}append(e){e.parent=this;e.isConnected=true;this.kids.push(e)}remove(){this.isConnected=false;if(this.parent)this.parent.kids=this.parent.kids.filter(k=>k!==this)}before(){}replaceWith(){}
 get children(){return this.kids}get firstElementChild(){return this.kids[0]||null}get lastElementChild(){return this.kids.at(-1)||null}
 querySelector(s){return s==='span'?this.kids.find(k=>k.tag==='span')||this.span||(this.span=new El('span')):new El()}querySelectorAll(){return []}contains(e){return e===this||this.kids.includes(e)}
 closest(s){return s==='.sw-spot'&&this.cls.has('sw-spot')?this:null}setAttribute(k,v){this.attrs[k]=v}removeAttribute(){}focus(){}scrollIntoView(){}setPointerCapture(){}getBoundingClientRect(){return {left:0,top:0,right:W,bottom:H,width:W,height:H}}get offsetWidth(){return W}
 addEventListener(t,f){(this.listeners[t]??=[]).push(f)}removeEventListener(){}emit(t,e){(this.listeners[t]||[]).forEach(f=>f(e))}click(){this.onclick?.({detail:1})}}
function stage({lang='he',classic=false,memo=null,place=0,still=false}={}){
 let now=1000,seq=0;const jobs=new Map(),frames=[],kept={seen:memo&&JSON.stringify(memo),place:place?String(place):null},parts={},part=s=>parts[s]??=new El('div',s.replace('.','')),win={};
 const at=(f,ms,again)=>{const id=++seq;jobs.set(id,{f,at:now+Math.max(0,ms||0),again});return id},end=id=>jobs.delete(id);
 const dots=Array.from({length:9},()=>new El('li')),page=new El('div','sewers-page');page.querySelector=s=>part(s);page.querySelectorAll=s=>s==='.sw-dots li'?dots:[];
 const root=new El('html'),body=new El('body');const c={console,Promise,JSON,Math,Map,Set,Number,String,Object,Array,Float32Array,Uint8ClampedArray,performance:{now:()=>now},setTimeout:at,clearTimeout:end,setInterval:(f,ms)=>at(f,ms,ms),clearInterval:end,requestAnimationFrame:f=>{frames.push(f);return frames.length},cancelAnimationFrame(){frames.length=0},navigator:{},
  matchMedia:()=>({matches:still}),scrollBy(){},addEventListener(t,f){(win[t]??=[]).push(f)},removeEventListener(){},document:{hidden:false,body,documentElement:root,activeElement:null,createElement:t=>new El(t),querySelectorAll:()=>[],addEventListener(){},removeEventListener(){}}};
 c.window=c;root.dataset={};if(classic)root.dataset.view='classic';vm.createContext(c);for(const f of ['pieces','share','sewers-data','sewers-views','sewers'])vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),c);
 const G=c.Sewers,D=c.SEWERS,V=c.SEWER_VIEWS;let change=null;c.ViewBar.same=(el,s,f)=>{change=f;return ()=>{}};const html=G.page({lang});part('.sw-stage').parentElement=body;body.kids=[];
 G.mount({querySelector:()=>page},{load:()=>kept.place,save:v=>{kept.place=v},loadSeen:()=>kept.seen,saveSeen:v=>{kept.seen=v},still:true});const S=()=>G._s();
 const R={load:async id=>({id,im:{},d:new Float32Array(176*99).fill(6),view:V[id]}),draw(){},size:()=>page.getBoundingClientRect(),pace(){},gl:{isContextLost:()=>false},free(){}};S().R=R;
 const breathe=()=>new Promise(r=>setImmediate(r));
 // Moves the clock. Whatever is due is done, in order.
 async function run(ms,step=40){for(const stop=now+ms;now<stop;){now+=step;for(const [id,j] of [...jobs])if(jobs.has(id)&&j.at<=now){if(j.again)j.at=now+j.again;else jobs.delete(id);j.f()}for(const f of frames.splice(0))f(now);await breathe()}}
 async function until(f,ms=60000,step=40){for(let t=0;t<ms;t+=step){if(f())return true;await run(step,step)}return !!f()}
 const say=()=>part('.sw-say').textContent,spots=()=>part('.sw-spots').kids.filter(k=>k.tag==='button'),acts=()=>part('.sw-acts').kids.slice();
 const press=sel=>page.emit('click',{detail:1,target:{closest:s=>s==='[data-sw]'?{dataset:{sw:sel}}:null}}),st=part('.sw-stage');
 const ev=(type,x,y,target=part('.sw-canvas'))=>({type,clientX:x,clientY:y,button:0,pointerType:'touch',isPrimary:true,pointerId:1,movementX:1,movementY:1,target,preventDefault(){}});
 const hand={down:(x,y,t)=>st.emit('pointerdown',ev('pointerdown',x,y,t)),move:(x,y)=>st.emit('pointermove',ev('pointermove',x,y)),up:(x,y)=>win.pointerup?.forEach(f=>f(ev('pointerup',x,y)))};
 // Where a thing is on the screen now.
 const where=id=>{const q=S().spots.find(q=>q.id===id);return q?[q.sx,q.sy]:null};
 // Where a finger has to be for the light to fall on it: on a narrow screen the set is wider than the picture.
 const light=id=>{const q=S().spots.find(q=>q.id===id),w=S().win[0],sp=Math.max(S().set.view.span||1,w);if(!q)return null;const x=.5+(q.x-.5)/sp;return [(S().mir?1-x:x)*W,(1-q.y)*H]};
 return {G,D,S,kept,light,html,run,until,say,spots,acts,press,hand,where,part,root,memo:()=>JSON.parse(kept.seen||'null'),turn(on){if(on)root.dataset.view='classic';else delete root.dataset.view;change()}}}
module.exports={stage};
