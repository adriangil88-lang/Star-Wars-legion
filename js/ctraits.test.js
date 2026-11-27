const D=require('../data/data.json');const A=require('./army.js');
let bad=0;const ok=(c,m)=>{if(!c){console.log('FALLO',m);bad++}};
const dd=D.units.map((u,i)=>({u,i}));const id=(n,r)=>dd.find(x=>x.u.name===n&&(!r||x.u.rank===r)&&x.u.faction==='REPUBLIC'&&!x.u.dup_of).i;
const base={format:'standard',battleForce:'custclone',faction:'Republic'};
const U=n=>({id:id(n)});
const core=[U('Jedi Knight General'),U('Clone Trooper Infantry'),U('Clone Trooper Infantry'),U('Clone Trooper Infantry')];
let r=A.validate(D,{...base,units:core});
ok(r.errors.some(e=>/Rasgo Battalion/.test(e))&&r.errors.some(e=>/Rasgo Veteran/.test(e)),'exige 3 rasgos '+r.errors.join('|'));
const T=(bat,vet)=>({bat,jedi:'Wise',vet});
r=A.validate(D,{...base,traits:T('Scout','Hand Picked'),units:core.concat([U('Arc Troopers')]) });
ok(r.errors.some(e=>/Arc Troopers.*no está permitida/.test(e)),'ARC no permitidas sin Assault/Superior ARC '+r.errors.join('|'));
r=A.validate(D,{...base,traits:T('Assault','Hand Picked'),units:core.concat([U('Arc Troopers')]) });
ok(!r.errors.some(e=>/Arc Troopers.*permitida/.test(e)),'Assault añade ARC '+r.errors.join('|'));
r=A.validate(D,{...base,traits:T('Scout','Superior ARC Training'),units:core.concat([U('Arc Troopers')]) });
ok(!r.errors.some(e=>/Arc Troopers.*permitida/.test(e)),'Superior ARC añade ARC');
r=A.validate(D,{...base,traits:T('Garrison','Hand Picked'),units:core.concat([U('ARF Troopers'),U('Clone Commandos'),U('Saber-Class Tank')]) });
ok(r.errors.some(e=>/Saber/.test(e)),'Saber solo con Armored Support');ok(!r.errors.some(e=>/ARF.*permitida|Commandos.*permitida/.test(e)),'ARF (Garrison) y Commandos (Hand Picked) permitidos '+r.errors.join('|'));
// Reinforced: 4 SF / 3 Operativos
const sf=()=>U('Arc Troopers');
r=A.validate(D,{...base,traits:T('Assault','Reinforced'),units:core.concat([{id:id('Jedi Knight','Operative')},{id:id('Jedi Knight','Operative')},{id:id('Jedi Knight','Operative')}])});
ok(!r.errors.some(e=>/Rango Operative/.test(e)),'Reinforced: 3 Operative '+r.errors.join('|'));
r=A.validate(D,{...base,traits:T('Assault','Hand Picked'),units:core.concat([{id:id('Jedi Knight','Operative')},{id:id('Jedi Knight','Operative')},{id:id('Jedi Knight','Operative')}])});
ok(r.errors.some(e=>/Rango Operative/.test(e)),'sin Reinforced: máx 2 Operative');
r=A.validate(D,{...base,traits:{bat:'Foo',jedi:'Wise',vet:'Hand Picked'},units:core});ok(r.errors.some(e=>/desconocido/.test(e)),'rasgo desconocido');
console.log(bad?'FALLOS '+bad:'ctraits OK');
{const i=D.units.findIndex(u=>u.name==='Clone Trooper Infantry'&&!u.dup_of),g=id('Jedi Knight General');
 const per=D.upgrades.map((x,k)=>({x,k})).filter(({x})=>x.type==='Personnel'&&!x.retired&&!x.bul&&A.upgradeAllowed(x,D.units[i])).slice(0,2).map(o=>o.k);
 for(const [v,exp] of [['Reinforced',false],['Hand Picked',true]]){const r=A.validate(D,{format:'standard',battleForce:'custclone',faction:'Republic',traits:{bat:'Scout',jedi:'Wise',vet:v},units:[{id:g},{id:i,upgrades:per},{id:i},{id:i}]});
  if(per.length===2&&r.errors.some(e=>/ranuras Personnel/.test(e))!==exp){console.log('FALLO ranura Personnel '+v+' '+r.errors.join('|'));process.exitCode=1}}}
