// ORÁCULO 467: COMMAND VEHICLE X (Jedi Knight/Obi-Wan Repulsor, General Grievous) — Coraje para Pánico (FAQ).
//  «Cuando una unidad aliada a Range 3 de una unidad con Command Vehicle X comprueba Pánico, si ambas tienen la misma Afiliación o Facción, la unidad aliada trata a la unidad con Command Vehicle X como Commander con Coraje X.»
//  V1 cerca (≤18") y misma Facción/Afiliación → Coraje = max(base, X); V2 lejos (>18") → base; V3 distinta Facción y Afiliación → sigue siendo Commander con Coraje nulo (p.24: nunca Pánico); V4 con dos CV usa el mayor; V5 nunca baja del Coraje base (max);
//  V6 enemigos no cuentan; V7 unidad derrotada no cuenta.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%7===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),Mi=require(R0+'js/mission.js');
const U1=(n,f,type)=>{const c=D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());const p=(type&&c.find(([u])=>u.type===type))||c[0];return p?p[1]:-1};
const jk=U1('Jedi Knight','Republic','Repulsor Vehicle'),ob=U1('Obi-Wan Kenobi','Republic','Repulsor Vehicle'),gr=U1('General Grievous','Separatist','Ground Vehicle');
const clone=U1('Phase I Clone Troopers','Republic'),b1=U1('B1 Battle Droids','Separatist'),rt=U1('Rebel Troopers','Rebel'),st=U1('Stormtroopers','Empire');
chk('unidades existen',[jk,ob,gr,clone,b1,rt,st].every(x=>x>=0));
const kwX=i=>{const m=(D.units[i].kw||[]).map(k=>/^Command Vehicle (\d+)/.exec(k)).find(Boolean);return m?+m[1]:0};
chk('X: Jedi Knight 2, Obi-Wan 3, Grievous 2',kwX(jk)===2&&kwX(ob)===3&&kwX(gr)===2);
function cour(target,tf,others){ // others: [[defId,faction,x,owner,defeated]]
 const specs=[{faction:tf,units:[{id:target}].concat(others.filter(o=>o[3]===0).map(o=>({id:o[0]}))),hand:[]},{faction:'Empire',units:[{id:st}].concat(others.filter(o=>o[3]===1).map(o=>({id:o[0]}))),hand:[]}];
 const S=E.newGame(D,specs,4);S.pend=[];const ids0=S.players[0].units,ids1=S.players[1].units;const T=S.units[ids0[0]];
 const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x;m.y=y+i*2;m.dead=false;m.ang=0})};place(T,10,10);place(S.units[ids1[0]],40,30);
 let a=1,b=1;others.forEach(o=>{const id=o[3]===0?ids0[a++]:ids1[b++];place(S.units[id],o[2],10);if(o[4])S.units[id].defeated=true});
 return Mi.panicCourage(D,T,S)}
const base=(t,f)=>cour(t,f,[]);
const bC=base(clone,'Republic'),bB=base(b1,'Separatist');
chk('base: Clone Troopers coraje numérico ('+bC+')',typeof bC==='number');
const exp=(b,x)=>Math.max(b,x);
const T=[['Clone + Jedi Knight cerca (2)',clone,'Republic',[[jk,'Republic',16,0]],exp(bC,2)],
 ['Clone + Obi-Wan cerca (3)',clone,'Republic',[[ob,'Republic',16,0]],exp(bC,3)],
 ['Clone + Jedi Knight lejos (>18")',clone,'Republic',[[jk,'Republic',40,0]],bC],
 ['Clone + Jedi Knight justo a Range 3 (borde ~17")',clone,'Republic',[[jk,'Republic',20,0]],exp(bC,2)],
 ['Clone + Jedi Knight + Obi-Wan → mayor (3)',clone,'Republic',[[jk,'Republic',16,0],[ob,'Republic',18,0]],exp(bC,3)],
 ['Clone + Jedi Knight ENEMIGO cerca',clone,'Republic',[[jk,'Republic',16,1]],bC],
 ['Clone + Jedi Knight derrotado',clone,'Republic',[[jk,'Republic',16,0,true]],bC],
 ['B1 + Grievous cerca (2) misma Facción',b1,'Separatist',[[gr,'Separatist',16,0]],exp(bB,2)],
 ['Rebel Troopers + Jedi Knight (otra Facción: Commander con Coraje nulo → nunca Pánico, p.24)',rt,'Rebel',[[jk,'Republic',16,0]],Infinity]];
for(const [l,t,f,o,e] of T){const c=cour(t,f,o);chk(l+': coraje '+e+' ('+c+')',c===e)}
console.log('ORÁCULO 467 (Command Vehicle X: Coraje de Commander para Pánico) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (Gang Boss/Raiders exclusiones; distinción Afiliación vs Facción con Command Vehicle de otra Facción pero misma Afiliación; el chequeo de Pánico en sí no se simula)');
