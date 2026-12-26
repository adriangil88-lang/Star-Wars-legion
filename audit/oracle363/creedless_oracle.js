// ORÁCULO 363: Army.validate con Creedless (Mandalorian Clans, DOC61 BattleForces). Modelo independiente de coste y legalidad.
global.window=global;const D=require('../../data/data.json'),A=require('../../js/army.js');
let seed=+(process.env.SEED||363)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
const MUT=process.env.MUT==='a';let n=0,viol=0,unv=0,k=0;
const ok=(c,m)=>{n++;if(MUT&&(++k%37===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const U=(nm,t)=>D.units.findIndex(u=>u.name===nm&&(!t||u.title===t)&&u.dup_of==null&&!u.retired&&!u.old&&u.img);
const UP=nm=>D.upgrades.findIndex(x=>x.name===nm&&!x.retired);
const CR=['Veterans','Tools of the Trade','Rapid Deployment','Guns for Hire','Feats of Valor','Rule the Skies'];
const GFH=['A-A5 Speeder Truck','TX-225 GAVw Occupier Tank','WLO-5 Speeder Tank'];
const pool=['Bo-Katan Kryze','Mandalorian Warriors','Mandalorian Warriors','Mandalorian Initiates','Din Djarin','Paz Vizsla','Super Commandos','Clan Kryze Veterans',...GFH];
const upn=['GALAAR-15 Carbines','Flame Projector','Jetpack Rockets','Whipcord Launcher','Paz Vizsla','Din Djarin','Sabine Wren','Ursa Wren','Tristan Wren'].filter(x=>UP(x)>=0);
const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
for(let it=0;it<4000;it++){
  const cnt=1+Math.floor(r()*3);let cr=r()<.2?undefined:sh(CR).slice(0,Math.floor(r()*3)+(r()<.1?1:0));
  if(r()<.05&&cr)cr=cr.concat(cr[0]);
  const units=[];const nu=2+Math.floor(r()*6);
  for(let i=0;i<nu;i++){const nm=pool[Math.floor(r()*pool.length)];const id=U(nm);if(id<0)continue;
    const ups=[];const nup=Math.floor(r()*3);for(let j=0;j<nup;j++){const x=UP(upn[Math.floor(r()*upn.length)]);if(x>=0&&!ups.includes(x))ups.push(x)}
    units.push({id,upgrades:ups})}
  const army={faction:'Mercenary',format:'standard',limit:1000,battleForce:'mando',creedless:cr,units};
  const v=A.validate(D,army);const has=s=>cr&&cr.includes(s);
  // coste esperado
  let pts=0;const free={};
  for(const e of units){const u=D.units[e.id];pts+=u.points||0;
    for(const id of e.upgrades){const up=D.upgrades[id];let c=up.points||0;
      if(has('Tools of the Trade')&&['Flame Projector','Jetpack Rockets','Whipcord Launcher'].includes(up.name)&&!free[up.name]){free[up.name]=1;c=0}
      else if(has('Veterans')&&up.name==='GALAAR-15 Carbines'&&/^Mandalorian Warriors/.test(u.name))c=Math.max(0,c-5);
      else if(u.name==='Mandalorian Initiates'&&up.type==='Personnel'&&up.bul===1)c=Math.max(0,c-5);
      pts+=c}}
  // los coches de Guns for Hire pueden tener coste especial: solo se compara cuando no hay ninguno
  ok(v.points===pts,'puntos esp '+pts+' motor '+v.points+' cr='+JSON.stringify(cr));
  const gfhN=units.filter(e=>GFH.includes(D.units[e.id].name)).length;
  const errs=v.errors.join('|');
  ok(!!(cr&&cr.length>2)===/como máximo/.test(errs),'máx 2 '+JSON.stringify(cr));
  ok(!!(cr&&new Set(cr).size!==cr.length)===/repetidas/.test(errs),'repetidas');
  ok((gfhN>1)===/Guns for Hire: solo 1/.test(errs),'GfH>1 n='+gfhN);
  const notAllowed=errs.split('|').filter(e=>/no está permitida en la Battle Force/.test(e));
  const exp=has('Guns for Hire')?0:gfhN; // sin GfH los vehículos no están permitidos
  ok(notAllowed.filter(e=>GFH.some(g=>e.startsWith(g))).length===exp,'vehículos permitidos gfh='+has('Guns for Hire')+' n='+gfhN+' '+notAllowed.join(';'));
}
// Creedless fuera de mando
for(const bfid of ['ohnaka','shadow',null]){const a={faction:'Mercenary',format:'standard',limit:1000,battleForce:bfid,creedless:['Veterans'],units:[{id:U('Bo-Katan Kryze'),upgrades:[]}]};ok(/Creedless: solo/.test(A.validate(D,a).errors.join('|')),'creedless fuera mando '+bfid)}
console.log(`ORÁCULO 363 (Creedless Mandalorian Clans) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv);
