// Oráculo 64: dado de defensa (cubo rojo/blanco), Surge de ataque y Surge de defensa impresos en la franja inferior de CADA carta de unidad vs dato
const fs=require('fs');const R=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'data/data.json','utf8'));
const S=JSON.parse(fs.readFileSync(__dirname+'/reads64.json','utf8'));
const KN=JSON.parse(fs.readFileSync(__dirname+'/known64.json','utf8'));
let n=0,v=[],unv=[],c={def:0,atk:0,dsf:0};const chk=(x,m)=>{n++;if(!x)v.push(m)};
for(const u of D.units){
  if(u.retired||!u.img)continue;const r=S[u.img];const k='u'+u.id;
  if(!r){unv.push(`${k} ${u.name}: franja inferior no localizable (carta de otro formato o borrosa)`);continue}
  const dc=r.d>0.27?'red':r.d<0.1?'white':null;
  if(!dc)unv.push(`${k} ${u.name}: color del dado de defensa ambiguo (${r.d})`);
  else if(KN[k+':def']){unv.push(`${k} ${u.name}: defensa — ${KN[k+':def']}`)}
  else{c.def++;chk(dc===u.defense,`#${u.id} ${u.name}: dado de defensa del dato ${u.defense} ≠ cubo ${dc} de la carta`)}
  if(r.hl!==null&&r.hl!==undefined&&(u.atk_surge==='hit'||u.atk_surge==='crit')){c.hc=(c.hc||0)+1;chk((r.hl<0.5?'crit':'hit')===u.atk_surge,`#${u.id} ${u.name}: Surge de ataque del dato ${u.atk_surge} ≠ icono impreso (${r.hl<0.5?'crit (anillo hueco)':'hit (relleno)'})`)}
  const has=(cnt,x)=>KN[k+':dsf']&&x==='R'?true:cnt>=3?true:cnt<=1?false:null;
  const a=has(r.L,'L'),dd=has(r.R,'R');
  if(a===null)unv.push(`${k} ${u.name}: Surge de ataque ambiguo (${r.L} elementos)`);else{c.atk++;chk(a===(u.atk_surge==='hit'||u.atk_surge==='crit'),`#${u.id} ${u.name}: Surge de ataque del dato ${u.atk_surge} ≠ carta (${a?'con Surge':'sin Surge'})`)}
  if(dd===null)unv.push(`${k} ${u.name}: Surge de defensa ambiguo (${r.R} elementos)`);else{c.dsf++;chk(dd===(u.surge_def==='block'),`#${u.id} ${u.name}: Surge de defensa del dato ${u.surge_def} ≠ carta (${dd?'con Surge':'sin Surge'})`)}
}
console.log(`ORÁCULO 64 dado de defensa y Surges vs franja inferior de la carta: ${n} comprobaciones; defensa ${c.def}, Surge ataque ${c.atk}, Surge defensa ${c.dsf}, hit/crit ${c.hc||0} de ${D.units.length} unidades`);
if(process.env.LIST)for(const m of unv)console.log('UNVERIFIED: '+m);
console.log(v.length?'VIOLACIONES '+v.length+'\n'+v.slice(0,60).join('\n'):'SIN VIOLACIONES');
