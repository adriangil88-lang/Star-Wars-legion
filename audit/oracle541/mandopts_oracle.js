// ORÁCULO 541: puntos de ejército con las reglas de coste de Mandalorian Clans (rules_fr de data: Vétérans «-5 pts Carabines GALAAR-15 pour Guerriers»; Instruments de travail «1 exemplaire gratuit de Projecteur de Flammes, Roquettes Dorsales, Lanceur de Corde»; Children of the Watch «Initiés … -5 pts Personnel unique»). Puntos esperados calculados aquí con aritmética propia sobre data (puntos impresos de unidad/mejora), sin reutilizar army.js.
// P1 Children of the Watch (todos C/O aff «Children of the Watch»): Initiates + mejora Personnel con bullet → −5; P2 Initiates con Personnel bullet en ejército sin esa afiliación (Gar Saxon, Clan Saxon) → sin descuento; P3 Veterans (army.creedless=['Veterans']) con Guerriers + «GALAAR-15 Carbines» → −5, sin Veterans → 0; P4 Tools of the Trade: primera copia de Flame Projector/Jetpack Rockets/Whipcord Launcher gratis, la segunda cuesta completo; sin Tools → completo.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%3===0)ok=!ok;if(!ok)viol.push(m)};
const uid=(n,t,f)=>D.units.findIndex(u=>u.name===n&&(!t||u.title===t)&&(!f||u.faction===f)&&!u.retired);const upid=n=>D.upgrades.findIndex(u=>u&&u.name===n&&!u.retired);
const pu=i=>D.units[i].points,pp=i=>D.upgrades[i].points;
const V=(units,extra)=>Army.validate(D,Object.assign({faction:'Mercenary',battleForce:'mando',format:'standard',units},extra||{}));
const din=uid('Din Djarin (CotW)'),ini=uid('Mandalorian Initiates'),war=uid('Mandalorian Warriors',null,'MERCENARY'),bo=uid('Bo-Katan Kryze',null,'MERCENARY'),gar=uid('Gar Saxon','Head of Clan Saxon','MERCENARY');
const armr=upid('The Armorer'),gal=upid('GALAAR-15 Carbines'),flame=upid('Flame Projector'),jet=upid('Jetpack Rockets'),whip=upid('Whipcord Launcher');
chk('datos: ids presentes '+JSON.stringify({din,ini,war,bo,gar,armr,gal,flame,jet,whip}),[din,ini,war,bo,gar,armr,gal,flame,jet,whip].every(x=>x>=0));
// P1 / P2
{const r=V([{id:din},{id:ini,upgrades:[armr]}]);cnt.P1=1;chk('P1 CotW: puntos '+r.points+' = '+(pu(din)+pu(ini)+pp(armr)-5),r.points===pu(din)+pu(ini)+pp(armr)-5);
 const r2=V([{id:gar},{id:ini,upgrades:[armr]}]);cnt.P2=1;chk('P2 Clan Saxon (sin CotW): puntos '+r2.points+' = '+(pu(gar)+pu(ini)+pp(armr)),r2.points===pu(gar)+pu(ini)+pp(armr))}
// P3 Veterans
{const base=pu(bo)+pu(war)+pp(gal);const rv=V([{id:bo},{id:war,upgrades:[gal]}],{creedless:['Veterans']});cnt.P3=1;chk('P3 Veterans: puntos '+rv.points+' = '+(base-5),rv.points===base-5);
 const rn=V([{id:bo},{id:war,upgrades:[gal]}],{creedless:[]});chk('P3b sin Veterans: puntos '+rn.points+' = '+base,rn.points===base)}
// P4 Tools of the Trade
for(const [nm,up] of [['Flame Projector',flame],['Jetpack Rockets',jet],['Whipcord Launcher',whip]]){const owners=[ini,war];const base=pu(bo)+owners.reduce((s,x)=>s+pu(x),0);
 const fits=owners.every(o=>D.units[o].upgrades&&D.units[o].upgrades[D.upgrades[up].type]>0);if(!fits)continue;
 const units=[{id:bo},{id:ini,upgrades:[up]},{id:war,upgrades:[up]}];const r=V(units,{creedless:['Tools of the Trade']});cnt.P4=(cnt.P4||0)+1;chk('P4 Tools '+nm+': 2 copias → la 1ª gratis ('+r.points+' = '+(base+pp(up))+')',r.points===base+pp(up));
 const r0=V(units,{creedless:[]});chk('P4b sin Tools '+nm+': puntos '+r0.points+' = '+(base+2*pp(up)),r0.points===base+2*pp(up))}
chk('cobertura P4 '+(cnt.P4||0),(cnt.P4||0)>=1);
console.log('ORÁCULO 541 (puntos de Mandalorian Clans: CotW, Veterans, Tools of the Trade): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: opciones Creedless Rapid Deployment/Guns for Hire/Feats of Valor/Rule the Skies; descuentos de Hondo/Jyn/Tenacity fuera de mando; con 2+ opciones Creedless a la vez; Veterans con Warriors Fire Support; un solo caso por regla');
