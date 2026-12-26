// ORÁCULO 378: Custom Clone Battalion construcción de ejército (DOC61 p.7-8, imagen): Reinforced (+1 icono Personnel a Trooper Corps; +1 SF y +1 Operative adicionales), unidades añadidas por rasgo (Assault: ARC Troopers; Garrison: ARF; Scout: LAAT/BARC; Armored Support: Saber; Elite Repulsor Crews: LAAT/BARC; Forward Observers: ARF; Hand Picked: Clone Commandos; Superior ARC: ARC Troopers), General obligatorio 1, límites de rango.
global.window=global;const D=require('../../data/data.json'),A=require('../../js/army.js');
let seed=+(process.env.SEED||378)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);const pick=a=>a[Math.floor(r()*a.length)];
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%19===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const idx=(nm,rk)=>D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===nm&&(!rk||u.rank===rk)&&u.dup_of==null&&!u.retired&&u.img).map(([,i])=>i)[0];
const JKG=idx('Jedi Knight General'),CORPS=[idx('Clone Trooper Infantry'),idx('Clone Trooper Marksmen')];
const JK=idx('Jedi Knight','Operative'),ARC_SF=idx('Arc Troopers','Special Forces'),ARF=idx('ARF Troopers'),CMD=idx('Clone Commandos');
const BAT=['Assault','Garrison','Scout'],JED=['Decisive','Patient','Wise'],VET=['Armored Support','Elite Repulsor Crews','Forward Observers','Hand Picked','Reinforced','Superior ARC Training'];
const val=(traits,units)=>A.validate(D,{faction:'Republic',battleForce:'custclone',format:'standard',limit:2000,units:units.map(u=>typeof u==='number'?{id:u,upgrades:[]}:u),traits}).errors||[];
const base=(extra)=>[JKG,CORPS[0],CORPS[0],CORPS[1]].concat(extra||[]);
// Reinforced: Operative extra
for(let it=0;it<30;it++){const traits={bat:pick(BAT),jedi:pick(JED),vet:pick(VET)};const rein=traits.vet==='Reinforced';
 for(const nOp of [2,3,4]){const errs=val(traits,base(Array(nOp).fill(JK))).join('|');const bad=/Operative/i.test(errs)&&/(m[aá]x|hasta|l[ií]mite|solo|más de|\d)/i.test(errs);
  const exp=nOp>(rein?3:2);ok(bad===exp,`${nOp} Operative ${traits.vet}: err=${bad} esp ${exp} :: ${errs.slice(0,200)}`)}
 // Special Forces: ARC Troopers SF permitido si el rasgo lo añade
 const arcOk=traits.bat==='Assault'||traits.vet==='Superior ARC Training';const e1=val(traits,base([ARC_SF])).join('|');
 ok(/Arc Troopers.*(no permitid|no est[aá])|no permitid.*Arc/i.test(e1)===!arcOk,`ARC SF permitido ${arcOk} bat ${traits.bat} vet ${traits.vet} :: ${e1.slice(0,160)}`);
 const arfOk=traits.bat==='Garrison'||traits.vet==='Forward Observers';const e2=val(traits,base([ARF])).join('|');
 ok(/ARF.*(no permitid|no est[aá])|no permitid.*ARF/i.test(e2)===!arfOk,`ARF permitido ${arfOk} :: ${e2.slice(0,160)}`);
 const cmdOk=traits.vet==='Hand Picked';const e3=val(traits,base([CMD])).join('|');
 ok(/Commandos.*(no permitid|no est[aá])|no permitid.*Commandos/i.test(e3)===!cmdOk,`Clone Commandos permitido ${cmdOk} :: ${e3.slice(0,160)}`);
 // Jedi Knight General obligatorio
 const e4=val(traits,[CORPS[0],CORPS[0],CORPS[1]]).join('|');ok(/Jedi Knight General|Comandante|Commander/i.test(e4),'falta el General: error');
}
// Reinforced: +1 icono Personnel a Trooper Corps
{const plain=D.upgrades.map((x,i)=>[x,i]).filter(([x])=>x.type==='Personnel'&&!x.retired&&!/^•/.test(x.name)&&!x.bul&&!/upgrade (icon|slot)|even if they do not/i.test(x.txt||''));
 for(const cid of CORPS){const u=D.units[cid];const printed=(u.upgrades||{}).Personnel||0;const cand=plain.filter(([x])=>A.upgradeAllowed(x,u,false,[],null,null));
  for(const vet of VET)for(let nUp=Math.max(0,printed-1);nUp<=Math.min(cand.length,printed+2);nUp++){if(nUp<1)continue;const ups=cand.slice(0,nUp).map(x=>x[1]);
   const errs=val({bat:'Scout',jedi:'Wise',vet},[JKG,{id:cid,upgrades:ups},CORPS[0],CORPS[1]]).join('|');const bad=/ranuras Personnel \d+\/\d+/.test(errs);
   ok(bad===(nUp>printed+(vet==='Reinforced'?1:0)),`${u.name} Personnel ${nUp}/${printed} ${vet} err=${bad} :: ${errs.slice(0,120)}`)}}}
console.log(`ORÁCULO 378 (Custom Clone construcción) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 2');
