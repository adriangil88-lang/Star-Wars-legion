// Oráculo 51: la imagen de cada carta de mando es la carta oficial de los PDF 2026 (DOC61_*Cards), por correlación de píxeles.
// Esperado = imágenes de los PDF (no el motor): copia exacta >=0.97; las no encontradas en los PDF quedan como UNVERIFIED.
const fs=require('fs'),cp=require('child_process'),path=require('path'),crypto=require('crypto');
const R=path.join(__dirname,'../..');
const tag='o51_'+process.pid;
const r=cp.spawnSync('python3',[__dirname+'/corr51.py'],{cwd:__dirname,env:{...process.env,TAG:tag},timeout:560000});
if(r.status!==0){console.log('error corr51',String(r.stderr).slice(-400));process.exit(1)}
const RES=JSON.parse(fs.readFileSync('/tmp/corr51_out_'+tag+'.json','utf8'));fs.unlinkSync('/tmp/corr51_out_'+tag+'.json');
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'/data/data.json','utf8'));
let n=0,v=0;const viol=[],unv=[];const ck=(c,m)=>{n++;if(!c){v++;viol.push(m)}};
const cmds=D.commands.filter(c=>!c.retired&&c.img);
for(const c of cmds){
  const x=RES[c.i];ck(!!x&&!x.err,c.name+' (#'+c.i+'): imagen no existe');if(!x||x.err)continue;
  if(x.pdf){ck(x.corr>=0.97,c.name+' (#'+c.i+'): imagen distinta de la carta oficial '+x.pdf+' (corr '+x.corr+')')}
  else unv.push(c.name+' (#'+c.i+'): sin carta equivalente en los PDF 2026 (mejor corr '+(x.corr||'-')+')');
}
// imágenes distintas entre cartas distintas (sin copias entre mandos que tienen texto diferente)
const byMd5={};for(const c of cmds){const f=R+'/'+c.img;if(!fs.existsSync(f))continue;const h=crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex');(byMd5[h]=byMd5[h]||[]).push(c)}
for(const h in byMd5){const a=byMd5[h];if(a.length>1)ck(new Set(a.map(c=>c.name)).size===1,'imagen idéntica en mandos distintos: '+a.map(c=>c.name).join(' / '))}
ck(Object.values(RES).filter(x=>x.pdf).length>=135,'se verificaron menos de 135 mandos contra el PDF');
console.log('ORÁCULO 51 — imágenes de cartas de mando vs PDF 2026: '+n+' comprobaciones ('+Object.values(RES).filter(x=>x.pdf).length+' mandos idénticos al PDF)');
if(process.env.LIST)for(const u of unv)console.log('UNVERIFIED: '+u);
console.log(v?'VIOLACIONES '+v:'SIN VIOLACIONES');for(const m of viol.slice(0,30))console.log(' - '+m);
