// ORÁCULO 595: Pánico (Rules Reference p.24): una unidad entra en Pánico si su Supresión ≥ 2× su Coraje; si hay unidades Commander ALIADAS (vivas, desplegadas) a Range 3 (18") con más Coraje, usa el mayor; un Commander con Coraje '-' (Vader) a Range 3 → nunca Pánico; unidades con Coraje '-' nunca; los Commander enemigos, los no-Commander y los derrotados no cuentan; el Commander lo evalúa con su propio Coraje; cbonus suma. Se verifica Mission.panicked con umbrales de Supresión 0..8 en cada configuración y distancias 17.9" (dentro) y 18.2" (fuera).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Geo=require(J+'geometry.js'),Mission=require(J+'mission.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const ST=103,IDEN=64,VADER=74,SCOUT=72,GAG=86;
const shapeOf=(S,id,i)=>{const u=S.units[id],m=u.minis[i];return Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang)};
function build(others,enemy){const S=E.newGame(D,[{faction:'Empire',units:[{id:ST}].concat(others.map(o=>({id:o}))),hand:[]},{faction:'Rebel',units:enemy!==undefined?[{id:enemy}]:[{id:47}],hand:[]}],777);const ids=Object.keys(S.units);Object.values(S.units).forEach(u=>u.deployed=true);S.terrain=[];const a=ids[0];
 S.units[a].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});return{S,ids}}
function place(S,fixed,mov,g){const mv=S.units[mov];let lo=1,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;mv.minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});const gp=Geo.gap(shapeOf(S,fixed,0),shapeOf(S,mov,0));if(gp<g)lo=x;else hi=x}const x=(lo+hi)/2;mv.minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI})}
const pan=(S,id,sup)=>{S.units[id].tokens.suppression=sup;return Mission.panicked(D,S.units[id],S)};
const thr=(S,id)=>{for(let s=0;s<=14;s++)if(pan(S,id,s))return s;return Infinity};
function T(msg,S,id,exp){const t=thr(S,id);tick('T');chk(msg+': umbral de Pánico '+exp+' (motor '+t+')',t===exp)}
{const{S,ids}=build([]);T('Stormtroopers (Coraje 1) solos',S,ids[0],2)}
{const{S,ids}=build([]);S.units[ids[0]].cbonus=1;T('Stormtroopers con cbonus +1',S,ids[0],4)}
for(const[g,e,nm] of [[17.9,6,'Iden Versio (Coraje 3) a 17.9"'],[18.2,2,'Iden Versio (Coraje 3) a 18.2"'],[6,6,'Iden a 6"']]){const{S,ids}=build([IDEN]);place(S,ids[0],ids[1],g);T('Stormtroopers con '+nm,S,ids[0],e)}
{const{S,ids}=build([IDEN]);place(S,ids[0],ids[1],6);T('Iden Versio (Commander) evaluado con su propio Coraje 3',S,ids[1],6)}
{const{S,ids}=build([GAG,IDEN]);place(S,ids[0],ids[1],6);place(S,ids[0],ids[2],8);T('Stormtroopers con Thrawn (3) e Iden (3): el mayor Coraje',S,ids[0],6)}
{const{S,ids}=build([VADER]);place(S,ids[0],ids[1],6);T('Stormtroopers con Vader (Coraje «-») a 6": nunca Pánico',S,ids[0],Infinity)}
{const{S,ids}=build([VADER]);place(S,ids[0],ids[1],18.2);T('Stormtroopers con Vader a 18.2" (fuera de Range 3)',S,ids[0],2)}
{const{S,ids}=build([VADER]);T('Vader mismo (Coraje «-»): nunca Pánico',S,ids[1],Infinity)}
{const{S,ids}=build([SCOUT]);place(S,ids[0],ids[1],4);T('Stormtroopers con Scout Troopers (no Commander) cerca',S,ids[0],2)}
{const{S,ids}=build([IDEN]);place(S,ids[0],ids[1],6);S.units[ids[1]].defeated=true;T('Stormtroopers con Iden derrotado',S,ids[0],2)}
{const{S,ids}=build([],0);const e=ids[ids.length-1];S.units[e].minis.forEach((m,i)=>{m.x=33+i*0.003;m.y=30;m.ang=0});T('Stormtroopers con Commander ENEMIGO (Bo-Katan, Coraje 3) a 3"',S,ids[0],2)}
chk('cobertura '+JSON.stringify(cnt),cnt.T===13);
console.log('ORÁCULO 595 (Pánico y Coraje de Commander): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Field Commander, Command Vehicle X, Inspiring Presence (Range 4), Disgraced, Self-Preservation, Imperial Remnant (Range 2), Ohnaka/Hondo, Daring Rescue, Tours (Feared Not Respected, Faltering Loyalty), efecto del Pánico en acciones (solo el umbral)');
