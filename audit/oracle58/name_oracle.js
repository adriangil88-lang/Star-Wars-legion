// Oráculo 58: la imagen de cada carta de mando / mejora (inglesa) lleva impreso SU nombre (OCR de la propia imagen)
const fs=require('fs');const R=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'data/data.json','utf8'));
const OC=JSON.parse(fs.readFileSync(process.env.OCR58||__dirname+'/ocr58.json','utf8'));
const KN=JSON.parse(fs.readFileSync(__dirname+'/known58.json','utf8'));
let n=0,v=[],unv=[];const chk=(c,m)=>{n++;if(!c)v.push(m)};
const nz=t=>String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const lev=(a,b)=>{const d=[...Array(a.length+1)].map((_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]==b[j-1]?0:1));return d[a.length][b.length]};
const fuzzy=(q,o)=>{const tryf=(qq,tol)=>{for(let i=0;i+qq.length-2<=o.length;i++)for(const L of [qq.length-1,qq.length,qq.length+1])if(lev(qq,o.substr(i,L))<=tol)return true;return false};
  return tryf(q,Math.floor(q.length*0.25))||(q.length>=8&&tryf(q.slice(0,Math.ceil(q.length*0.6)),1))};
const byP={};for(const r of OC)byP[r[2]]=r[3];
const by={c:{},u:{}};
let PIPS={};try{PIPS=JSON.parse(require('child_process').execFileSync('python3',['-I',__dirname+'/pips58.py'],{env:process.env,encoding:'utf8',maxBuffer:1e7}))}catch(e){v.push('pips58.py: '+String(e.message).slice(0,80))}
const PK={106:1}; // «A Simple Man»: cielo blanco bajo la caja de pips confunde al detector; 1 pip verificado a ojo
for(const c of D.commands){if(c.retired||!c.img)continue;const r=PIPS[c.i];if(!r){chk(false,`c#${c.i} ${c.name}: sin conteo de pips`);continue}
  const got=PK[c.i]!==undefined?PK[c.i]:r[0];chk(got===c.pip,`c#${c.i} ${c.name}: pips impresos ${got} ≠ dato ${c.pip}`)}
let seen={c:0,u:0},ok={c:0,u:0};
for(const [k,list] of [['c',D.commands],['u',D.upgrades]]){
  for(const u of list){
    if(u.retired)continue;
    const paths=(k==='c'?[u.img]:[u.img,u.imgEn]).filter(p=>p&&!/\/s\d+\.webp$/.test(p));const m={};let miss=false;for(const p of paths){if(byP[p]===undefined)miss=true;else m[p]=byP[p]}
    if(miss){chk(false,`${k}#${u.i} ${u.name}: imagen sin OCR en caché (regenerar ocr58.py)`);continue}
    if(!paths.length){unv.push(`${k}#${u.i} ${u.name}: sin imagen inglesa (solo arte en español)`);continue}
    seen[k]++;
    const name=nz(u.name.replace(/\(.*?\)/g,''));if(name.length<4)continue;
    const key=k+u.i;
    if(KN.includes(key)){unv.push(`${key} ${u.name}: nombre no legible por OCR, verificado a ojo`);continue}
    const hit=Object.values(m).some(t=>fuzzy(name,nz(t)));
    chk(hit,`${k}#${u.i} ${u.name}: la imagen ${Object.keys(m).join(',')} no lleva impreso ese nombre`);ok[k]+=hit?1:0;
  }
}
console.log(`ORÁCULO 58 nombre impreso en imagen de mando/mejora: ${n} comprobaciones, incl. pips de 192 mandos (${ok.c}/${seen.c} mandos, ${ok.u}/${seen.u} mejoras con nombre legible)`);
if(process.env.LIST)for(const m of unv.slice(0,400))console.log('UNVERIFIED: '+m);
console.log(v.length?'VIOLACIONES '+v.length+'\n'+v.slice(0,40).join('\n'):'SIN VIOLACIONES');
