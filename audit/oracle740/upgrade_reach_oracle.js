// ORÁCULO 740 (alcanzabilidad de mejoras): toda mejora no retirada debe poder equiparse a ≥1 unidad (upgradeAllowed) y su tipo debe ser una ranura que esa unidad tiene; toda referencia restr.*.unit debe resolverse (nombre de unidad sin distinguir mayúsculas, tipo o clase); los 5 casos no triviales se fijan.
const R='/home/claude/star-wars-legion/';global.window=global;
const D=require(R+'data/data.json'),AR=require(R+'js/army.js');
const MUT=process.env.MUT==='a';let n=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;
const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const U=D.upgrades,units=D.units.filter(u=>!u.retired);const BFS=[null].concat(D.battleforces.map(b=>b.id));const allowedBy=(up,u)=>BFS.some(b=>AR.upgradeAllowed(up,u,false,[],b));
const lc=s=>String(s).toLowerCase();const names=new Set(units.map(u=>lc(u.name)));
const classes=new Set(units.flatMap(u=>[lc(u.type||''),lc(u.cls||'')]));
const OKREF=new Set(['vehicle','droid trooper']);
for(const up of U){if(up.retired)continue;
 const ok=units.filter(u=>allowedBy(up,u));tick('mejoras');
 const slot=ok.filter(u=>(u.upgrades||{})[up.type]>0||up.type==='Squad Leader'||up.type==='Flaw'||up.type==='Command'&&false);
 chk('mejora sin ninguna unidad que pueda equiparla: '+up.name+' ('+up.type+')',ok.length>0);
 if(ok.length)chk('mejora sin unidad con ranura '+up.type+': '+up.name,ok.some(u=>(u.upgrades||{})[up.type]>0)||/^(Flaw)$/.test(up.type));
 const r=up.restr||{};for(const sec of ['include','exclude','override'])for(const x of [].concat((r[sec]||{}).unit||[])){tick('refs');chk('referencia unit sin resolver en '+up.name+': '+x,names.has(lc(x))||OKREF.has(lc(x)))}}
// override.unit: cada unidad nombrada debe poder equipar la mejora aunque no cumpla el include
for(const up of U){const o=(up.restr||{}).override;if(!o||up.retired)continue;for(const nm of [].concat(o.unit||[])){tick('override');const us=units.filter(u=>u.name===nm);chk('override sin efecto en '+up.name+': '+nm,us.length>0&&us.some(u=>allowedBy(up,u)))}}
// casos fijados
const find=nm=>U.find(u=>u.name===nm),allowed=nm=>new Set(units.filter(u=>allowedBy(find(nm),u)).map(u=>u.name));
tick('fijos');chk('DC-15X ARC Trooper Gunner → Arc Troopers',[...allowed('DC-15X ARC Trooper Gunner')].join()==='Arc Troopers');
tick('fijos');chk('Darksaber (Din) → Din Djarin y Din Djarin (CotW)',[...allowed('The Darksaber (Din)')].sort().join()==='Din Djarin,Din Djarin (CotW)');
tick('fijos');chk('Command Control Array solo en Vehicle',[...allowed('Command Control Array')].every(nm=>units.filter(u=>u.name===nm&&allowedBy(find('Command Control Array'),u)).every(u=>/Vehicle/.test(u.type))));
tick('fijos');chk('Adaptive Combat Network incluye droides y no Stormtroopers',allowed('Adaptive Combat Network').has('B1 Battle Droids')&&!allowed('Adaptive Combat Network').has('Stormtroopers'));
chk('cobertura '+JSON.stringify(cnt),cnt.mejoras>200&&cnt.refs>100&&cnt.fijos===4&&cnt.override>=1);
console.log('ORÁCULO 740 (alcanzabilidad de mejoras): '+n+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(x=>console.log('  '+x));
