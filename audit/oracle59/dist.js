const fs=require('fs');const R=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(R+'data/data.json','utf8'));const OC=JSON.parse(fs.readFileSync('up_ocr59.json','utf8'));
const byP={};for(const r of OC)byP[r[2]]=r[3];
const W=t=>new Set((String(t).toLowerCase().match(/[a-z]{5,}/g)||[]));
const lex=new Set();for(const x of D.upgrades.concat(D.commands))for(const w of W((x.txt||'')+' '+(x.name||'')))lex.add(w);
const rows=[];
for(const u of D.upgrades){if(u.retired)continue;const ps=[u.img,u.imgEn].filter(p=>p&&!/\/s\d+\.webp$/.test(p));if(!ps.length)continue;
 const tw=W((u.txt||'')+' '+u.name+' '+JSON.stringify(u.weapons||''));if(W(u.txt||'').size<4)continue;
 let rc=0,pr=0;for(const p of ps){const iw=[...W(byP[p]||'')].filter(w=>lex.has(w));const ii=new Set(iw);let h=0;for(const w of W(u.txt||''))if(ii.has(w)||[...ii].some(y=>y.slice(0,5)===w.slice(0,5)))h++;rc=Math.max(rc,h/Math.max(1,W(u.txt||'').size));let g=0;for(const w of iw)if(tw.has(w)||[...tw].some(y=>y.slice(0,5)===w.slice(0,5)))g++;pr=Math.max(pr,iw.length?g/iw.length:1)}
 rows.push([u.i,rc,pr])}
const q=a=>{a.sort((x,y)=>x-y);return [0,.02,.05,.1,.25,.5].map(p=>a[Math.floor(p*a.length)].toFixed(2)).join(' ')};
console.log(rows.length,'recall',q(rows.map(r=>r[1])),'prec',q(rows.map(r=>r[2])));
console.log(rows.filter(r=>r[2]<0.6).map(r=>r[0]+':'+r[2].toFixed(2)).join(' '));
