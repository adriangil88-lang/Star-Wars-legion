// ORÁCULO 363: Army.validate con Creedless (Mandalorian Clans, DOC61 BattleForces). Modelo independiente de coste y legalidad.
global.window=global;const D=require('../../data/data.json'),A=require('../../js/army.js');
let seed=+(process.env.SEED||363)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
const MUT=process.env.MUT==='a';let n=0,viol=0,unv=0,k=0;
const ok=(c,m)=>{n++;if(MUT&&(++k%37===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const U=(nm,t)=>D.units.findIndex(u=>u.name===nm&&(!t||u.title===t)&&u.dup_of==null&&!u.retired&&!u.old&&u.img);
const UP=nm=>D.upgrades.findIndex(x=>x.name===nm&&!x.retired);
const CR=['Veterans','Tools of the Trade','Rapid Deployment','Guns for Hire','Feats of Valor','Rule the Skies'];
const GFH=['A-A5 Speeder Truck','TX-225 GAVw Occupier Tank','WLO-5 Speeder Tank'];
const CLAN=['Clan Kryze','Clan Wren','Clan Saxon','Children of the Watch'];
const pool=['Bo-Katan Kryze','Mandalorian Leader','Gar Saxon:Head of Clan Saxon','Mandalorian Hunter','Mandalorian Warriors','Mandalorian Warriors','Mandalorian Initiates','Din Djarin','Paz Vizsla','Super Commandos','Clan Kryze Veterans',...GFH];
const upn=['GALAAR-15 Carbines','Flame Projector','Jetpack Rockets','Whipcord Launcher','Paz Vizsla','Din Djarin','Sabine Wren','Ursa Wren','Tristan Wren'].filter(x=>UP(x)>=0);
const pick=a=>a[Math.floor(r()*a.length)];
const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
for(let it=0;it<4000;it++){
  const cnt=1+Math.floor(r()*3);let cr=r()<.2?undefined:sh(CR).slice(0,Math.floor(r()*3)+(r()<.1?1:0));
  if(r()<.05&&cr)cr=cr.concat(cr[0]);
  const units=[];const nu=2+Math.floor(r()*6);
  for(let i=0;i<nu;i++){const nm=pool[Math.floor(r()*pool.length)];const id=nm.includes(':')?U(nm.split(':')[0],nm.split(':')[1]):U(nm);if(id<0)continue;
    const ups=[];const nup=Math.floor(r()*3);for(let j=0;j<nup;j++){const x=UP(upn[Math.floor(r()*upn.length)]);if(x>=0&&!ups.includes(x))ups.push(x)}
    const uu=D.units[id];if((uu.rank==='Commander'||uu.rank==='Operative')&&r()<.4){const x=UP(pick(CLAN));if(x>=0)ups.push(x)}
    units.push({id,upgrades:ups})}
  const army={faction:'Mercenary',format:'standard',limit:1000,battleForce:'mando',creedless:cr,units};
  const aff1=e=>{const u=D.units[e.id];let a=u.aff||null;for(const i of e.upgrades){const nm=D.upgrades[i].name;if(CLAN.includes(nm))a=nm}return a||(/Mandalorian/.test(u.type+' '+u.name)?'Creedless':null)};
  const co=units.filter(e=>['Commander','Operative'].includes(D.units[e.id].rank));
  const AA=co.length&&co.every(e=>aff1(e)===aff1(co[0]))?aff1(co[0]):null;
  (global.DIST=global.DIST||{})[AA]=(global.DIST[AA]||0)+1;
  const v=A.validate(D,army);const eff=AA==='Creedless';const has=s=>eff&&cr&&cr.includes(s);
  // coste esperado
  let pts=0;const free={};
  for(const e of units){const u=D.units[e.id];pts+=u.points||0;
    for(const id of e.upgrades){const up=D.upgrades[id];let c=up.points||0;
      if(has('Tools of the Trade')&&['Flame Projector','Jetpack Rockets','Whipcord Launcher'].includes(up.name)&&!free[up.name]){free[up.name]=1;c=0}
      else if(has('Veterans')&&up.name==='GALAAR-15 Carbines'&&/^Mandalorian Warriors/.test(u.name))c=Math.max(0,c-5);
      else if(AA==='Children of the Watch'&&u.name==='Mandalorian Initiates'&&up.type==='Personnel'&&up.bul===1)c=Math.max(0,c-5);
      pts+=c}}
  // los coches de Guns for Hire pueden tener coste especial: solo se compara cuando no hay ninguno
  ok(v.points===pts,'puntos esp '+pts+' motor '+v.points+' cr='+JSON.stringify(cr));
  const gfhN=units.filter(e=>GFH.includes(D.units[e.id].name)).length;
  const errs=v.errors.join('|');
  ok(!!(cr&&cr.length>2)===/como máximo/.test(errs),'máx 2 '+JSON.stringify(cr));
  ok(!!(cr&&new Set(cr).size!==cr.length)===/repetidas/.test(errs),'repetidas');
  {const aset=new Set(co.map(aff1));const cg=eff&&cr&&cr.includes('Guns for Hire');
   const exp=units.filter(e=>!co.includes(e)&&!(cg&&GFH.includes(D.units[e.id].name))&&!aset.has(aff1(e))).length;
   const got=errs.split('|').filter(x=>/debe tener la misma Afiliación/.test(x)).length;
   ok(co.length?got===exp:got===0,'afiliación común esp '+exp+' motor '+got);}
  ok(!!(cr&&cr.length&&!eff)===/Creedless: solo si/.test(errs),'afiliación creedless AA='+AA+' cr='+JSON.stringify(cr));
  const nIni=units.filter(e=>D.units[e.id].name==='Mandalorian Initiates').length;
  ok((nIni>2&&AA!=='Children of the Watch')===/Mandalorian Initiates: máximo/.test(errs),'Initiates máx n='+nIni+' AA='+AA);
  ok((gfhN>1)===/Guns for Hire: solo 1/.test(errs),'GfH>1 n='+gfhN);
  const notAllowed=errs.split('|').filter(e=>/no está permitida en la Battle Force/.test(e));
  const exp=has('Guns for Hire')?0:gfhN; // sin GfH los vehículos no están permitidos
  ok(notAllowed.filter(e=>GFH.some(g=>e.startsWith(g))).length===exp,'vehículos permitidos gfh='+has('Guns for Hire')+' n='+gfhN+' '+notAllowed.join(';'));
}
// Creedless fuera de mando
for(const bfid of ['ohnaka','shadow',null]){const a={faction:'Mercenary',format:'standard',limit:1000,battleForce:bfid,creedless:['Veterans'],units:[{id:U('Bo-Katan Kryze'),upgrades:[]}]};ok(/Creedless: solo/.test(A.validate(D,a).errors.join('|')),'creedless fuera mando '+bfid)}
if(process.env.DIST)console.log(JSON.stringify(global.DIST));
console.log(`ORÁCULO 363 (Creedless Mandalorian Clans) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv);
