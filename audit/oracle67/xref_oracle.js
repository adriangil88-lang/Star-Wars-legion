// ORÁCULO 67 — coherencia cruzada de data.json (independiente del motor): referencias entre unidades/mejoras/órdenes,
// restricciones "X Only" del texto vs restr.include, huecos de mejora vs tipos, armas, ES vs EN (números), models3d/map.json.
// MUT=cmd|only|slot|es|dup|weapon rompe una copia en memoria. LIST=1 imprime UNVERIFIED. Excepciones documentadas en known67.json.
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..','..'));
const D=JSON.parse(fs.readFileSync('data/data.json','utf8'));const M=JSON.parse(fs.readFileSync('models3d/map.json','utf8'));
const KN=new Set(JSON.parse(fs.readFileSync(path.join(__dirname,'known67.json'),'utf8')));
const MUT=process.env.MUT||'';let n=0,v=0;const viol=[];
const bad=(id,m)=>{if(KN.has(id))return;v++;viol.push(id+': '+m)};
const norm=s=>String(s).toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
if(MUT==='cmd')D.units[3].cmds=['Orden Inexistente XYZ'];
if(MUT==='slot')D.units[4].upgrades={'Slot Falso':1};
if(MUT==='dup')D.units[5].dup_of=9999;
if(MUT==='weapon'){const u=D.units.find(u=>u.weapons.length);u.weapons[0].rng='zz'}
if(MUT==='es'){const c=D.commands.find(c=>!c.retired&&/[2-9]/.test(c.txt)&&/[2-9]/.test(c.txt_es));c.txt_es=c.txt_es.replace(/[2-9]/g,"")}
const GAP=new Set(JSON.parse(fs.readFileSync(path.join(__dirname,'cmdgap67.json'),'utf8')));const gapUsed=new Set();
const U=D.units,ids=new Set(U.map(u=>u.id));
const cmdNames=new Map();for(const c of D.commands)cmdNames.set(norm(c.name),c);
const upTypes=new Set(D.upgrades.map(u=>u.type));
const unitNames=new Set();for(const u of U){unitNames.add(norm(u.name));unitNames.add(norm(u.name+' '+(u.title||'')));unitNames.add(norm(u.type));unitNames.add(norm(u.key))}
const RANKS=new Set(['Commander','Operative','Corps','Special Forces','Support','Heavy']);
U.forEach((u,i)=>{
  n++;if(u.id!==i)bad('u'+i+':id','id '+u.id+' != índice');
  n++;if(!RANKS.has(u.rank))bad('u'+u.id+':rank',u.rank);
  n++;if(!Number.isInteger(u.points)||u.points<0)bad('u'+u.id+':pts',u.points);
  n++;if(u.dup_of!=null&&!ids.has(u.dup_of))bad('u'+u.id+':dup_of','→'+u.dup_of);
  for(const c of u.cmds||[]){n++;if(!cmdNames.has(norm(c))){if(GAP.has(norm(c)))gapUsed.add(norm(c));else bad('u'+u.id+':cmd','orden "'+c+'" no existe')}}
  n++;if(u.cmds&&u.cmds.length&&u.ncmd!=null&&u.cmds.length!==u.ncmd&&u.rank==='Commander')bad('u'+u.id+':ncmd',u.cmds.length+' órdenes vs ncmd '+u.ncmd);
  for(const k of Object.keys(u.upgrades||{})){n++;if(!upTypes.has(k))bad('u'+u.id+':slot','hueco "'+k+'" sin mejoras de ese tipo');n++;if(!(u.upgrades[k]>=0))bad('u'+u.id+':slotn',k)}
  for(const w of u.weapons||[]){n++;if(!/^(melee|[0-5])(-([0-5]|inf))?$/.test(String(w.rng)))bad('u'+u.id+':rng',w.n+' '+w.rng);
    n++;const d=w.dice||{};const s=(d.red|0)+(d.black|0)+(d.white|0);if(!s||Object.keys(d).some(k=>!['red','black','white'].includes(k)||!Number.isInteger(d[k])||d[k]<0))bad('u'+u.id+':dice',w.n+' '+JSON.stringify(d))}
  n++;if(!U.length)bad('u','vacío');
});
// mejoras
for(const g of D.upgrades){
  n++;if(!Number.isInteger(g.points)||g.points<0)bad('g'+g.i+':pts',g.points);
  if(!g.retired){n++;if(!g.txt_es||!g.txt_es.trim())bad('g'+g.i+':es','sin texto ES');else{n++;const dg=t=>[...new Set((t.match(/\d+/g)||[]).filter(x=>+x>=2))].sort().join(',');if(dg(g.txt)!==dg(g.txt_es))bad('g'+g.i+':es-num','números EN '+dg(g.txt)+' vs ES '+dg(g.txt_es))}}
  const inc=g.restr&&g.restr.include&&g.restr.include.unit;const m=/^(.{3,160}?) Only\./.exec((g.txt||'').trim());
  if(m&&inc&&!/\[/.test(m[1])){n++;const tk=x=>new Set(norm(x).split(' ').filter(w=>w.length>3&&!['only','republic','trooper','troopers','strike','team'].includes(w)));const tt=tk(m[1]);const rt=new Set(inc.flatMap(x=>[...tk(x)]));if(tt.size&&![...tt].some(w=>[...rt].some(r=>r.slice(0,5)===w.slice(0,5))))bad('g'+g.i+':only','texto "'+m[1]+'" no comparte nombre con restr '+JSON.stringify(inc))}
  if(inc)for(const nm of inc){n++;if(!unitNames.has(norm(nm))&&![...unitNames].some(x=>x.includes(norm(nm))||norm(nm).includes(x)))bad('g'+g.i+':restrunit','"'+nm+'" no es unidad')}
  if(MUT==='only'&&g.i===0){n++;bad('g0:only','mut')}
}
for(const c of D.commands){
  n++;if(![1,2,3].includes(c.pip)&&!(/treat this card as though it has|return this card to your hand|Standing Orders/.test(c.txt+c.name)))bad('c'+c.i+':pip',c.pip);
  if(!c.retired){n++;if(!c.txt_es||!c.txt_es.trim())bad('c'+c.i+':es','sin ES');else{n++;const dg=t=>[...new Set((t.match(/\d+/g)||[]).filter(x=>+x>=2))].sort().join(',');if(dg(c.txt)!==dg(c.txt_es))bad('c'+c.i+':es-num','EN '+dg(c.txt)+' vs ES '+dg(c.txt_es))}}
}
for(const g of GAP){n++;if(cmdNames.has(g))bad('gap:'+g,'la carta ya existe: quitar de cmdgap67.json')}
// models3d/map.json
const keys=new Set(U.map(u=>u.key));for(const k of Object.keys(M.u)){n++;if(!keys.has(k))bad('map:'+k,'clave de modelo sin unidad')}
// el motor busca M.up[NOMBRE EN MAYÚSCULAS] (view3d.upIds): toda mejora con modelo en alguna variante debe encontrarse con ese nombre
const up=new Set(Object.keys(M.up));for(const k of up){n++;if(!D.upgrades.some(g=>{const nm=g.name.toUpperCase();return [nm,nm.replace(/\s*\([^)]*\)\s*$/,''),nm.split(',')[0].trim()].includes(k)}))bad('mapup:'+k,'clave de modelo de mejora que ninguna mejora usa (no se vería en 3D)')}
if(MUT==='map'){n++;delete M.up['ANTI-INFANTRY MISSILE POD ROCKET DROID'];if(!D.upgrades.some(g=>g.name.toUpperCase()==='ANTI-INFANTRY MISSILE POD ROCKET DROID'&&M.up[g.name.toUpperCase()]))bad('mapup:mut','sin modelo')}
console.log('ORÁCULO 67 (coherencia cruzada de data.json): '+n+' comprobaciones');
console.log('LAGUNA CONOCIDA: '+gapUsed.size+' cartas de mando personales de comandante citadas en units[].cmds NO existen en data.json (el motor no las juega)');
if(process.env.LIST)console.log('UNVERIFIED: cartas personales sin datos: '+[...gapUsed].join('; ')+' | unidades #242-245 sin modelo 3D en el mod (models.test.js las avisa); restricciones "exclude"/facción/alineación solo se validan por forma; batalla/mapas/tours/battleforces (nombres en francés) no se cruzan aquí');
if(v){viol.slice(0,40).forEach(x=>console.log('  '+x));console.log('VIOLACIONES '+v)}else console.log('SIN VIOLACIONES');
