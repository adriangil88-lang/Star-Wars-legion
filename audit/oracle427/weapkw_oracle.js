// ORÁCULO 427: «Las armas CUERPO A CUERPO / A DISTANCIA de esta unidad ganan X» (mejoras) frente al texto de data.upgrades.
//  Jedi Guardian (Doctrine): melee +Lethal 1; Jedi Training, Master Duelist: melee +Critical 1; IG-100 MagnaGuard Pilot: ranged +Scatter.
//  Para cada una se equipa la mejora a una unidad válida, se resuelve un ataque MELEE y uno A DISTANCIA y se espía (Array.prototype.push) qué palabras clave entran en la reserva.
//  Se exige: aparece SOLO en el tipo de arma que dice el texto; y SIN la mejora no aparece (control). También se comprueba que el texto de la mejora sigue siendo el esperado.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%4===0))ok=!ok;if(!ok)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);const upi=n=>D.upgrades.findIndex(u=>u.name===n);
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const CASES=[['Jedi Guardian (Doctrine)',/Melee weapons gain Lethal 1/i,'Lethal 1','melee',['Luke Skywalker','Rebel','Anakin Skywalker','Republic']],
 ['Jedi Training, Master Duelist',/Melee weapons gain Critical 1/i,'Critical 1','melee',['Obi-Wan Kenobi','Republic','Anakin Skywalker','Republic']],
 ['IG-100 MagnaGuard Pilot',/ranged weapons gain Scatter/i,'Scatter','ranged',['IG-100 MagnaGuard','Separatist']]];
let cnt=0;const op=Array.prototype.push;
const run=(name,fac,up,melee,kw)=>{const id=ui(name);if(id<0)return null;const u={id};if(up!==null)u.upgrades=[up];
 let S;try{S=E.newGame(D,[{faction:fac,units:[u],hand:[]},{faction:fac==='Empire'?'Rebel':'Empire',units:[{id:ui('Stormtroopers')>=0&&fac!=='Empire'?ui('Stormtroopers'):ui('Rebel Troopers')}],hand:[]}],4242,{mission:true})}catch(e){return null}
 const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];for(const [U,px] of [[X,10],[Y,10+(melee?0.8:6)]]){U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+i*0.3;m.y=10+(U===Y?0:i*0.4);m.wounds=0;m.dead=false})}
 const po=At.poolOptions(D,S,x,y);if(!po.ok)return null;if(!!po.melee!==melee)return null;
 const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 Array.prototype.push=function(...a){for(let i=0;i<a.length;i++)if(a[i]===kw)cnt++;return op.apply(this,a)};cnt=0;
 let r;try{r=At.resolve(D,S,rndf(11),x,y,ch,{autoWound:true})}finally{Array.prototype.push=op}return {n:cnt,err:r&&r.error}};
for(const [nm,re,kw,typ,[a,fa]] of CASES){const i=upi(nm);chk('«'+nm+'» existe en data',i>=0);if(i<0)continue;chk('«'+nm+'» texto esperado '+re,re.test(D.upgrades[i].txt||''));
 // unidades candidatas: cualquiera de la facción con ese slot (por tipo de mejora) y arma de ese tipo
 const slot=D.upgrades[i].type;const cands=D.units.map((u,j)=>[u,j]).filter(([u])=>u.img&&!u.dup_of&&String(u.faction).toUpperCase()===fa.toUpperCase()&&u.upgrades&&u.upgrades[slot]>0&&u.type).map(([,j])=>D.units[j].name);
 let done=0;for(const nm2 of cands){if(done>=3)break;for(const melee of [true,false]){const c=run(nm2,fa,null,melee,kw);const w=run(nm2,fa,i,melee,kw);if(!c||!w||c.err||w.err)continue;done++;
   chk('«'+nm+'» en '+nm2+' ('+(melee?'melee':'distancia')+'): control sin mejora no mete '+kw+' ('+c.n+')',c.n===0);
   const exp=(typ==='melee')===melee;chk('«'+nm+'» en '+nm2+' ('+(melee?'melee':'distancia')+'): '+kw+(exp?' presente':' ausente')+' ('+w.n+')',exp?w.n>=1:w.n===0)}}
 chk('«'+nm+'»: se probó en al menos 1 unidad (probadas '+done+')',done>0)}
console.log('ORÁCULO 427 (armas melee/distancia ganan palabra clave por mejora) : '+N+' comprobaciones');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,30).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (Lok Durd «weapons gain Suppressive hasta fin de Activación» y «Bounty» Programming Pierce/Suppressive no se prueban aquí; solo se comprueba la entrada en la reserva, no el efecto de la palabra clave sobre los dados)');
