// ORÁCULO 579: Supresión por ataques a distancia (Rules Reference: tras un ataque a distancia, si la tirada de ataque contiene al menos un Impacto/Crítico —antes de cancelar con defensa—, el defensor gana 1 ficha de Supresión; Suppressive: +1; los ataques Melee no dan Supresión; Vehículos y unidades sin Valor («-») no ganan Supresión). Atacantes: Stormtroopers (E-11, 1-3) y Bossk (Mortar Rifle con Suppressive, 1-3). Defensores: Rebel Troopers (Valor 1), X-34 Landspeeder (Vehículo), Darth Vader (Valor «-»), Imperial Dark Troopers (Valor «-»; Droid Trooper). rnd: ataque (0.1 = impacto; 0.99 = fallo; el dado negro/blanco/rojo cae en blank o hit según valor), defensa 0.01 (block) o 0.99 (fallo).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const U=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(f===undefined||u.faction===f));const seqf=(v,r)=>{let i=0;return()=>i<v.length?v[i++]:r};
const fac=f=>f==='REPUBLIC'?'Republic':f==='REBEL'?'Rebel':f==='EMPIRE'?'Empire':'Separatist';
function run(ai,di,g,atkR,defR,contact,wname){const fa=fac(D.units[ai].faction),fd=fac(D.units[di].faction);const S=E.newGame(D,[{faction:fa,units:[{id:ai}],hand:[]},{faction:fd===fa?(fa==='Empire'?'Rebel':'Empire'):fd,units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});let lo=contact?0.2:2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<(contact?0.001:g))lo=x;else hi=x}f(contact?hi:(lo+hi)/2);
 S.round=1;S.cur={uid:a,actions:2,done:[]};const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];(po.eligible||[]).forEach(e=>{const wi=e.weapons.find(i=>wname?W[i].n===wname:(contact?!/^\d/.test(W[i].rng):/^\d/.test(W[i].rng)));if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'sin armas'};
 const before=S.units[b].tokens.suppression||0;const r=At.resolve(D,S,seqf(Array(12).fill(atkR),defR),a,b,contact?ch:ch.slice(0,wname?1:ch.length),{noAsk:true,autoWound:true});if(r.error)return{err:r.error};return{supp:(S.units[b].tokens.suppression||0)-before,ev:r.events}}
const ST=U('Stormtroopers','EMPIRE'),BO=U('Bossk'),RT=U('Rebel Troopers'),XL=U('X-34 Landspeeder'),VA=D.units.findIndex(u=>u.name==='Darth Vader'&&u.courage==='-'&&u.img&&!u.dup_of),DT=U('Imperial Dark Troopers');
const rows=[
 ['Stormtroopers → Rebel Troopers, impactos sin cancelar',ST,RT,0.1,0.99,1],
 ['Stormtroopers → Rebel Troopers, impactos todos cancelados por defensa',ST,RT,0.1,0.01,1],
 ['Stormtroopers → Rebel Troopers, sin impactos (todo blanco/fallo)',ST,RT,0.99,0.99,0],
 ['Stormtroopers → X-34 Landspeeder (Vehículo)',ST,XL,0.1,0.99,0],
 ['Stormtroopers → Darth Vader (Valor «-»)',ST,VA,0.1,0.99,0],
 ['Stormtroopers → Imperial Dark Troopers (Valor «-»)',ST,DT,0.1,0.99,0]];
for(const[n,ai,di,ar,dr,exp] of rows){if(ai<0||di<0){chk(n+' existe',false);continue}const x=run(ai,di,6,ar,dr,false);tick('S');chk(n+': Supresión '+exp+' (motor '+(x.err?'error '+x.err:x.supp)+')',!x.err&&x.supp===exp)}
{const x=run(BO,RT,6,0.1,0.99,false,'Mortar Rifle');tick('S');chk('Bossk Mortar Rifle (Suppressive) → Rebel Troopers: Supresión 2 (motor '+(x.err?x.err:x.supp)+')',!x.err&&x.supp===2);
 const y=run(BO,RT,6,0.99,0.99,false,'Mortar Rifle');tick('S');chk('Bossk Mortar Rifle sin impactos: Supresión 0 (motor '+(y.err?y.err:y.supp)+')',!y.err&&y.supp===0)}
{const x=run(ST,RT,0,0.1,0.99,true);tick('S');chk('Stormtroopers melee (contacto) → Rebel Troopers: Supresión 0 (motor '+(x.err?x.err:x.supp)+')',!x.err&&x.supp===0)}
chk('cobertura S='+cnt.S,cnt.S===9);
console.log('ORÁCULO 579 (Supresión por ataque a distancia): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Overwhelm (+1 con Aim gastado), Boil, Shien Mastery, Garrison, Enraged, Dark Troopers courage, Droid sin Valor, Duck And Cover, Supresión por Guardian X, límite de fichas, cálculo de Supresión con Counterpart');
