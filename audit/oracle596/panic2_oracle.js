// ORÁCULO 596: Pánico, variantes de Coraje prestado: Field Commander (Cassian con Commander token da Coraje 2 a su ejército a Range 3; sin token nada), Command Vehicle X (Grievous, Coraje «-», da Coraje 2 por 'Command Vehicle 2' a Separatistas), Inspiring Presence (mejora: Range 4 = 24"), Disgraced (kwAdd: Range 2 = 12"), Imperial Remnant (BF: Range 2), Self-Preservation (Black Sun Enforcers solo toman Coraje de Commander de su misma Afiliación: Black Sun Vigo sí, Iden Versio no).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Geo=require(J+'geometry.js'),Mission=require(J+'mission.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
let BASE=103;const ST=103,IDEN=64,VADER=74,SCOUT=72,GAG=86;
const shapeOf=(S,id,i)=>{const u=S.units[id],m=u.minis[i];return Geo.baseShape(Geo.baseKey(D.units[u.def]),m.x,m.y,m.ang)};
function build(others,enemy,f0){const S=E.newGame(D,[{faction:f0||'Empire',units:[{id:BASE}].concat(others.map(o=>({id:o}))),hand:[]},{faction:'Rebel',units:enemy!==undefined?[{id:enemy}]:[{id:47}],hand:[]}],777);const ids=Object.keys(S.units);Object.values(S.units).forEach(u=>u.deployed=true);S.terrain=[];const a=ids[0];
 S.units[a].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});return{S,ids}}
function place(S,fixed,mov,g){const mv=S.units[mov];let lo=1,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;mv.minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});const gp=Geo.gap(shapeOf(S,fixed,0),shapeOf(S,mov,0));if(gp<g)lo=x;else hi=x}const x=(lo+hi)/2;mv.minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI})}
const pan=(S,id,sup)=>{S.units[id].tokens.suppression=sup;return Mission.panicked(D,S.units[id],S)};
const thr=(S,id)=>{for(let s=0;s<=14;s++)if(pan(S,id,s))return s;return Infinity};
function T(msg,S,id,exp){const t=thr(S,id);tick('T');chk(msg+': umbral de Pánico '+exp+' (motor '+t+')',t===exp)}
const thrN=(S,id)=>thr(S,id);
// Field Commander
BASE=47;for(const[tok,e,nm] of [[true,4,'con Commander token'],[false,2,'sin token']]){const{S,ids}=build([44],undefined,'Rebel');place(S,ids[0],ids[1],8);S.units[ids[1]].cmdTok=tok;T('Rebel Troopers (Coraje 1) con Cassian (Field Commander) a 8" '+nm,S,ids[0],e)}
{const{S,ids}=build([44],undefined,'Rebel');place(S,ids[0],ids[1],18.5);S.units[ids[1]].cmdTok=true;T('Rebel Troopers con Cassian (token) a 18.5" (fuera de Range 3)',S,ids[0],2)}
// Command Vehicle
BASE=182;{const{S,ids}=build([186],undefined,'Separatist');place(S,ids[0],ids[1],8);T('B1 Battle Droids (Coraje 1) con Grievous (Command Vehicle 2, Coraje «-») a 8"',S,ids[0],4)}
{const{S,ids}=build([186],undefined,'Separatist');place(S,ids[0],ids[1],20);T('B1 con Grievous a 20" (fuera)',S,ids[0],2)}
// Inspiring Presence, Disgraced, Remnant (Iden Coraje 3)
BASE=103;const IP=D.upgrades.findIndex(x=>x.name==='Inspiring Presence');
for(const[g,withUp,e] of [[22,true,6],[22,false,2],[24.5,true,2]]){const{S,ids}=build([IDEN]);place(S,ids[0],ids[1],g);if(withUp)S.units[ids[1]].upgrades=[IP];T('Stormtroopers con Iden a '+g+'" '+(withUp?'con':'sin')+' Inspiring Presence',S,ids[0],e)}
for(const[g,e] of [[11,6],[13,2]]){const{S,ids}=build([IDEN]);place(S,ids[0],ids[1],g);S.units[ids[1]].kwAdd=['Disgraced'];T('Stormtroopers con Iden Disgraced a '+g+'"',S,ids[0],e)}
for(const[g,e] of [[11,6],[13,2]]){const{S,ids}=build([IDEN]);place(S,ids[0],ids[1],g);S.players[S.units[ids[0]].owner].bf='remnant';T('Imperial Remnant: Stormtroopers con Iden a '+g+'"',S,ids[0],e)}
// Self-Preservation
BASE=102;{const{S,ids}=build([62]);place(S,ids[0],ids[1],6);T('Black Sun Enforcers (Self-Preservation, Coraje 1) con Black Sun Vigo (misma Afiliación, Coraje 2)',S,ids[0],4)}
{const{S,ids}=build([IDEN]);place(S,ids[0],ids[1],6);T('Black Sun Enforcers con Iden Versio (otra Afiliación): sin efecto',S,ids[0],2)}
chk('cobertura '+JSON.stringify(cnt),cnt.T===14);
console.log('ORÁCULO 596 (Pánico: Field Commander, Command Vehicle, Inspiring Presence, Disgraced, Remnant, Self-Preservation): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Daring Rescue, Tours (Feared Not Respected, Faltering Loyalty, Self-Serving), Ohnaka/Hondo, Gang Boss/Command Vehicle con afiliación distinta, Field Commander de Marquand/Paz, Irregulars (sin Coraje prestado), efectos del Pánico en acciones');
