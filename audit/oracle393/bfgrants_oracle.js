// ORÁCULO 393: palabras clave/efectos que las reglas especiales de cada Battle Force conceden a las unidades (texto del PDF DOC61 BattleForces) frente a las palabras clave EFECTIVAS (Attack.ukw) de cada unidad en partida.
// Tabla independiente (leída del PDF): tempest: Vehículos Scout 2; stormbn: P/O no únicos Target 2; brighttree: Comandantes Rebeldes Allies of Convenience; ohnaka: Troopers «Eyes on the Prize: Relentless»; rrf: BX-Series Droid Commandos Infiltrate; wookiee: Raddaugh Gnasp Fluttercraft Transport; blizzard/echo/sepinv: sin Field Commander;
// rrf/expdroids: Heavy Droid Trooper/Vehicle con 1 ficha Advantage al inicio (rrf). Además: NINGUNA otra BF concede esos keywords (control negativo: mismas unidades en otra BF no los ganan salvo que los tengan de serie).
const R0=require('path').join(__dirname,'../../');global.window=global;const D=require(R0+'data/data.json');
const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js'),AT=require(R0+'js/attack.js');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0,unv=[];const chk=(l,ok)=>{N++;if(MUT&&(++k%11===0))ok=!ok;if(!ok)V.push(l)};
const FM={Republica:'Republic',Republique:'Republic',Empire:'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist'};
const specOf=(fac,a,r)=>({faction:fac,bf:a.battleForce||null,creed:a.creedless||null,traits:a.traits||null,traitRec:a.traitRec||null,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice(),tours:e.tours})),assets:(a.assets||[]).slice(),pcards:(a.pcards||[]).slice(),hand:AI.buildHand(D,fac,r,a.units.map(e=>e.id),a.battleForce||null)});
const typ=d=>(d.type||'').trim();
const RULES={ // bf → [descripción, predicado de unidad (def), keyword (regex), expected presence true]
 tempest:[['Vehículos Scout 2',d=>/Vehicle$/.test(typ(d)),/^Scout 2$/]],
 stormbn:[['P/O no únicos Target 2',d=>!d.bul&&['Commander','Operative'].includes(d.rank),/^Target 2$/]],
 brighttree:[['Comandantes Rebeldes Allies of Convenience',d=>d.faction==='REBEL'&&d.rank==='Commander',/^Allies of Convenience$/]],
 ohnaka:[['Troopers Eyes on the Prize: Relentless',d=>/Trooper$/.test(typ(d)),/^Eyes on the Prize: Relentless$/]],
 rrf:[['BX-Series Droid Commandos Infiltrate',d=>d.name==='BX-Series Droid Commandos',/^Infiltrate$/]],
 wookiee:[['Raddaugh Gnasp Fluttercraft Transport',d=>d.name==='Raddaugh Gnasp Fluttercraft',/^Transport$/]]};
const NOFC=['blizzard','echo','sepinv'];
let seed=+process.env.SEED||11,games=0,units=0;
const gen=(fac,bf)=>{const r=AI.mk(seed++);for(let t=0;t<4;t++){let a=null;try{a=B.gen(D,fac,'standard',0,r,bf)}catch(e){}if(a)return {a,r}}return null};
for(const bf of D.battleforces){const fac=/Mercenaires/.test(bf.faction)?'Mercenary':FM[bf.faction];const opp=fac==='Empire'?'Rebel':'Empire';
 for(let rep=0;rep<4;rep++){const g=gen(fac,bf.id),o=gen(opp,null);if(!g||!o)continue;let S;try{S=E.newGame(D,[specOf(fac,g.a,g.r),specOf(opp,o.a,o.r)],seed,{mission:true})}catch(e){continue}games++;
  for(const id of S.players[0].units){const U=S.units[id],d=D.units[U.def];if(!U||U.token)continue;units++;const K=AT.ukw(D,U);const T=bf.id+' '+d.name+(d.title?' ('+d.title+')':'');
   for(const bid in RULES)for(const [desc,pred,re] of RULES[bid]){const has=K.some(x=>re.test(x));const kwName=re.source.replace(/[\^$]/g,'').split(':')[0].replace(/ \d$/,'');const base=(d.kw||[]).some(x=>re.test(x))||(U.upgrades||[]).some(ui=>D.upgrades[ui]&&String(D.upgrades[ui].txt||'').includes(kwName))||(U.kwAdd||[]).length>0&&false;
    if(bid===bf.id&&pred(d))chk('G '+T+': '+desc+' (concedido)',has);
    else if(bid!==bf.id)chk('N '+T+': sin '+desc+' fuera de su BF',!has||base)}
   if(NOFC.includes(bf.id))chk('F '+T+': Field Commander no utilizable',!K.some(x=>/^Field Commander/.test(x)));
   if(bf.id==='rrf'){const hd=d.rank==='Heavy'&&(/Droid Trooper$/.test(typ(d))||/Vehicle$/.test(typ(d)));chk('R '+T+': ficha Advantage inicial '+(hd?'sí':'no'),hd?U.adv===1:!U.adv)}
   else chk('R2 '+T+': sin ficha Advantage inicial',!U.adv)}}}
console.log('ORÁCULO 393 (concesiones de reglas de BF: '+games+' partidas, '+units+' unidades) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x.slice(0,200)));
console.log('UNVERIFIED: 3 (glifos de iconos perdidos en el PDF de brighttree/stormbn: «P/O» y «sp» interpretados como Commander/Operative; efectos dinámicos —Surge al recibir Orden, Compel del Commander nominado, quitar 1 Supresión menos, Advantage gastables— no cubiertos aquí; expdroids Advantage por elección)');
