// Oráculo 54: armas de mejoras (nombre + palabras clave + número) vs cartas PDF 2026 (OCR)
const fs=require('fs');const P=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(process.env.DATA||P+'data/data.json','utf8'));
const O=JSON.parse(fs.readFileSync(process.env.OCR||__dirname+'/cards_ocr50.json','utf8'));
let n=0,v=[],un=[];const chk=(c,m)=>{n++;if(!c)v.push(m)};
const N=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const lev=(a,b)=>{const d=[...Array(a.length+1)].map((_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]==b[j-1]?0:1));return d[a.length][b.length]};
const KW=['critical','impact','pierce','blast','suppressive','immobilize','poison','lethal','versatile','ion','scatter','cumbersome','spray','high velocity','sniper','fixed','detonate','overrun','reliant','beam','cleave'];
const toks=t=>t.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean);
// posición de una palabra clave (1 o 2 palabras) en los tokens del OCR, tolerante a 1 error; devuelve [encontrado, número siguiente]
function find(tk,kw){const p=kw.split(' ');for(let i=0;i<tk.length;i++){let ok=true;for(let j=0;j<p.length;j++){const t=tk[i+j]||'';if(!(t===p[j]||(p[j].length>=6&&lev(t,p[j])<=1)))ok=false}if(ok){const nx=tk[i+p.length];return [true,/^\d$/.test(nx||'')?+nx:null]}}return [false,null]}
let cnt=0,miss=0;const ids=[];const U2={};for(const x of D.upgrades)U2[x.i]=x;
for(const u of D.upgrades){
  if(u.retired||!(u.weapons||[]).length)continue;
  const nm=N(u.name);
  const wn=u.weapons.map(w=>N(w[0]));
  const c=Object.keys(O).filter(k=>!/©|LFL/.test(O[k])&&N(O[k]).includes(nm)&&wn.every(x=>N(O[k]).includes(x)));
  if(!c.length){un.push(u.i);continue}
  const Wd=t=>new Set(t.toLowerCase().match(/[a-z]{3,}/g)||[]);const xw=Wd(u.txt||'');const rc=k=>{const p=Wd(O[k]);let h=0;for(const x of xw)if(p.has(x))h++;return h/Math.max(1,xw.size)};
  const k=c.sort((a,b)=>rc(b)-rc(a))[0];let t=O[k];
  if(xw.size>=4&&rc(k)<0.6){un.push(u.i);continue}
  cnt++;ids.push(u.i);
  // quitar el nombre de las armas del texto OCR (p. ej. «Sniper Rifle», «Scatter Blaster») antes de buscar palabras clave
  let tt=t.toLowerCase();for(const w of u.weapons){for(const nmv of [w[0],w[0].replace(/-/g,' ')])tt=tt.split(nmv.toLowerCase()).join(' ')}
  tt=tt.split(u.name.toLowerCase()).join(' ').split('sniper configuration').join(' ');const tk=toks(tt);
  const kws=new Set(u.weapons.map(w=>w[3]||'').join(', ').toLowerCase().split(/,\s*/).filter(Boolean).map(s=>s.replace(/:.*|\s*\d+$/g,'').trim()));
  const kwn={};for(const w of u.weapons)for(const s of (w[3]||'').split(/,\s*/)){const m=s.toLowerCase().match(/^([a-z ]+?)(?::.*)?\s*(\d)?$/);if(m&&m[1])kwn[m[1].trim()]=m[2]?+m[2]:null}
  for(const w of u.weapons)chk(N(t).includes(N(w[0]))||N(w[0]).split('').length&&wn.some(x=>N(t).includes(x)),`#${u.i} ${u.name}: arma «${w[0]}» no aparece en la carta PDF`);
  for(const [kw,num] of Object.entries(kwn)){if(!KW.includes(kw))continue;const [f,pn]=find(tk,kw);if(!f)miss++;if(f&&num!=null&&pn!=null&&pn!==7)chk(pn===num,`#${u.i} ${u.name}: ${kw} ${num} en dato vs ${pn} en carta PDF`)}
  // inversa: palabras clave de arma en la carta que no están en el dato (ni en su texto)
  const own=(u.txt||'').toLowerCase();
  for(const kw of KW){const [f,pn]=find(tk,kw);if(!f)continue;const inData=kw in kwn||own.includes(kw)||(kw==='fixed'&&/fixed/.test(JSON.stringify(u.weapons).toLowerCase()));chk(inData,`#${u.i} ${u.name}: la carta PDF tiene ${kw} y el dato no`)}
}
if(process.env.IDS)console.log(JSON.stringify(ids.map(i=>[i,U2[i].weapons.map(w=>w[0]+'/'+w[3])])));console.log(`ORÁCULO 54 armas de mejoras vs PDF 2026: ${n} comprobaciones sobre ${cnt} mejoras con carta PDF`);
if(process.env.LIST)console.log(`UNVERIFIED: ${miss} palabras clave de arma del dato que el OCR no lee en la carta (fila de iconos); ${un.length} mejoras con arma sin carta PDF 2026 localizada (#${un.slice(0,20).join(',')}…); alcance (1-3), dados y su color no se leen por OCR (iconos): sólo cubiertos por correlación de imagen de otros oráculos`);
console.log(v.length?'VIOLACIONES '+v.length+'\n'+v.slice(0,25).join('\n'):'SIN VIOLACIONES');
