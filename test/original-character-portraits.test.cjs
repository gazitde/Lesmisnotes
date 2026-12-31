const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs');
const ids=['valjean','javert','bishop','fantine','cosette','marius','eponine','thenardiers','enjolras','gavroche'];
const webp=file=>{const b=fs.readFileSync(file);assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');return b.length};
test('ten original puppets ship as bounded local images: a face, a figure in two sizes and a turntable',()=>{
 for(const id of ids){
  assert.ok(webp(`dist/assets/cast/${id}-face.webp`)<30000,id+' face');
  assert.ok(webp(`dist/assets/cast/${id}-s.webp`)<30000,id+' small figure');
  assert.ok(webp(`dist/assets/cast/${id}.webp`)<90000,id+' figure');
  assert.ok(webp(`dist/assets/cast/turn/${id}.webp`)<520000,id+' turntable');
 }
 for(const prop of ['soup','scales','quiz','book'])assert.ok(webp(`dist/assets/set/${prop}.webp`)<100000,prop);
 assert.match(fs.readFileSync('docs/CHARACTER_PORTRAITS.md','utf8'),/original/i);
});
test('both language entrances and profiles expose puppet-backed accessible character names',()=>{
 for(const lang of ['he','en']){
  const s=fs.readFileSync(`dist/${lang}/characters/index.html`,'utf8');for(const id of ids)assert.ok(s.includes(`/assets/cast/${id}-face.webp`));assert.match(s,/relationship-map/);assert.match(s,/safe-character-overview/);
  for(const id of ids){const profile=fs.readFileSync(`dist/${lang}/character-${id}/index.html`,'utf8');assert.ok(profile.includes(`/assets/cast/${id}-s.webp`),id+' figure on the profile')}
 }
 const app=fs.readFileSync('dist/app.js','utf8');assert.match(app,/castFigure\(id,'profile-puppet',true\)/);assert.match(app,/alt="" loading="lazy" decoding="async"/);
});
test('figure sizes in the markup match the files, so nothing shifts while loading',()=>{
 const app=fs.readFileSync('dist/app.js','utf8'),sizes=JSON.parse(app.match(/const CAST_SIZE=(\{.*?\});/)[1]);
 for(const id of ids){const b=fs.readFileSync(`dist/assets/cast/${id}.webp`),at=b.indexOf('VP8X');assert.ok(at>0,id);const w=1+b.readUIntLE(at+12,3),h=1+b.readUIntLE(at+15,3);assert.deepEqual(sizes[id],[w,h],id)}
});
