// A reproducible check of the actual implementation against the pinned Google distribution.
// This does not claim that every CSS declaration is a Google specification for Minecraft.
import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8');const list=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(f=>f.isDirectory()?list(path.join(p,f.name)):[path.join(p,f.name)]);
const src=list('src').filter(f=>/\.(svelte|s?css|ts)$/.test(f));
const kit=read('node_modules/@material/web/labs/gb/styles/m3.css');const dark=read('src/theme/material-dark.css');
const declared=new Set([...`${kit}${dark}`.matchAll(/(--md-(?:sys|ref)-[\w-]+):/g)].map(m=>m[1]));
const used=new Map();for(const f of src){if(f.endsWith('material-dark.css'))continue;const content=read(f);for(const [,t]of content.matchAll(/var\((--md-(?:sys|ref)-[\w-]+)/g)){if(!used.has(t))used.set(t,new Set());used.get(t).add(f);}}
const unknown=[...used].filter(([name])=>!declared.has(name));if(unknown.length) throw Error(`References without matching preset tokens: ${JSON.stringify(unknown.map(([n,v])=>[n,[...v]]))}`);
const m=JSON.parse(read('public/metadata.json'));assert.equal(m.id,'material3-live');assert.equal(JSON.parse(read('package-lock.json')).packages['node_modules/@material/web'].version,'2.5.0');for(const font of m.fonts)assert.ok(fs.existsSync('public/fonts/'+font));
const roles=new Map([...dark.matchAll(/--md-sys-color-([\w-]+): (#[a-z0-9]+);/g)].map(m=>[m[1],m[2]]));
function luminance(hex){let h=hex.slice(1);if(h.length===3)h=h.split('').map(a=>a+a).join('');const v=h.match(/../g).map(s=>parseInt(s,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722;}
for(const [fg,bg] of [['on-surface','surface'],['on-surface-variant','surface-container-highest'],['on-primary','primary'],['on-primary-container','primary-container'],['on-secondary-container','secondary-container'],['on-error-container','error-container']]){const v=[luminance(roles.get(fg)),luminance(roles.get(bg))].sort((a,b)=>a-b);const contrast=(v[1]+.05)/(v[0]+.05);assert.ok(contrast>=4.5);console.log(`${fg} on ${bg}: ${contrast.toFixed(2)}:1`);}
console.log(`Confirmed ${used.size} live Google system/reference tokens against @material/web 2.5.0. CSS references checked in ${src.length} source files.`);
if(process.argv.includes('--details')) for(const[t,files]of [...used].sort(([a],[b])=>a.localeCompare(b)))console.log(`${t}: ${[...files].join(', ')}`);

const uiCopy=['index.html','public/metadata.json','src/theme/english-module-descriptions.json',...list('public/components').filter(p=>p.endsWith('.json')),...src];
for(const f of uiCopy)assert.ok(!/\p{Script=Cyrillic}/u.test(read(f)),`Unexpected Cyrillic in theme copy: ${f}`);
assert.match(read('index.html'),/<html lang="en">/);
console.log(`Confirmed English document locale and no Cyrillic in ${uiCopy.length} theme-owned source/metadata files (does not modify host or player text).`);
