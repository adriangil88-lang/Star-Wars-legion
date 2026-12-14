// Auditoría: cada carta está en los ejércitos que le tocan (familia de cartas dup_of = facciones permitidas)
const fs=require('fs');const D=JSON.parse(fs.readFileSync(__dirname+'/../data/data.json'));const Army=require('./army.js');
let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FALLO',m)}};
const FAC={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const fam={};D.units.forEach(u=>{const m=u.dup_of==null?u.id:u.dup_of;if(FAC[u.faction])(fam[m]=fam[m]||new Set()).add(FAC[u.faction])});
for(const F of Object.values(FAC)){
 const pool=D.units.filter(u=>u.img&&u.dup_of==null&&!u.old&&(Army.facAllows(u,F)||Army.isMerc(u)&&Army.mercAllows(u,F)));
 for(const u of pool)ok((fam[u.id]||new Set()).has(F),`${u.name} «${u.title||''}» aparece en ${F} y su familia solo permite ${[...(fam[u.id]||[])]}`);
 for(const u of D.units.filter(u=>u.img&&u.dup_of==null&&!u.old&&fam[u.id]&&fam[u.id].has(F)))ok(pool.includes(u),`${u.name} falta en ${F}`);
}
const n=(a,t)=>D.units.find(u=>u.name===a&&(t===undefined||u.title===t)&&u.dup_of==null);
ok(!Army.facAllows(n('Gar Saxon','Militant Commander'),'Rebel')&&!Army.mercAllows(n('Gar Saxon','Militant Commander'),'Rebel'),'Gar Saxon no es de Alianza Rebelde');
ok(!Army.mercAllows(n('Black Sun Vigo'),'Rebel'),'Vigo no es de Rebeldes');ok(Army.mercAllows(n('Black Sun Vigo'),'Empire'),'Vigo sí es Imperio');
ok(Army.facAllows(n('R2-D2','Hero Of A Thousand Devices'),'Republic'),'R2-D2 también Republic');
console.log(bad?'FALLOS '+bad:'facs OK');process.exit(bad?1:0);
