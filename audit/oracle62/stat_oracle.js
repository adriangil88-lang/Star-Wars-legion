// Oráculo 62: Heridas / Coraje / Resistencia de CADA unidad vs los dígitos de color impresos en su propia carta (detección por color + OCR)
const fs=require('fs');const R=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'data/data.json','utf8'));
const S=JSON.parse(fs.readFileSync(__dirname+'/stats62.json','utf8'));
const KN=JSON.parse(fs.readFileSync(__dirname+'/known62.json','utf8'));
let n=0,v=[],unv=[],cov={w:0,c:0,r:0,tw:0,tc:0,tr:0};const chk=(c,m)=>{n++;if(!c)v.push(m)};
const ST=[['green','w','w','Heridas'],['yellow','courage','c','Coraje'],['orange','res','r','Resistencia']];
for(const u of D.units){
  if(u.retired||!u.img)continue;const r=S[u.img];if(!r){chk(false,`#${u.id} ${u.name}: sin lectura`);continue}
  for(const [col,f,k,lab] of ST){
    const val=u[f];if(val===null||val===undefined||val==='-'||val==='')continue;cov['t'+k]++;
    const rr=r[col];const key=`u${u.id}:${f}`;
    if(KN[key]){unv.push(`${key} ${u.name} ${lab}=${val}: ${KN[key]}`);continue}
    if(!rr||!rr.length){unv.push(`${key} ${u.name} ${lab}=${val}: dígito no legible por color/OCR`);continue}
    cov[k]++;chk(rr.includes(String(val)),`#${u.id} ${u.name}: ${lab} del dato ${val} ≠ dígito de la carta ${JSON.stringify(rr)}`)
  }
}
console.log(`ORÁCULO 62 Heridas/Coraje/Resistencia vs dígitos de la carta (OCR por color): ${n} comprobaciones; cobertura heridas ${cov.w}/${cov.tw}, coraje ${cov.c}/${cov.tc}, resistencia ${cov.r}/${cov.tr}`);
if(process.env.LIST)for(const m of unv)console.log('UNVERIFIED: '+m);
console.log(v.length?'VIOLACIONES '+v.length+'\n'+v.slice(0,80).join('\n'):'SIN VIOLACIONES');
