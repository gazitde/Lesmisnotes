// Optional asset authoring only. Production builds serve the committed PNGs.
// Icons and the web manifest. Sharing covers come from build-share-cinema.cjs.
// Requires Inkscape CLI; no network, fonts, packages or external images are fetched.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
const root='dist';
const fontCache=fs.mkdtempSync(path.join(os.tmpdir(),'lesmis-art-'));
function rasterize(source,target,size){
 const args=[source,'--export-type=png','--export-filename='+target];if(size)args.push('--export-width='+size,'--export-height='+size);
 const result=spawnSync(process.env.INKSCAPE_PATH||'inkscape',args,{encoding:'utf8',env:{...process.env,XDG_CACHE_HOME:fontCache}});
 if(result.status!==0)throw Error(result.stderr||'Inkscape export failed');
}
try{
 const icon='<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><title>LesMisNotes</title><rect width="64" height="64" rx="12" fill="#172b3b"/><path d="M15 51h34M22 51V13" fill="none" stroke="#fff5df" stroke-width="4" stroke-linecap="round"/><path d="M25 15c10-7 14 9 26 1v21c-12 8-16-8-26-1z" fill="#b34849" stroke="#fff5df" stroke-width="2.5" stroke-linejoin="round"/></svg>\n';
 fs.writeFileSync('dist/favicon.svg',icon);
 for(const [name,size] of [['favicon-16x16',16],['favicon-32x32',32],['favicon-48x48',48],['favicon-96x96',96],['apple-touch-icon',180],['icon-192',192],['icon-512',512]])rasterize('dist/favicon.svg','dist/'+name+'.png',size);
 // ICO entries contain PNG payloads, supported by current icon consumers.
 const sizes=[16,32,48],images=sizes.map(size=>fs.readFileSync(`dist/favicon-${size}x${size}.png`));
 const header=Buffer.alloc(6+16*sizes.length);header.writeUInt16LE(1,2);header.writeUInt16LE(sizes.length,4);let offset=header.length;
 sizes.forEach((size,i)=>{const at=6+16*i;header[at]=size;header[at+1]=size;header.writeUInt16LE(1,at+4);header.writeUInt16LE(32,at+6);header.writeUInt32LE(images[i].length,at+8);header.writeUInt32LE(offset,at+12);offset+=images[i].length;});
 fs.writeFileSync('dist/favicon.ico',Buffer.concat([header,...images]));
 const manifest={id:'/',name:'LesMisNotes · Les Misérables',short_name:'LesMisNotes',description:'An independent English and Hebrew guide to Les Misérables, the novel and the musical.',lang:'en',dir:'ltr',start_url:'/',scope:'/',display:'browser',background_color:'#f8f5ee',theme_color:'#172b3b',icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'}]};
 fs.writeFileSync('dist/site.webmanifest',JSON.stringify(manifest,null,2)+'\n');
 console.log('Generated favicon variants, touch icons and browser-mode manifest.');
}finally{fs.rmSync(fontCache,{recursive:true,force:true});}
