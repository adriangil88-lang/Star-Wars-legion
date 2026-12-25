// ORÁCULO 177: reglas especiales de construcción de Battle Force (texto rules_fr): Ohnaka (WLO-5 ≤ Weequay Pirates), Bright Tree (≥2 unidades que no sean Ewok ni Rebel), Imperial Remnant (máx 1 de cada Corps hasta tener uno de cada; sin Detachment)
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const Army=require(J+'army.js');
let V=[],N=0,unv=[];const U=(n,t)=>D.units.findIndex(u=>!u.dup_of&&!u.retired&&u.name===n&&(!t||u.title===t)&&!(!t&&u.title==='Strike Team'));
const E=(id)=>({id,upgrades:[]});const errs=(bf,fac,ids)=>Army.validate(D,{faction:fac,battleForce:bf,format:'standard',units:ids.map(E),traits:{}}).errors||[];
const chk=(label,got,exp)=>{N++;if(process.env.MUT==='a'&&N%5===0)exp=!exp;if(got!==exp)V.push(label+': motor '+(got?'da':'no da')+' error, esperado '+(exp?'sí':'no'))};
// Ohnaka: «Pas plus de Chars Speeder WLO-5 que de Pirates Weequay»
{const w=U('WLO-5 Speeder Tank'),p=U('Weequay Pirates');if(w<0||p<0)unv.push('Ohnaka: WLO-5 / Weequay Pirates no encontrados');else{
 for(const [nw,np] of [[1,1],[2,1],[2,2],[3,2],[0,2]]){const ids=[...Array(nw).fill(w),...Array(np).fill(p)];chk('Ohnaka WLO-5×'+nw+' Pirates×'+np,errs('ohnaka','Mercenary',ids).some(e=>/WLO-5/.test(e)&&/Weequay/.test(e)),nw>np)}}}
// Bright Tree: «Au moins 2 unités non-S (ni Ewok ni Rebel)»
{const bf=D.battleforces.find(b=>b.id==='brighttree');const ent=Object.values(bf.units_en).flat().map(x=>x.name);const ewok=U('Ewok Skirmishers'),reb=U('Rebel Troopers');
 const non=D.units.findIndex(u=>!u.dup_of&&!u.retired&&u.faction!=='REBEL'&&!/Ewok|^Wicket$|^Logray$/.test(u.name)&&u.rank==='Corps');
 if(ewok<0||reb<0||non<0)unv.push('Bright Tree: unidades de prueba no encontradas');else{
  chk('Bright Tree 0 no-Ewok/Rebel',errs('brighttree','Rebel',[ewok,ewok,ewok,reb]).some(e=>/al menos 2 unidades/.test(e)),true);
  chk('Bright Tree 1',errs('brighttree','Rebel',[non,ewok,ewok,ewok]).some(e=>/al menos 2 unidades/.test(e)),true);
  chk('Bright Tree 2',errs('brighttree','Rebel',[non,non,ewok,ewok]).some(e=>/al menos 2 unidades/.test(e)),false)}}
// Imperial Remnant: máx 1 de cada Corps «M» hasta tener uno de cada; sin Detachment
{const c=['Stormtroopers','Shoretroopers','Scout Troopers','Imperial Death Troopers'].map(n=>U(n));if(c.some(i=>i<0))unv.push('Remnant: unidades M no encontradas');else{
 const f=ids=>errs('remnant','Empire',ids).some(e=>/^Imperial Remnant: máximo 1/.test(e));
 chk('Remnant 2×Stormtroopers sin los demás',f([c[0],c[0]]),true);
 chk('Remnant 1 de cada',f([c[0],c[1],c[2],c[3]]),false);
 chk('Remnant 2×Stormtroopers con uno de cada',f([c[0],c[0],c[1],c[2],c[3]]),false);
 chk('Remnant 2×Stormtroopers + 1 Shoretroopers',f([c[0],c[0],c[1]]),true)}
 const dt=D.units.findIndex(u=>!u.dup_of&&!u.retired&&(u.kw||[]).some(k=>/^Detachment: /.test(k))&&String(u.faction).toUpperCase()==='EMPIRE');
 if(dt<0)unv.push('Remnant: sin unidad Empire con Detachment');else chk('Remnant con Detachment',errs('remnant','Empire',[dt]).some(e=>/no puede incluir destacamentos/.test(e)),true)}
unv.push('Custom Clone Battalion (rasgos), Mando/Creedless y Detachment/Entourage generales: no medidos en este oráculo');
console.log('ORÁCULO 177 (reglas especiales de Battle Force): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
