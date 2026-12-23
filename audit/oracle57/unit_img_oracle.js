// Oráculo 57: imagen de cada unidad = SU carta (cabecera impresa nombre/título por OCR) y ninguna imagen compartida entre unidades de distinto nombre
const fs=require('fs'),crypto=require('crypto');const R=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'data/data.json','utf8'));
const H=JSON.parse(fs.readFileSync(process.env.HEAD||__dirname+'/unit_head57.json','utf8'));
const KN=JSON.parse(fs.readFileSync(__dirname+'/known57.json','utf8'));
let n=0,v=[],unv=[];const chk=(c,m)=>{n++;if(!c)v.push(m)};
const lev=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;const d=[...Array(a.length+1)].map((_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]==b[j-1]?0:1));return d[a.length][b.length]};
const nz=t=>String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const ws=t=>(String(t||'').toLowerCase().match(/[a-z0-9]{3,}/g)||[]);
// ¿aparece q (normalizado) en o con ≤30% de errores? (o con prefijo ≥60% si el banner de puntos lo recorta)
const fuzzy=(q,o)=>{if(q.length<3)return true;const tryf=(qq,tol)=>{for(let i=0;i+qq.length-2<=o.length;i++)for(const L of [qq.length-1,qq.length,qq.length+1]){if(lev2(qq,o.substr(i,L))<=tol)return true}return false};
  return tryf(q,Math.floor(q.length*0.3))||(q.length>=8&&tryf(q.slice(0,Math.ceil(q.length*0.6)),1))};
const lev2=(a,b)=>{const d=[...Array(a.length+1)].map((_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]==b[j-1]?0:1));return d[a.length][b.length]};
const hash={};
for(const u of D.units){
  chk(fs.existsSync(R+u.img),`#${u.id} ${u.name}: falta ${u.img}`);if(!fs.existsSync(R+u.img))continue;
  const h=crypto.createHash('md5').update(fs.readFileSync(R+u.img)).digest('hex');(hash[h]=hash[h]||[]).push(u);
  const key=String(u.id);if(KN.head.includes(u.id)){unv.push(`#${u.id} ${u.name}: cabecera ilegible por OCR, verificada a ojo`);continue}
  const on=nz(H[key]);if(on.length<6){unv.push(`#${u.id} ${u.name}: OCR de cabecera vacío`);continue}
  chk(fuzzy(nz(u.name.replace(/\(.*?\)/g,'')),on),`#${u.id} ${u.name}: la cabecera impresa en la imagen no es «${u.name}» (OCR: ${(H[key]||'').replace(/\s+/g,' ').slice(0,50)})`);
  if(nz(u.title).length>=5)chk(fuzzy(nz(u.title),on),`#${u.id} ${u.name}: título «${u.title}» no aparece en la imagen`);
}
for(const g of Object.values(hash)){const names=new Set(g.map(u=>u.name));if(names.size<=1)continue;
  const key=g.map(u=>u.id).sort((a,b)=>a-b).join(',');
  if(KN.shared.includes(key)){chk(true,'');unv.push(`ids ${key}: misma imagen para distintos nombres (${[...names].join(' / ')}) — carta oficial compartida (Battle Force), no verificable por separado`);continue}
  chk(false,`unidades ${key} (${[...names].join(' / ')}) comparten exactamente la misma imagen`)}
console.log(`ORÁCULO 57 imagen de unidad vs su carta: ${n} comprobaciones sobre ${D.units.length} unidades`);
if(process.env.LIST)for(const m of unv)console.log('UNVERIFIED: '+m);
console.log(v.length?'VIOLACIONES '+v.length+'\n'+v.slice(0,30).join('\n'):'SIN VIOLACIONES');
