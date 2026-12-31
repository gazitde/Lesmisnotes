// Turns docs/world-productions.json (one sourced record per production) into the page's data,
// and the public-domain Natural Earth land outline into evenly spaced points for the globe.
// Run by hand after the records change: node scripts/build-world.mjs [land-50m.json]
import fs from 'node:fs';
const src=JSON.parse(fs.readFileSync('docs/world-productions.json','utf8'));
const CHECKED='2026-12-31';
const slug=s=>s.replace(/[Łł]/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\(.*?\)/g,'').replace(/,.*$/,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const date=/^\d{4}(-\d{2}(-\d{2})?)?$/;const cities=new Map();
for(const p of src){
 if(!p.sources?.length)throw Error('No source: '+p.id);
 for(const s of p.sources)if(!/^https:\/\//.test(s.url))throw Error('Bad source '+p.id);
 if(!date.test(p.from)||p.to&&!date.test(p.to))throw Error('Bad date '+p.id);
 const key=slug(p.city.en);
 if(!cities.has(key))cities.set(key,{s:key,n:p.city,c:p.country,cc:p.cc,la:+p.lat.toFixed(2),lo:+p.lng.toFixed(2),p:[]});
 const c=cities.get(key);if(c.cc!==p.cc)throw Error('Two cities share an address: '+key);
 c.p.push({id:p.id,v:p.venue_he?{en:p.venue,he:p.venue_he}:p.venue,f:p.from,t:p.to||null,o:p.status==='now'&&!p.to||undefined,k:p.kind,l:p.language||undefined,h:p.hook,u:p.sources.map(s=>[s.url,s.title])});
}
const list=[...cities.values()];for(const c of list)c.p.sort((a,b)=>a.f<b.f?-1:1);
list.sort((a,b)=>a.p[0].f<b.p[0].f?-1:1);
fs.writeFileSync('dist/world-data.js','window.WORLD_STAGES='+JSON.stringify({checked:CHECKED,cities:list})+';\n');
console.log(list.length+' cities, '+src.length+' productions, '+new Set(list.map(c=>c.cc)).size+' countries');
const landFile=process.argv[2];
if(landFile){
 const T=JSON.parse(fs.readFileSync(landFile,'utf8')),[sx,sy]=T.transform.scale,[tx,ty]=T.transform.translate;
 const arcs=T.arcs.map(a=>{let x=0,y=0;return a.map(([dx,dy])=>{x+=dx;y+=dy;return[x*sx+tx,y*sy+ty]})});
 const ring=r=>{const o=[];for(const i of r){const a=i<0?[...arcs[~i]].reverse():arcs[i];o.push(...(o.length?a.slice(1):a))}return o};
 const polys=T.objects.land.geometries.flatMap(g=>(g.type==='Polygon'?[g.arcs]:g.arcs)).map(p=>p.map(ring));
 const boxes=polys.map(p=>{let a=999,b=999,c=-999,d=-999;for(const[x,y]of p[0]){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return[a,b,c,d]});
 const inside=(x,y,r)=>{let k=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[c,d]=r[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
 const land=(x,y)=>polys.some((p,i)=>{const b=boxes[i];return x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]&&inside(x,y,p[0])&&!p.slice(1).some(h=>inside(x,y,h))});
 const N=30000,out=[],G=Math.PI*(3-Math.sqrt(5));
 for(let i=0;i<N;i++){const z=1-2*(i+.5)/N,la=Math.asin(z)*180/Math.PI;let lo=(i*G*180/Math.PI)%360;if(lo>180)lo-=360;if(la<-60)continue;if(land(lo,la))out.push(Math.round(lo*100),Math.round(la*100))}
 const buf=Buffer.from(new Int16Array(out).buffer).toString('base64');
 fs.writeFileSync('dist/world-land.js','/* Land outline: Natural Earth, public domain. */\nwindow.WORLD_LAND="'+buf+'";\n');console.log(out.length/2+' land points, '+buf.length+' bytes');
}
