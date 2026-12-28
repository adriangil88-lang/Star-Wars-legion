// ORÁCULO 544: Register de Tours of Duty: addUnit, armyCost, validateArmy, reassign_unit, active_recruiting (TOD Rulebook p.5 / D.tours.register_start, aid_requests, paragon_rules). Esperado con aritmética propia sobre data:
// R1 un Register no admite unidades únicas (•) y sí las no únicas; R2 Paragon = primer Commander añadido, pasa al principio aunque haya Corps antes; un 2.º Commander no desplaza al Paragon; R3 Commander/Operative necesitan nombre de Dossier (el Corps no); R4 todas las unidades con Facción comparten Facción (Mercenary exentas); R5 CP: addUnit rechaza si gasto+puntos > CP (acepta con exacto); R6 armyCost(ids)=Σ(puntos unidad + mejoras)+15×Σ(N de «Downtrodden N»); Battle-Fatigue no suma; R7 validateArmy exige el Paragon; R8 reassign_unit: cuesta 1 SP, no vale para el Paragon, elimina el Dossier, sin SP no hace nada; R9 active_recruiting: +150 CP, 1 SP, una vez; sin SP no hace nada.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs'),vm=require('vm');
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const ctx=vm.createContext({Army,console});ctx.root=ctx;vm.runInContext(fs.readFileSync(J+'tours.js','utf8'),ctx);const T=ctx.Tours;
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m);};const tick=k=>cnt[k]=(cnt[k]||0)+1;
const good=(f,rk,n,skip)=>D.units.map((u,i)=>({u,i})).filter(x=>x.u.faction===f&&x.u.rank===rk&&!x.u.retired&&!x.u.old&&x.u.dup_of==null&&!(x.u.bul>=1)&&x.u.img&&!(x.u.kw||[]).some(k=>/Detachment|Mercenary/.test(k))).sort((a,b)=>a.u.points-b.u.points||a.i-b.i).slice(skip||0,(skip||0)+n).map(x=>x.i);
const F=['REBEL','EMPIRE','REPUBLIC','SEPARATIST'];
for(const f of F){const cmd=good(f,'Commander',2),cor=good(f,'Corps',3),op=good(f,'Operative',1);if(cmd.length<1||cor.length<3)continue;
 const mk=()=>T.newRegister('t',f);
 // R1
 {const uq=D.units.findIndex(u=>u.faction===f&&u.bul>=1&&!u.retired&&u.rank==='Corps'||u.faction===f&&u.bul>=1&&!u.retired&&u.rank==='Support');const q=uq>=0?uq:D.units.findIndex(u=>u.faction===f&&u.bul>=1&&!u.retired);const o=T.addUnit(D,mk(),q,'N',{});tick('R1');chk(f+' R1 única '+D.units[q].name+' rechazada',!o.ok);chk(f+' R1 no única '+D.units[cor[0]].name+' aceptada',T.addUnit(D,mk(),cor[0],'',{}).ok)}
 // R2 Paragon
 {const Rg=mk();T.addUnit(D,Rg,cor[0],'',{});T.addUnit(D,Rg,cor[1],'',{});const o=T.addUnit(D,Rg,cmd[0],'P',{});tick('R2');
  chk(f+' R2 Paragon = 1.er Commander al principio',Rg.dossiers[0].unit===cmd[0]&&T.paragon(Rg).unit===cmd[0]);
  if(cmd.length>=2){T.addUnit(D,Rg,cmd[1],'Q',{});chk(f+' R2 2.º Commander no desplaza al Paragon',Rg.dossiers[0].unit===cmd[0]&&Rg.dossiers.findIndex(d=>d.unit===cmd[1])>0);chk(f+' R2 orden: Commander, Corps, Corps, Commander',Rg.dossiers.map(d=>d.unit).join()===[cmd[0],cor[0],cor[1],cmd[1]].join())}else chk(f+' R2 orden: Commander, Corps, Corps',Rg.dossiers.map(d=>d.unit).join()===[cmd[0],cor[0],cor[1]].join())}
 // R3 nombres
 {const Rg=mk();tick('R3');chk(f+' R3 Commander sin nombre rechazado',!T.addUnit(D,Rg,cmd[0],'',{}).ok);chk(f+' R3 Commander con nombre aceptado',T.addUnit(D,Rg,cmd[0],'X',{}).ok);if(op.length){chk(f+' R3 Operative sin nombre rechazado',!T.addUnit(D,mk(),op[0],'',{}).ok);chk(f+' R3 Operative con nombre aceptado',T.addUnit(D,mk(),op[0],'Y',{}).ok)}chk(f+' R3 Corps sin nombre aceptado',T.addUnit(D,mk(),cor[0],'',{}).ok)}
 // R4 facción
 {const g=F.find(x=>x!==f);const oth=good(g,'Corps',1)[0];const Rg=mk();T.addUnit(D,Rg,cor[0],'',{});const o=T.addUnit(D,Rg,oth,'',{});tick('R4');chk(f+' R4 unidad de '+g+' en Register '+f+' rechazada',!o.ok);
  const merc=D.units.findIndex(u=>u.faction==='MERCENARY'&&!u.retired&&!u.old&&u.dup_of==null&&!(u.bul>=1)&&u.img&&u.rank==='Corps');if(merc>=0){const Rm=mk();T.addUnit(D,Rm,cor[0],'',{});chk(f+' R4 Mercenary admitida en Register '+f,T.addUnit(D,Rm,merc,'',{}).ok)}}
 // R5 CP
 {const u=D.units[cor[0]];const a=mk();a.cp=u.points;const b=mk();b.cp=u.points-1;tick('R5');chk(f+' R5 CP exacto acepta',T.addUnit(D,a,cor[0],'',{}).ok);chk(f+' R5 CP −1 rechaza',!T.addUnit(D,b,cor[0],'',{}).ok);
  const c=mk();c.cp=D.units[cor[0]].points+D.units[cor[1]].points-1;T.addUnit(D,c,cor[0],'',{});chk(f+' R5 segunda unidad sin CP rechazada',!T.addUnit(D,c,cor[1],'',{}).ok)}
 // R6 armyCost
 {const Rg=mk();T.addUnit(D,Rg,cmd[0],'P',{});T.addUnit(D,Rg,cor[0],'',{});T.addUnit(D,Rg,cor[1],'',{});const up=D.upgrades.findIndex(x=>x&&!x.retired&&x.points>0&&x.type===Object.keys(D.units[cor[0]].upgrades||{})[0]);
  const ids=Rg.dossiers.map(d=>d.id);const base=Rg.dossiers.reduce((s,d)=>s+D.units[d.unit].points,0);tick('R6');chk(f+' R6 coste base '+T.armyCost(D,Rg,ids)+' = '+base,T.armyCost(D,Rg,ids)===base);
  Rg.dossiers[1].upgrades.push(up);chk(f+' R6 con mejora = '+(base+D.upgrades[up].points),T.armyCost(D,Rg,ids)===base+D.upgrades[up].points);
  Rg.dossiers[1].setbacks.push('Downtrodden 2');Rg.dossiers[2].setbacks.push('Downtrodden 1');Rg.dossiers[2].setbacks.push('Battle-Fatigue 3');Rg.dossiers[0].setbacks.push('Battle-Shaken');
  const exp=base+D.upgrades[up].points+15*3;chk(f+' R6 Downtrodden 2+1 = +45: '+T.armyCost(D,Rg,ids)+' = '+exp,T.armyCost(D,Rg,ids)===exp);
  chk(f+' R6 solo sub-ejército (ids de los 2 Corps)',T.armyCost(D,Rg,[ids[1],ids[2]])===D.units[cor[0]].points+D.upgrades[up].points+D.units[cor[1]].points+45);
  // R7
  tick('R7');chk(f+' R7 validateArmy sin Paragon → error',!T.validateArmy(D,Rg,[ids[1],ids[2]]).ok);chk(f+' R7 validateArmy con Paragon → ok',T.validateArmy(D,Rg,ids).ok);
  // R8 reassign
  const rg2=JSON.parse(JSON.stringify(Rg));rg2.sp=1;const par=T.aid(D,rg2,'reassign_unit',{id:ids[0]},Math.random,{});tick('R8');chk(f+' R8 reassign Paragon rechazado y sin cobrar',!par.ok&&rg2.sp===1&&rg2.dossiers.length===3);
  const r8=T.aid(D,rg2,'reassign_unit',{id:ids[1]},Math.random,{});chk(f+' R8 reassign Corps ok, −1 SP, Dossier eliminado',r8.ok&&rg2.sp===0&&rg2.dossiers.length===2&&!rg2.dossiers.some(d=>d.id===ids[1]));
  const r8b=T.aid(D,rg2,'reassign_unit',{id:ids[2]},Math.random,{});chk(f+' R8 sin SP no hace nada',!r8b.ok&&rg2.dossiers.length===2);
  // R9 active recruiting
  const rg3=JSON.parse(JSON.stringify(Rg));rg3.sp=1;rg3.cp=600;const used={};const a1=T.aid(D,rg3,'active_recruiting',{},Math.random,used);tick('R9');chk(f+' R9 +150 CP y −1 SP',a1.ok&&rg3.cp===750&&rg3.sp===0);
  const rg4=JSON.parse(JSON.stringify(Rg));rg4.sp=0;rg4.cp=600;chk(f+' R9 sin SP no hace nada',!T.aid(D,rg4,'active_recruiting',{},Math.random,{}).ok&&rg4.cp===600);
  const rg5=JSON.parse(JSON.stringify(Rg));rg5.sp=5;rg5.cp=600;const u5={};T.aid(D,rg5,'active_recruiting',{},Math.random,u5);chk(f+' R9 segunda vez en la misma sesión rechazada',!T.aid(D,rg5,'active_recruiting',{},Math.random,u5).ok&&rg5.cp===750)}
}
for(const k of ['R1','R2','R3','R4','R5','R6','R7','R8','R9'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=4);
console.log('ORÁCULO 544 (Tours of Duty: Register — addUnit, Paragon, armyCost con Downtrodden, validateArmy, reassign_unit, active_recruiting): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: resto de peticiones de ayuda (medical_supplies, strategic_asset, special_training, supplies_provisions, reinforcements) ya parcialmente en 21/42/261; costPlus de Activos; Register con unidades `free` de la interfaz; Paragon con Casualty');
