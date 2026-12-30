// ORÁCULO 1018: Comms Technician (Rebel / Imperial): «+1 icono Comms; debe equipar al menos 1 Comms» — validación de ejército.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const upI=n=>D.upgrades.findIndex(u=>u.name===n&&!u.retired);
const comms=D.upgrades.map((u,i)=>[u,i]).filter(([u,i])=>u&&u.type==='Comms'&&!u.retired&&!/upgrade (icon|slot)|Only\./.test(u.txt||'')&&!u.bul&&(u.restr===undefined||!Object.keys(u.restr||{}).length));
for(const [tech,fac,unitName,fc] of [['Rebel Comms Technician','Rebel','Rebel Troopers','Rebel'],['Imperial Comms Technician','Empire','Stormtroopers','Empire']]){
 const ti=upI(tech);const uid=D.units.findIndex(u=>u.name===unitName&&u.rank==='Corps'&&!u.dup_of&&u.img);
 const base=ups=>A.validate(D,{format:'standard',limit:2000,faction:fc,units:[{id:uid,upgrades:ups}]}).errors||[];
 const e0=base([ti]);chk(tech+' sin Comms: error «debe equipar al menos 1 mejora Comms» ('+e0.join('|').slice(0,90)+')',e0.some(e=>/debe equipar al menos 1 mejora Comms/.test(e)));
 let ok=false,eMsg='';for(const [u,i] of comms){const e=base([ti,i]);if(!e.some(x=>/debe equipar|ranuras/.test(x))&&!e.some(x=>/no permitida/.test(x))){ok=true;break}eMsg=e.join('|').slice(0,90)}
 chk(tech+' con 1 Comms válida: acepta (la ranura extra del icono) '+eMsg,ok)}
console.log('ORÁCULO 1018 (Comms Technician): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
