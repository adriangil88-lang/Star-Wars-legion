// Oráculo 153 (independiente): PIPS DE MANO («When building a command hand, treat this card as though it has N pips», reglamento: la mano lleva 2 cartas de 1, 2 y 3 pips + Standing Orders).
//  HP   : handPip de cada carta == N del texto (y sin frase => sin handPip o igual al pip impreso).
//  RANGE: handPip ∈ {1,2,3}; el pip impreso de una carta con frase puede ser 0..4 (p. ej. 4 en Insolence?! We are Pirates!).
//  PRIO : la prioridad (decidePriority) usa el pip IMPRESO, nunca el de mano: ningún acceso a handPip en state.js; sí lo usan ai.js, play.js y el generador de manos.
//  HAND : con las 3 cubetas, ninguna carta sin frase pero con pip 4/0 entra a la mano (solo Standing Orders, pip 4, es automática).
// Mutaciones: MUT=hp (cambia un handPip), prio (simula acceso a handPip en state.js).
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const V={};const viol=(id,m)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;if(V[id].ej.length<20)V[id].ej.push(m.slice(0,220))};
const W={one:1,two:2,three:3};let N=0;
for(const c of D.commands){if(c.retired)continue;const T=(c.txt||'').replace(/\s+/g,' ');
 const m=/treat this card as though it has (\d) pips?/i.exec(T);N++;
 let hp=c.handPip;if(process.env.MUT==='hp'&&c.name==='At Last')hp=2;
 if(m){if(hp!==+m[1])viol('HP',c.name+': handPip '+hp+' texto '+m[1])}
 else if(hp!=null&&hp!==c.pip)viol('HP',c.name+': handPip '+hp+' sin frase en el texto (pip '+c.pip+')');
 const eff=hp||c.pip;if(!/^Standing Orders/.test(c.name)&&![1,2,3].includes(eff)&&c.fx!==false&&!(c.pip===0||c.pip===4&&!m))viol('RANGE',c.name+': pip efectivo '+eff+' fuera de 1-3');
 if(c.pip===4&&!m&&!/^Standing Orders/.test(c.name))viol('HAND',c.name+': pip impreso 4 sin frase de mano: no puede entrar en una mano de 2/2/2');
 if(c.pip===0&&!m)viol('HAND',c.name+': pip impreso 0 sin frase de mano')}
let st=fs.readFileSync(J+'state.js','utf8');if(process.env.MUT==='prio')st+='\nconst x=D.commands[0].handPip;';
if(/handPip/.test(st))viol('PRIO','state.js usa handPip (la prioridad debe usar el pip impreso)');
for(const f of ['ai.js','play.js'])if(!/handPip/.test(fs.readFileSync(J+f,'utf8')))viol('PRIO',f+' no usa handPip al construir la mano');
const ks=Object.keys(V);
console.log('ORÁCULO 153 (pips de mano): '+N+' cartas');
if(ks.length){console.log('VIOLACIONES '+ks.reduce((a,k)=>a+V[k].n,0));ks.forEach(k=>{console.log(' ['+k+'] '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))})}else console.log('SIN VIOLACIONES');
console.log('UNVERIFIED: 1');if(process.env.LIST)console.log('  - cartas con otros efectos de pip (Uplink, Change of Plans) los cubren los oráculos 29 (timing) y 54');
