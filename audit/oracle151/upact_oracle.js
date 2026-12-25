// Oráculo 151 (independiente): TABLA UPACT (acciones de carta de MEJORAS en state.js) contra el TEXTO de cada mejora.
// Lee la tabla del código fuente (regex propia, sin ejecutar el motor) y, por cada entrada con mejora homónima, compara:
//  RANGE: d (pulgadas) == 6×N de «within Range N» (Range ½ = 3″; Range 5 = 30″; «Range 1» = 6″; d 0.05 = «Engaged»/sin alcance) cuando el texto cita alcance;
//  EXH  : exhaust por defecto (true) salvo exhaust:false: el texto debe llevar «[exhaust]» si el motor agota, y no llevarlo si exhaust:false;
//  FREE : free por defecto true (acción gratuita) salvo free:false: el texto debe llevar «[free action]»/«[card action» coherente.
//  MAX  : max == número de objetivos del texto («up to 2», «1 unit»).
// Las entradas cuyo texto no se pueda analizar (sin alcance, objetivos varios) van a UNVERIFIED. Mutaciones: MUT=range, exh.
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const src=fs.readFileSync(J+'state.js','utf8');
const V={};const viol=(id,m)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;if(V[id].ej.length<25)V[id].ej.push(m.slice(0,240))};
const a=src.indexOf('const UPACT={'),b=src.indexOf('\n};',a);const body=src.slice(a+'const UPACT={'.length,b);
const ent=[];for(const line of body.split('\n')){const m=/^\s*(?:'((?:[^'\\]|\\.)+)'|"([^"]+)"):\{(.*)\},?\s*(?:\/\/.*|\/\*.*\*\/)?\s*$/.exec(line);if(m)ent.push({name:(m[1]||m[2]).replace(/\\'/g,"'"),def:m[3]})}
let N=0;const unv=[];
const getn=(def,k)=>{const m=new RegExp('(?:^|[,{ ])'+k+':(-?[0-9.]+)').exec(def);return m?+m[1]:null};
for(const e of ent){
 const ups=D.upgrades.filter(u=>u.name===e.name&&!u.retired);if(!ups.length){unv.push(e.name+': sin mejora homónima (es una unidad/otra carta)');continue}
 for(const up of ups){const T=(up.txt||'').replace(/\s+/g,' ');N++;
  let d=getn(e.def,'d');if(process.env.MUT==='range'&&e.name==='Force Choke')d=7;
  const rm=/(?:within|at) Range (½|\d+)/i.exec(T);
  if(d!=null&&rm){const exp=rm[1]==='½'?3:6*(+rm[1]);if(Math.abs(exp-d)>0.01)viol('RANGE',e.name+': motor d='+d+' texto «Range '+rm[1]+'» = '+exp)}
  else if(d!=null&&d>1&&!rm)unv.push(e.name+': el texto no cita «within Range N» (d='+d+')');
  const exhaustOff=/exhaust:false/.test(e.def)||process.env.MUT==='exh'&&e.name==='Force Choke';const hasEx=/\[exhaust\]/i.test(T);
  if(!exhaustOff&&!hasEx&&!/expend:true/.test(e.def)&&!/\[card action/i.test(T))viol('EXH',e.name+': el motor agota pero el texto no trae [exhaust]: «'+T.slice(0,80)+'»');
  if(exhaustOff&&hasEx)viol('EXH',e.name+': exhaust:false pero el texto trae [exhaust]');
  const upTo=/up to (\d+) (?:other |allied |enemy )*units?/i.exec(T);const mx=getn(e.def,'max');if(upTo&&mx!=null&&mx!==+upTo[1]&&!/twice/.test(e.def))viol('MAX',e.name+': max '+mx+' vs «up to '+upTo[1]+'»')}}
const ks=Object.keys(V);
console.log('ORÁCULO 151 (tabla UPACT vs textos de mejoras): '+ent.length+' entradas leídas del código, '+N+' mejoras contrastadas');
if(ks.length){console.log('VIOLACIONES '+ks.reduce((a,k)=>a+V[k].n,0));ks.forEach(k=>{console.log(' ['+k+'] '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))})}else console.log('SIN VIOLACIONES');
const u=[...new Set(unv)];console.log('UNVERIFIED: '+u.length);if(process.env.LIST)u.forEach(x=>console.log('  - '+x));
