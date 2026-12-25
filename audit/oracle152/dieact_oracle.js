// Oráculo 152 (independiente): acciones de mejora con DADO (Hunter, Rebel Marksman, Stormtrooper Marksman, Din's Amban Rifle): UPACT (código) vs texto.
//  Del texto se extrae: color del dado («roll 1 red/black attack die»), resultados que hieren («If the result is a crit or hit/surge…»), Heridas («suffers N Wound») y Supresión («gains N Suppression»).
//  Se comparan con die/on/wound/supp de la entrada UPACT (leída del código) y se calcula con las caras oficiales (rojo 5 hit/1 crit/1 surge/1 blank; negro 3/1/1/3) la probabilidad de herir
//  que el texto implica; además se calcula con la proporción de caras de `Dice.ATK` del motor y se exige igualdad exacta (las tiradas reales las cubren los oráculos estadísticos 88-92).
// Mutaciones: MUT=color (cambia el color esperado), res (cambia un resultado).
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const src=fs.readFileSync(J+'state.js','utf8');const Dice=require(J+'dice.js');
const V={};const viol=(id,m)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;if(V[id].ej.length<20)V[id].ej.push(m.slice(0,240))};
const FACE={red:{hit:5,crit:1,surge:1,blank:1},black:{hit:3,crit:1,surge:1,blank:3},white:{hit:1,crit:1,surge:1,blank:5}};
const a=src.indexOf('const UPACT={'),b=src.indexOf('\n};',a);const body=src.slice(a,b);
const ent={};for(const l of body.split('\n')){const m=/^\s*'((?:[^'\\]|\\.)+)':\{(.*)\}/.exec(l);if(m&&/ef:'die'/.test(m[2]))ent[m[1].replace(/\\'/g,"'")]=m[2]}
let N=0;const unv=[];
let rs=99;const rnd=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296};
for(const nm in ent){const def=ent[nm];const up=D.upgrades.find(u=>u.name===nm&&!u.retired);if(!up){unv.push(nm+': sin mejora homónima');continue}
 const T=up.txt.replace(/\s+/g,' ');const col=/roll 1 (red|black|white) attack die/i.exec(T);const rr=/(?:result is a|On a) ((?:crit|hit|surge)(?: or (?:crit|hit|surge))?)/i.exec(T);
 if(!col||!rr){unv.push(nm+': texto no analizable');continue}
 N++;let ecol=col[1].toLowerCase();const eres=rr[1].toLowerCase().split(' or ').sort();
 const ucol=(/die:'(\w+)'/.exec(def)||[])[1];const ures=((/on:\[([^\]]*)\]/.exec(def)||[])[1]||'').replace(/'/g,'').split(',').map(s=>s.trim()).sort();
 let c2=ecol;if(process.env.MUT==='color'&&nm==='Hunter')c2='red';let r2=eres.slice();if(process.env.MUT==='res'&&nm==='Rebel Marksman')r2=['hit'];
 if(ucol!==c2)viol('COLOR',nm+': motor '+ucol+' texto '+ecol);
 if(ures.join()!==r2.join())viol('RES',nm+': motor ['+ures+'] texto ['+r2+']');
 const w=/suffers (\d+) Wound/i.exec(T),s=/gains (\d+) Suppression/i.exec(T);const uw=+((/wound:(\d)/.exec(def)||[])[1]||0),us=+((/supp:(\d)/.exec(def)||[])[1]||0);
 if(w&&+w[1]!==uw)viol('WOUND',nm+': motor '+uw+' texto '+w[1]);if(s&&+s[1]!==us)viol('SUPP',nm+': motor '+us+' texto '+s[1]);if(!s&&us)viol('SUPP',nm+': motor da Supresión que el texto no cita');
 // probabilidad esperada vs tirada del motor
 const F=FACE[ecol],tot=Object.values(F).reduce((x,y)=>x+y,0);const p=eres.reduce((x,k)=>x+F[k],0)/tot;
 const eng=Dice.ATK[ucol]||[];const pe=eng.filter(f=>ures.includes(f)).length/(eng.length||1);if(Math.abs(pe-p)>1e-9)viol('PROB',nm+': caras del motor '+pe.toFixed(4)+' vs oficial '+p.toFixed(4));}
const ks=Object.keys(V);
console.log('ORÁCULO 152 (acciones de mejora con dado): '+Object.keys(ent).length+' entradas UPACT con dado, '+N+' contrastadas con el texto');
if(ks.length){console.log('VIOLACIONES '+ks.reduce((a,k)=>a+V[k].n,0));ks.forEach(k=>{console.log(' ['+k+'] '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))})}else console.log('SIN VIOLACIONES');
const u=[...new Set(unv)];console.log('UNVERIFIED: '+u.length);if(process.env.LIST)u.forEach(x=>console.log('  - '+x));
