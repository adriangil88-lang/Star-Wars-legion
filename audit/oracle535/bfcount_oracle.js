// ORÁCULO 535: topes por unidad dentro de una Battle Force (data.battleforces[].units_en[].min/max) y reglas de Imperial Remnant (rules_fr: «Max 1 exemplaire de chaque unité M tant qu'un de chacune n'est pas pris. Pas de détachements.») en Army.validate. Esperado desde data, no desde army.js. Solo se miran mensajes de la BF (no rangos).
// C1 n=max+1 copias → «máximo max en la Battle Force»; C2 n=max → sin ese error; C3 entrada con min: army sin ella → «mínimo min»; C4 n=min → sin «mínimo»; R1 Remnant con unidad Detachment → «destacamento»; R2 Remnant con 2×Stormtroopers sin tener uno de cada → «máximo 1»; R3 con uno de cada (Stormtroopers, Shoretroopers, Scout Troopers, Imperial Death Troopers) + 2º Stormtroopers → sin «máximo 1».
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%7===0)ok=!ok;if(!ok)viol.push(m)};
const FM={'Republique':'Republic','Empire':'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist'};
const idOf=(x,F)=>{const m=D.units.map((u,i)=>({u,i})).filter(y=>y.u.name===x.name&&(!x.title||y.u.title===x.title)&&!y.u.retired);const f=m.filter(y=>y.u.faction.toUpperCase()===F.toUpperCase());return (f.length?f:m)[0]};
const V=(bf,F,ids)=>Army.validate(D,{faction:F,battleForce:bf.id,format:'standard',units:ids.map(id=>({id}))});
for(const bf of D.battleforces){if(!bf.units_en||!FM[bf.faction]||['custclone','mando'].includes(bf.id))continue;const F=FM[bf.faction];
 for(const k in bf.units_en)for(const x of bf.units_en[k]){const y=idOf(x,F);if(!y||y.u.bul||(y.u.kw||[]).some(z=>/Detachment/.test(z)))continue;const tag=bf.id+'/'+x.name;const mx=r=>r.errors.filter(e=>e.includes(x.name)&&/máximo \d+ en la Battle Force/.test(e));const mn=r=>r.errors.filter(e=>e.includes(x.name)&&/mínimo \d+ en la Battle Force/.test(e));
  if(x.max!==undefined){const over=V(bf,F,Array(x.max+1).fill(y.i));cnt.C1=(cnt.C1||0)+1;chk('C1 '+tag+': '+(x.max+1)+' copias (máx '+x.max+') debe dar error: '+JSON.stringify(over.errors).slice(0,100),mx(over).length>0);
   const at=V(bf,F,Array(x.max).fill(y.i));cnt.C2=(cnt.C2||0)+1;chk('C2 '+tag+': '+x.max+' copias no debe dar error de máximo: '+JSON.stringify(mx(at)),mx(at).length===0)}
  if(x.min){const none=V(bf,F,[]);const other=D.units.findIndex(u=>u.name==='Stormtroopers'&&false);cnt.C3=(cnt.C3||0)+1;
   // sin la unidad (ejército con otra unidad cualquiera de la BF para que no sea vacío)
   const oth=bf.units_en.corps.map(z=>idOf(z,F)).find(z=>z&&z.u.name!==x.name);const r0=V(bf,F,oth?[oth.i]:[]);chk('C3 '+tag+': sin la unidad (mín '+x.min+') debe dar error',mn(r0).length>0);
   const r1=V(bf,F,Array(x.min).fill(y.i));cnt.C4=(cnt.C4||0)+1;chk('C4 '+tag+': '+x.min+' copias no debe dar error de mínimo: '+JSON.stringify(mn(r1)),mn(r1).length===0)}}}
{const bf=D.battleforces.find(b=>b.id==='remnant');const F='Empire';const id=n=>D.units.findIndex(u=>u.name===n&&u.faction==='EMPIRE'&&!u.retired);const st=id('Stormtroopers'),sh=id('Shoretroopers'),sc=id('Scout Troopers'),dt=id('Imperial Death Troopers'),df=id('DF-90 Mortar Trooper');
 const mx1=r=>r.errors.some(e=>/Imperial Remnant: máximo 1/.test(e));
 const r1=V(bf,F,[sh,df]);cnt.R1=1;chk('R1 Remnant con DF-90 Mortar Trooper (Detachment) debe dar error de destacamentos: '+JSON.stringify(r1.errors).slice(0,140),r1.errors.some(e=>/destacamento/i.test(e)&&/Remnant/.test(e)));
 const r2=V(bf,F,[st,st]);cnt.R2=1;chk('R2 Remnant 2×Stormtroopers sin tener uno de cada → «máximo 1»',mx1(r2));
 const r3=V(bf,F,[st,sh,sc,dt,st]);cnt.R3=1;chk('R3 Remnant uno de cada + 2º Stormtroopers no debe dar «máximo 1»: '+JSON.stringify(r3.errors).slice(0,120),!mx1(r3));
 const r4=V(bf,F,[sh,sh,sc]);cnt.R4=1;chk('R4 Remnant 2×Shoretroopers sin Stormtroopers → «máximo 1»',mx1(r4))}
chk('cobertura C1 '+(cnt.C1||0)+' C3 '+(cnt.C3||0),(cnt.C1||0)>=12&&(cnt.C3||0)>=2);
console.log('ORÁCULO 535 (topes por unidad en Battle Force + reglas Remnant): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: unidades con Detachment (BX-Series Droid Commandos, Rebel Commandos) excluidas de C1/C2: ¿el destacamento cuenta al máx de la BF?; mando (Initiates/Children of the Watch), custclone (Jedi Knight General min/max), unidades únicas (bul) excluidas; Remnant: reglas de juego (Autónomo, pánico) no son de construcción; Blizzard «Operations Commander» prohibido y Probe Droid sin Detachment');
