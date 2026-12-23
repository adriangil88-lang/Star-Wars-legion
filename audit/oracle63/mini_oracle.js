// Oráculo 63: nº de miniaturas y rango (icono) impresos en la cabecera de CADA carta de unidad vs dato + comportamiento del motor
const fs=require('fs');const R=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'data/data.json','utf8'));
const S=JSON.parse(fs.readFileSync(__dirname+'/reads63.json','utf8'));
const KN=JSON.parse(fs.readFileSync(__dirname+'/known63.json','utf8'));
let n=0,v=[],unv=[];const chk=(c,m)=>{n++;if(!c)v.push(m)};
const cls={Operative:'chevron',Commander:'crown',Corps:'triangle','Special Forces':'triangle',Support:'hexagon',Heavy:'hexagon'};
let vn=0,vi=0;
for(const u of D.units){
  if(u.retired||!u.img)continue;const r=S[u.img];if(!r){chk(false,`#${u.id} ${u.name}: sin lectura`);continue}
  const k='u'+u.id;
  if(r.n===null||r.n===undefined){unv.push(`${k} ${u.name}: nº de miniaturas no legible (carta de formato antiguo o borrosa)`)}
  else{vn++;chk(r.n===String(u.nmini),`#${u.id} ${u.name}: miniaturas del dato ${u.nmini} ≠ impresas ${r.n}`)}
  if(!r.icon){unv.push(`${k} ${u.name}: icono de rango no clasificable`)}
  else{vi++;chk(r.icon===cls[u.rank],`#${u.id} ${u.name}: rango del dato ${u.rank} ≠ icono impreso (${r.icon})`)}
}
// motor: una unidad cuya carta imprime 0 miniaturas recibe SOLO las de sus mejoras (Equip), nunca una miniatura base extra
{const E=require(R+'js/state.js');const up=nm=>D.upgrades.findIndex(x=>x.name===nm&&!x.retired);
 const mk=(id,ups)=>{const St=E.newGame(D,[{faction:'Rebel',units:[{id,upgrades:ups}],hand:[]},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.name==='Stormtroopers')}],hand:[]}],1,{});return St.units[St.players[0].units[0]].minis};
 for(const u of D.units){if(u.nmini!==0)continue;const id=D.units.indexOf(u);const eq=(u.kw||[]).find(k=>/^Equip:/.test(k));if(!eq)continue;
  const names=D.upgrades.filter(x=>!x.retired&&/Add 1 .* miniature/.test(x.txt||'')&&(x.txt||'').startsWith(u.name.replace(/^The /,'').split(' ')[0])||false);
  // mejoras que añaden miniatura y que la propia carta enumera en Equip
  const want=D.upgrades.map((x,i)=>[x,i]).filter(([x])=>!x.retired&&/^(.*? Only\.)/.test(x.txt||'')&&/Add 1 .*miniature/.test(x.txt)&&new RegExp('^'+u.name.replace(/^The /,'').replace(/[^A-Za-z0-9& ]/g,'.')+'.*Only|^'+u.name.replace(/[^A-Za-z0-9& ]/g,'.')+'.*Only','i').test(x.txt)).map(([x,i])=>i);
  if(!want.length){unv.push(`motor #${u.id} ${u.name}: no se pudo derivar el conjunto de mejoras Equip`);continue}
  const mm=mk(id,want);chk(mm.length===want.length&&mm.every(m=>m.up!==undefined),`motor: ${u.name} (carta 0 miniaturas) tiene ${mm.length} miniaturas con ${want.length} mejoras Equip (¿miniatura base de más?)`)}}
console.log(`ORÁCULO 63 miniaturas y rango impresos vs dato y motor: ${n} comprobaciones, miniaturas legibles ${vn}, rangos clasificados ${vi} de ${D.units.length}`);
if(process.env.LIST)for(const m of unv)console.log('UNVERIFIED: '+m);
console.log(v.length?'VIOLACIONES '+v.length+'\n'+v.slice(0,60).join('\n'):'SIN VIOLACIONES');
