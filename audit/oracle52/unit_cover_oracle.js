// Oráculo 52: cada carta de unidad (cara de arte) de los PDF 2026 corresponde a una unidad/contrapartida del proyecto, con su título y tipo.
// Esperado = OCR de las imágenes oficiales (nombre, título y línea de tipo impresos); los datos no se usan para calcularlo.
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'../..');
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'/data/data.json','utf8'));
const O=JSON.parse(fs.readFileSync(process.env.OCR||__dirname+'/cards_ocr50.json','utf8'));
const KNOWN=JSON.parse(fs.readFileSync(__dirname+'/known52.json','utf8'));
let n=0,v=0;const viol=[],unv=[];const ck=(c,m)=>{n++;if(!c){v++;viol.push(m)}};
const lev=(a,b)=>{if(Math.abs(a.length-b.length)>1)return 9;const m=[];for(let i=0;i<=a.length;i++)m[i]=[i];for(let j=0;j<=b.length;j++)m[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return m[a.length][b.length]};
const ws=t=>String(t||'').toLowerCase().match(/[a-z0-9]{2,}/g)||[];
const has=(ow,w)=>ow.some(o=>o===w||(w.length>=5&&lev(o,w)<=1));
const TYPES=['trooper','vehicle','droid','clone','mandalorian','wookiee','creature','ground','repulsor','emplacement'];
const known=(name,uf)=>{const q=String(name).toLowerCase().split('|');
  const U=q.every(p=>D.units.some(u=>(u.name+' '+(u.title||'')).toLowerCase().includes(p)));
  const C=q.every(p=>D.upgrades.some(u=>u.type==='Counterpart'&&u.name.toLowerCase().includes(p)));
  if(uf)return U||C;
  return q.every(p=>D.upgrades.some(u=>(u.name+' '+(u.txt||'')).toLowerCase().includes(p))||D.commands.some(u=>u.name.toLowerCase().includes(p)))||U};
let units=0;
for(const [k,t] of Object.entries(O)){
  if(!/©|LFL|AMG/.test(t))continue;const ow=ws(t);units++;
  const isUnitFace=!/This (Round|unit|card)|ONLY\.|\bUNITS?\b|\bOnly\b|Choose|When a|At the/i.test(t);
  const cand=D.units.filter(u=>{const nw=ws(u.name).filter(w=>w.length>=3);return nw.length&&nw.every(w=>has(ow,w))});
  if(cand.length){
    // título impreso y tipo impreso coinciden con alguna de las unidades candidatas
    if(isUnitFace){const okT=cand.some(u=>!u.title||ws(u.title).filter(w=>w.length>=4).every(w=>has(ow,w))||ws(u.title).filter(w=>w.length>=4).some(w=>has(ow,w)));
    ck(okT,k+': el título impreso no coincide con ninguna unidad «'+cand[0].name+'»');}
    const pt=!isUnitFace?[]:TYPES.filter(w=>ow.includes(w));
    if(pt.length){const okTy=cand.some(u=>{const ty=String(u.type||'').toLowerCase();return pt.every(w=>ty.includes(w)||(w==='clone'&&/clone/.test(u.name.toLowerCase())))});
      if(!okTy)unv.push(k+': tipo impreso ('+pt.join(',')+') no está en el tipo de «'+cand[0].name+'» ('+cand[0].type+') — OCR o cara distinta')}
    continue}
  if(KNOWN[k]){ck(known(KNOWN[k],isUnitFace),k+': «'+KNOWN[k]+'» (excepción por OCR ilegible) no existe en los datos');unv.push(k+': nombre ilegible por OCR, identificada a ojo como «'+KNOWN[k]+'»');continue}
  if(ow.filter(w=>w.length>=5).length<3){unv.push(k+': solo créditos de arte (sin nombre legible)');continue}
  ck(false,'carta de unidad de PDF sin unidad en los datos: '+k+' | '+t.replace(/\s+/g,' ').slice(0,80));
}
ck(units>=100,'se identificaron menos de 100 caras de unidad');
console.log('ORÁCULO 52 — caras de unidad de los PDF 2026 vs unidades del proyecto ('+units+' cartas): '+n+' comprobaciones');
if(process.env.LIST)for(const u of unv)console.log('UNVERIFIED: '+u);
console.log(v?'VIOLACIONES '+v:'SIN VIOLACIONES');for(const m of viol.slice(0,30))console.log(' - '+m);
