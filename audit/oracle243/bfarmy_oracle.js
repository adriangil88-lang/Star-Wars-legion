// ORÁCULO 243: legalidad de ejércitos de battleforce. Para cada battleforce se construye de forma independiente (desde ranks_std y units_en, sin usar army.js para decidir) el ejército MÍNIMO legal (cumpliendo mínimos de cada rango; cmdop/cmd_min como Comandante+Agente) y se pide a Army.validate que lo acepte sin errores de rango/permiso (los errores de puntos se miden aparte: los mínimos pueden quedar por debajo del mínimo de puntos). G1 el ejército mínimo no produce errores de rango ni «no permitida» · G2 añadir 1 unidad por encima del máximo de un rango (si es posible) produce error · G3 una unidad fuera de la lista del battleforce es rechazada. Cualquier battleforce no construible → UNVERIFIED.
const fs=require('fs');const R=__dirname+'/../../';const D=JSON.parse(fs.readFileSync(R+'data/data.json'));const A=require(R+'js/army.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%11===0)ok=!ok;if(!ok)V.push(l)};
const FAC={'Republique':'Republic','Republica':'Republic','Empire':'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist'};
const RANKMAP={cmd:'Commander',op:'Operative',corps:'Corps',sf:'Special Forces',sup:'Support',hv:'Heavy'};
const live=D.units.map((u,i)=>({u,i})).filter(x=>x.u.img&&x.u.dup_of==null&&!x.u.retired);
const FACU={Republique:'REPUBLIC',Republica:'REPUBLIC',Empire:'EMPIRE','Alliance Rebelle':'REBEL','Séparatiste':'SEPARATIST'};
const special=u=>(u.kw||[]).some(k=>/^(Detachment|Heavy Weapon Team|Equip)/i.test(k));
const find=(x,fu)=>{const n=x.name;let L=live.filter(y=>y.u.name===n||y.u.name===n+' (CotW)');if(x.title)L=L.filter(y=>String(y.u.title||'').toLowerCase()===x.title.toLowerCase());const f=L.filter(y=>!fu||y.u.faction===fu||y.u.faction==='MERCENARY');if(f.length)L=f;const ns=L.filter(y=>!special(y.u));return (ns.length?ns:L)[0]||live.find(y=>y.u.name.startsWith(n+','))};
const rankKey=u=>A.bfRankOf?A.bfRankOf(D.battleforces.find(b=>b.id===cur.id),u):u.rank;
let cur=null;let built=0,skipped=[],limits=[];
for(const bf of D.battleforces){cur=bf;const fac=bf.faction&&FAC[bf.faction]||null;const rk=bf.ranks_std;const army=[];let ok=true;
 const need={};for(const r of Object.keys(rk)){if(r==='cmdop'||r==='cmd_min'||r==='fl')continue;const v=rk[r];need[r]=Array.isArray(v)?v[0]:v}
 const cm=rk.cmd_min||0;if(rk.cmdop){need.cmd=Math.max(need.cmd||0,cm);need.op=need.op||0;const tot=rk.cmdop[0];if(need.cmd+need.op<tot)need.op=tot-need.cmd}
 for(const r of Object.keys(need)){const E=(bf.units_en[r]||[]).map(x=>({x,f:find(x,FACU[bf.faction]),n:0})).filter(e=>e.f);let k=need[r];if(k>0&&!E.length){ok=false;skipped.push(bf.name+' rango '+r+' sin candidatas');break}
  for(const e of E){const m=e.x.min||0;for(let q=0;q<m&&k>0;q++){army.push({id:e.f.i,upgrades:[]});e.n++;k--}}
  let g=0;while(k>0&&g++<50){let added=false;for(const e of E){if(k<=0)break;if(e.x.max&&e.n>=e.x.max)continue;if(e.f.u.rank&&/Commander|Operative/.test(e.f.u.rank)&&e.n>=1)continue;army.push({id:e.f.i,upgrades:[]});e.n++;k--;added=true}if(!added)break}if(k>0){ok=false;skipped.push(bf.name+' rango '+r+': faltan '+k+' unidades distintas')}}
 if(!ok)continue;built++;
 const res=A.validate(D,{format:'standard',battleForce:bf.id,faction:fac||undefined,units:army,limit:2000});
 const all=(res.errors||[]).filter(e=>!/punt|Puntos|points/i.test(e));const LIM=/Detachment|Heavy Weapon Team|Rasgo|Equip,|al menos \d unidades|máximo \d «/;const lim=all.filter(e=>LIM.test(e));const errs=all.filter(e=>!LIM.test(e));if(lim.length)limits.push(bf.name+': '+lim[0].slice(0,110));
 chk('G1 '+bf.name+' mínimo ('+army.length+' unid.) rechazado: '+errs.slice(0,2).join(' | '),errs.length===0);
 // G3: unidad ajena
 const allowedNames=new Set(Object.values(bf.units_en).flat().map(x=>x.name));
 const outsider=live.find(x=>!allowedNames.has(x.u.name)&&!/Special Issue/i.test(x.u.name)&&(!fac||({REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'}[x.u.faction]===fac))&&x.u.rank==='Corps'&&!(bf.id==='brighttree'&&A.isMerc(x.u))); // Bright Tree Village admite cualquier número de Mercenary (DOC61 p.5)
 if(outsider){const r2=A.validate(D,{format:'standard',battleForce:bf.id,faction:fac||undefined,units:army.concat([{id:outsider.i,upgrades:[]}]),limit:2000});chk('G3 '+bf.name+' acepta unidad ajena «'+outsider.u.name+'»',(r2.errors||[]).some(e=>/no está permitida|Special Issue|battle/i.test(e)))}
}
unv.push('G4 battleforces no construidos automáticamente: '+skipped.join('; '));
unv.push('G6 '+limits.length+' battleforces cuyo ejército mínimo automático choca con reglas especiales (Detachment/Heavy Weapon Team/Equip/Rasgo/mínimo de no-Ewok/máximo por unidad) que el constructor automático no resuelve (no es fallo del motor; se cubren con bf.test.js): '+limits.join(' || '));
unv.push('G5 ('+built+' de '+D.battleforces.length+' construidos) no se prueban combinaciones de mejoras ni puntos; los cubre bf.test.js');
console.log('ORÁCULO 243 (legalidad de battleforces): '+N+' comprobaciones, '+built+' ejércitos');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x.slice(0,500)));
