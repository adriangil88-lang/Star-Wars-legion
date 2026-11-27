const fs=require('fs');const D=require('../data/data.json');const A=require('./army.js');
let bad=0;const ok=(c,m)=>{if(!c){console.log('FALLO',m);bad++}};
const dd=D.units.map((u,i)=>({u,i}));const id=(n,r,f)=>dd.find(x=>x.u.name===n&&(!r||x.u.rank===r)&&(!f||(x.u.fac||x.u.faction)===f)&&!x.u.dup_of).i;
const base=bf=>({format:'standard',battleForce:bf});
let r=A.validate(D,{...base('a224'),faction:'Empire',units:[{id:id('Imperial Officer')},{id:id('Imperial Mudtroopers')},{id:id('Imperial Mudtroopers')},{id:id('Imperial Mudtroopers')},{id:id('Imperial Mudtroopers')}]});
ok(!r.errors.some(e=>/no permitida|BF|Battle/i.test(e)),'a224 unidades permitidas '+r.errors.join('|'));
r=A.validate(D,{...base('a224'),faction:'Empire',units:[{id:id('Imperial Officer')},{id:id('Stormtrooper Riot Squad','Special Forces')},{id:id('Stormtroopers Heavy Response Unit')}]});
ok(r.errors.some(e=>/Heavy Response|no permit|BF/i.test(e)),'a224 rechaza Heavy Response '+r.errors.join('|'));
r=A.validate(D,{...base('custclone'),faction:'Republic',units:[{id:id('Jedi Knight General')},{id:id('Clone Trooper Infantry')},{id:id('AT-RT','Support','REPUBLIC')}]});
ok(!r.errors.some(e=>/no permitida|facci/i.test(e)),'custclone permitidas '+r.errors.join('|'));
console.log(bad?'FALLOS '+bad:'bfnew OK');
// --- 224th: Trench ---
{const E=require('./state.js'),CF=require('./cardfx.js');
 const ids=n=>id(n);
 const mk=()=>{const S=E.newGame?null:null;return S};
}
