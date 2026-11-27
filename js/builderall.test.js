// Constructor exhaustivo: para cada unidad y cada mejora que el constructor ofrece en sus ranuras, el validador no debe rechazarla por restricción ni por ranura
const D=require('../data/data.json'),A=require('./army.js');let n=0,bad=[],per=0;
D.units.forEach((u,id)=>{if(u.retired||!u.img||u.dup_of)return;
 for(const type of Object.keys(u.upgrades||{})){if(!(u.upgrades[type]>0))continue;
  D.upgrades.forEach((x,i)=>{if(x.type!==type||x.retired)return;let ok;try{ok=A.upgradeAllowed(x,u)}catch(e){bad.push('EXC '+u.name+' '+x.name+' '+e.message);return}
   if(!ok)return;n++;
   let r;try{r=A.validate(D,{format:'standard',faction:u.faction,units:[{id,upgrades:[i]}]})}catch(e){bad.push('EXC validate '+u.name+' '+x.name+' '+e.message);return}
   const m=r.errors.filter(s=>s.includes(u.name+': «'+x.name+'»')||s.includes(u.name+': ranuras')||s.includes('mejora repetida'));
   if(m.length)bad.push(u.name+' + '+x.name+': '+m[0])})}});
console.log('combinaciones unidad×mejora ofrecidas:',n,'rechazadas:',bad.length);bad.slice(0,40).forEach(s=>console.log(' ',s));process.exit(bad.length?1:0);
