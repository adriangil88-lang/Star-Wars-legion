// ORÁCULO 1045: puntos del ejército: validate().points = puntos de la unidad + suma de puntos de sus mejoras (dato `points`), sin Battle Force. Para TODAS las unidades legales (sin mejoras) y para cada mejora no retirada sobre un anfitrión legal (suma exacta); además 2 mejoras distintas a la vez suman ambas.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const facOf=x=>x.faction==='MERCENARY'?null:x.faction[0]+x.faction.slice(1).toLowerCase();
const pts=(h,ups)=>A.validate(D,{format:'standard',limit:3000,faction:facOf(D.units[h]),units:[{id:h,upgrades:ups}]}).points;
D.units.forEach((x,h)=>{if(!x||x.dup_of||!x.img||x.old||x.retired)return;chk('Unidad «'+x.name+'»'+(x.title?' ('+x.title+')':'')+': '+x.points+' pts',pts(h,[])===x.points)});
const hostFor=i=>{for(let h=0;h<D.units.length;h++){const x=D.units[h];if(!x||x.dup_of||!x.img||x.old||x.retired)continue;const e=(A.validate(D,{format:'standard',limit:3000,faction:facOf(x),units:[{id:h,upgrades:[i]}]}).errors||[]);if(!e.some(z=>/no permitida|retirada|ranura|inexistente|restr/i.test(z)))return h}return null};
let n=0,two=0;const hosts={};
D.upgrades.forEach((u,i)=>{if(!u||u.retired)return;const h=hostFor(i);if(h===null)return;n++;(hosts[h]=hosts[h]||[]).push(i);
 chk('«'+u.name+'» sobre '+D.units[h].name+': '+D.units[h].points+'+'+u.points,pts(h,[i])===D.units[h].points+u.points)});
Object.keys(hosts).forEach(h=>{const l=hosts[h];if(l.length<2)return;for(let a=0;a<l.length-1&&a<4;a++){const i=l[a],j=l[a+1];if(D.upgrades[i].type===D.upgrades[j].type&&D.units[h].upgrades&&(D.units[h].upgrades[D.upgrades[i].type]||0)<2)continue;
 const e=A.validate(D,{format:'standard',limit:3000,faction:facOf(D.units[h]),units:[{id:+h,upgrades:[i,j]}]});if((e.errors||[]).some(z=>/no permitida|ranura|restr/i.test(z)))continue;two++;chk('«'+D.upgrades[i].name+'» + «'+D.upgrades[j].name+'» sobre '+D.units[h].name,e.points===D.units[h].points+D.upgrades[i].points+D.upgrades[j].points)}});
console.log('ORÁCULO 1045 (puntos de ejército): '+nchk+' comprobaciones ('+n+' mejoras, '+two+' pares)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
