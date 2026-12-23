// Oráculo 61: palabras clave, armas y tipo de CADA unidad vs OCR de su propia imagen de carta
const fs=require('fs');const R=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'data/data.json','utf8'));
const OC=JSON.parse(fs.readFileSync(__dirname+'/ocr61.json','utf8'));
const KN=JSON.parse(fs.readFileSync(__dirname+'/known61.json','utf8'));
const KP=JSON.parse(fs.readFileSync(__dirname+'/known61p.json','utf8'));const byP={};for(const r of OC)byP[r[0]]=r[1];
let n=0,v=[],unv=[];const chk=(c,m)=>{n++;if(!c)v.push(m)};
const norm=s=>String(s).toLowerCase().replace(/[^a-z]/g,'');
// distancia de edición mínima de p como subcadena de t (Sellers)
function near(p,t){const m=p.length;if(!m)return 0;let prev=new Array(m+1).fill(0).map((_,i)=>i),best=m;for(let j=0;j<t.length;j++){const cur=[0];for(let i=1;i<=m;i++)cur[i]=Math.min(prev[i]+1,cur[i-1]+1,prev[i-1]+(p[i-1]===t[j]?0:1));if(cur[m]<best)best=cur[m];prev=cur}return best}
const tol=p=>Math.floor(p.length*0.4);
const ok=(p,t)=>p.length<3||near(p,t)<=tol(p);
const okw=(raw,t)=>{const ws=String(raw).toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>=4);if(!ws.length)return ok(norm(raw),t);const h=ws.filter(w=>near(w.replace(/[^a-z]/g,''),t)<=Math.floor(w.length*0.4)).length;return h>=Math.ceil(ws.length*0.6)};
const KW=new Set();for(const x of D.units)for(const k of x.kw||[]){const b=norm(k.replace(/\s*\d+\s*$/,'').replace(/\s*icons?.*$/i,'').replace(/\(.*?\)/g,'').split(/[:\/]/)[0]);if(b.length>=8)KW.add(b)}
let ver=0;const ws_=p=>/\s/.test(p);
for(const u of D.units){
  if(u.retired||!u.img)continue;const o=byP[u.img];
  if(o===undefined){chk(false,`#${u.id} ${u.name}: sin OCR`);continue}
  const t=norm(o);const key='u'+u.id;
  const items=[];
  for(const k of u.kw||[]){const base=k.replace(/\s*\d+\s*$/,'').replace(/\s*icons?.*$/i,'').replace(/\(.*?\)/g,'').split(/[:\/]/)[0];items.push(['kw '+k,base])}
  for(const w of u.weapons||[]){items.push(['arma '+w.n,w.n])}
  items.push(['tipo '+u.type,u.type]);
  const bad=items.filter(([l,p])=>norm(p).length>=3&&!(ws_(p)?okw(p,t):ok(norm(p),t)));
  if(KN[key]){const left=bad.filter(([l])=>!KN[key].includes(l));if(left.length)chk(false,`#${u.id} ${u.name}: ${left.map(x=>x[0])} (excepción desfasada)`);else{unv.push(`${key} ${u.name}: ${bad.map(x=>x[0]).join('; ')} verificado a ojo (OCR ruidoso)`);n++}continue}
  {const own=norm(JSON.stringify([u.kw,u.weapons,u.name,u.title,u.type,u.upgrades]));const extra=[...KW].filter(b=>t.includes(b)&&!own.includes(b));chk(extra.length===0||KP.includes(key),`#${u.id} ${u.name}: la imagen muestra palabras clave que el dato no tiene: ${extra}`)}
  ver++;chk(bad.length===0,`#${u.id} ${u.name}: no aparece en su imagen: ${bad.map(x=>x[0]).join('; ')}`);
  // cifras de palabras clave (≥2) deben estar tras el nombre
  for(const k of u.kw||[]){const m=/^(.*?)\s*(\d)\s*$/.exec(k);if(!m||m[2]==='1')continue;const b=norm(m[1].split(':')[0]);if(b.length<4)continue;const i=t.indexOf(b);const raw=o.toLowerCase();const re=new RegExp(m[1].split(':')[0].toLowerCase().replace(/[^a-z ]/g,'').trim().split(/\s+/).slice(-1)[0]+'[^a-z0-9]{0,4}'+m[2]);
    if(t.includes(b))chk(re.test(raw),`#${u.id} ${u.name}: «${k}» sin la cifra ${m[2]} en la imagen`)}
}
console.log(`ORÁCULO 61 palabras clave, armas y tipo de unidades vs su imagen (OCR): ${n} comprobaciones, ${ver} unidades verificadas`);
if(process.env.LIST)for(const m of unv)console.log('UNVERIFIED: '+m);
console.log(v.length?'VIOLACIONES '+v.length+'\n'+v.slice(0,120).join('\n'):'SIN VIOLACIONES');
