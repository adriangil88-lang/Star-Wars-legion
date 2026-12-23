// Battle Forces: lista de unidades permitidas (nombres oficiales), Special Issue, límites 0-N y filtro del catálogo
const D=require('../data/data.json'),A=require('./army.js');let fail=0;const ok=(c,m)=>{if(!c){console.log('FALLO',m);fail++}};
const msg=(u,bf)=>A.validate(D,{format:'standard',battleForce:bf.id,faction:u.faction==='REBEL'?'Rebel':u.faction==='EMPIRE'?'Empire':u.faction==='REPUBLIC'?'Republic':u.faction==='SEPARATIST'?'Separatist':'Mercenary',units:[{id:D.units.indexOf(u),upgrades:[]}]}).errors.filter(e=>/Battle Force/.test(e)&&/no está permitida/.test(e));
for(const bf of D.battleforces){ok(bf.units_en,bf.id+' sin lista en inglés');
 const all=D.units.filter(u=>u.img&&u.dup_of==null&&!u.retired);let allowed=0;
 for(const u of all){const a=A.bfAllows(D,bf.id,u);const e=msg(u,bf);ok(a===(e.length===0),bf.id+' '+u.name+' filtro≠validación');if(a)allowed++}
 ok(allowed>=4,bf.id+' pocas unidades permitidas '+allowed);
 for(const rk in bf.units_en)for(const x of bf.units_en[rk])ok(D.units.some(u=>u.name===x.name||u.name===x.name+' (CotW)'),bf.id+' unidad inexistente '+x.name)}
const id=n=>D.units.findIndex(u=>u.name===n&&u.img&&u.dup_of==null);
const r=A.validate(D,{format:'standard',battleForce:'blizzard',faction:'Empire',units:[{id:id('Stormtroopers Heavy Response Unit'),upgrades:[]}]});
ok(!r.errors.some(e=>/Special Issue|no está permitida/.test(e)),'Special Issue en su BF');
const r2=A.validate(D,{format:'standard',battleForce:'tempest',faction:'Empire',units:[{id:id('Stormtroopers Heavy Response Unit'),upgrades:[]}]});
ok(r2.errors.some(e=>/Special Issue|no está permitida/.test(e)),'Special Issue en otra BF se rechaza');
const three=[0,1,2].map(()=>({id:id('Stormtroopers'),upgrades:[]}));
ok(A.validate(D,{format:'standard',battleForce:'blizzard',faction:'Empire',units:three}).errors.some(e=>/máximo 2/.test(e)),'0-2 Stormtroopers');
// Mejoras únicas autorizadas por Battle Force
for(const bf of D.battleforces){ok(Array.isArray(bf.unique_upgrades_en)&&bf.unique_upgrades_en.length>0,bf.id+' sin mejoras únicas en inglés');
 for(const n of bf.unique_upgrades_en){const nn=x=>String(x).replace(/\s*\([^)]*\)$/,'');const up=D.upgrades.find(x=>nn(x.name)===nn(n)&&!x.retired&&x.bul);ok(up,bf.id+' mejora única sin • '+n)}
 for(const up of D.upgrades){if(up.retired)continue;ok(A.bfUpAllowed(D,bf.id,up)===(!up.bul||bf.unique_upgrades_en.includes(up.name)||bf.unique_upgrades_en.includes(up.name.replace(/\s*\([^)]*\)\s*$/,''))),bf.id+' filtro '+up.name)}}
{const up=n=>D.upgrades.findIndex(x=>x.name===n&&!x.retired);const bfv=(bf,fac,uname,ups)=>A.validate(D,{format:'standard',battleForce:bf,faction:fac,units:[{id:D.units.findIndex(u=>u.name===uname&&u.img&&u.dup_of==null),upgrades:ups.map(up)}]}).errors.some(e=>/mejora única autorizada/.test(e));
 ok(bfv('echo','Rebel','Rebel Troopers',['Unseen Saboteur'])===false,'Echo Base: Unseen Saboteur permitido');
 ok(bfv('echo','Rebel','Rebel Troopers',['Wedge Antilles'])===false,'Echo Base: Wedge permitido');
 ok(bfv('echo','Rebel','Rebel Troopers',['Luke Skywalker'])===false,'Echo Base: Luke permitido (lista 12.01.2026)');ok(bfv('echo','Rebel','Rebel Troopers',['Kraken'])===true,'Echo Base: Kraken (•) no listado → rechazado');
 ok(bfv('echo','Rebel','Rebel Troopers',['Force Choke'])===false,'mejora sin • no se restringe');}
console.log(fail?'bf FALLOS '+fail:'bf ok');process.exit(fail?1:0)
