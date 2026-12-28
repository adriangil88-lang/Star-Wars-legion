// Efectos de Tours of Duty en el motor (Contratiempos y Condecoraciones)
const D=require('../data/data.json'),E=require('./state.js'),At=require('./attack.js'),T=require('./tours.js'),assert=require('assert');
{const _r=At.resolve;At.resolve=(D_,S_,r_,a_,d_,c_,o_)=>_r(D_,S_,r_,a_,d_,c_,Object.assign({autoWound:true},o_))}
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
function game(aN,bN,ta,tb){const S=E.newGame(D,[{faction:'Empire',units:[{id:f(aN),tours:ta}],hand:[]},{faction:'Rebel',units:[{id:f(bN),tours:tb}],hand:[]}],777);
 const [a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.terrain=[];
 S.units[a].minis.forEach((m,i)=>{m.x=10;m.y=6+i*1.2});S.units[b].minis.forEach((m,i)=>{m.x=18;m.y=7+i*1.5});return {S,a,b}}
const seq=(vals,rest)=>{let i=0;return()=>i<vals.length?vals[i++]:rest};
const HIT=0,BLANK=0.99;
const chOf=(S,a,b)=>{const po=At.poolOptions(D,S,a,b);return po.eligible.map(e=>({mini:e.mini,weapon:e.weapons.find(w=>D.units[S.units[a].def].weapons[w].rng==='1-3')})).filter(c=>c.weapon!==undefined)};
const clone=S=>JSON.parse(JSON.stringify(S));
// Battle-Fatigue 2: el oponente quita hasta 2 dados de impacto
{const g0=game('Stormtroopers','Rebel Troopers');const ch=chOf(g0.S,g0.a,g0.b);
 const n=At.resolve(D,clone(g0.S),seq([],HIT),g0.a,g0.b,ch,{noAsk:true}).events.find(e=>e.t==='roll').dice.length;
 const g=game('Stormtroopers','Rebel Troopers',{fatigue:2,kw:[]});const r=At.resolve(D,clone(g.S),seq([],HIT),g.a,g.b,ch,{noAsk:true});
 const as=r.events.find(e=>e.t==='afterSurge');ok(as&&as.hits===n-2,'Battle-Fatigue 2: '+n+' impactos -> '+(n-2)+' (obtuvo '+(as&&as.hits)+')');
 ok(r.events.some(e=>e.up==='Battle-Fatigue 2'),'Battle-Fatigue: evento anunciado')}
// Palabras clave / Courage / Resilience
{const g=game('Stormtroopers','Rebel Troopers',{kw:['Inspire 2'],cour:1,comm:['Feats of Valor','Veteran Leader']});const U=g.S.units[g.a];
 ok(At.ukw(D,U).includes('Inspire 2'),'Veteran Leader: Inspire 2');
 const base=D.units[U.def].courage;ok(At.courOf(D,U)===base+1,'Feats of Valor: Coraje +1 ('+At.courOf(D,U)+' vs '+(base+1)+')')}
// Field Modifications: umbral +1
{const g=game('Stormtroopers','Rebel Troopers',{wt:1});ok(g.S.units[g.a].minis.every(m=>m.wt===(D.units[g.S.units[g.a].def].w||1)+1),'Field Modifications: umbral +1')}
// Sterner Stuff: sobrevive con 1 Herida con crítico (0.0 -> crit) en el dado negro; 1 vez por partida
{const g=game('Stormtroopers','Rebel Troopers',null,{comm:['Sterner Stuff'],kw:[]});const ch=chOf(g.S,g.a,g.b);
 const S=clone(g.S);S.units[g.b].minis.forEach((m,i)=>{if(i>0)m.dead=true;});const wt=D.units[S.units[g.b].def].w||1;S.units[g.b].minis[0].wounds=wt-1;
 // tirada de ataque con todo impactos; defensa vacía; el dado de Sterner Stuff: valor 0.14 => crit (0.125-0.25)
 const nn=At.resolve(D,clone(g.S),seq([],HIT),g.a,g.b,ch,{noAsk:true}).events.find(e=>e.t==='roll').dice.length;const r=At.resolve(D,S,seq([...Array(nn).fill(HIT),...Array(nn).fill(BLANK),0.4],BLANK),g.a,g.b,ch,{noAsk:true});
 ok(r.events.some(e=>e.up==='Sterner Stuff'),'Sterner Stuff: se activa al caer la última miniatura');
 ok(!S.units[g.b].minis[0].dead&&!S.units[g.b].defeated&&S.units[g.b].minis[0].wounds===wt-1,'Sterner Stuff: sobrevive con 1 Herida');console.log('sterner dead?',S.units[g.b].minis[0].dead,'defeated',S.units[g.b].defeated,'used',JSON.stringify(S.units[g.b].tours.used))}
{const g=game('Stormtroopers','Rebel Troopers',{comm:['Special Munitions','One in a Million'],kw:[]});g.S.cur={uid:g.a,actions:2,done:[]};const ch=chOf(g.S,g.a,g.b);
 const S1=clone(g.S);const r=At.resolve(D,S1,seq([],HIT),g.a,g.b,ch,{noAsk:true});
 ok(r.events.some(e=>e.up==='Special Munitions'),'Special Munitions se ofrece/usa en su Activación');ok(r.events.some(e=>e.up==='One in a Million'),'One in a Million se ofrece/usa');
 ok(S1.units[g.a].tours.used.sm===true&&S1.units[g.a].tours.used.oim===true,'1 vez por partida: marcadas como usadas');
 const r2=At.resolve(D,S1,seq([],HIT),g.a,g.b,ch,{noAsk:true});ok(!r2.events.some(e=>e.up==='Special Munitions'),'Special Munitions no se repite en la partida');
 const g2=game('Stormtroopers','Rebel Troopers',{comm:['Special Munitions','Well-Stocked'],kw:[]});g2.S.cur={uid:g2.a,actions:2,done:[]};g2.S.round=1;const S2=clone(g2.S);At.resolve(D,S2,seq([],HIT),g2.a,g2.b,ch,{noAsk:true});S2.round=2;
 const r3=At.resolve(D,S2,seq([],HIT),g2.a,g2.b,ch,{noAsk:true});ok(r3.events.some(e=>e.up==='Special Munitions'),'Well-Stocked: vuelve a usarse en la Ronda siguiente')}
// Special Munitions: Anti-Materiel 2 mejora 2 dados contra Vehicle (se añadía a la reserva ya construida y no hacía nada) e Impact 1 convierte 1 impacto en crítico contra Armor
{const rk={red:3,black:2,white:1};const vs=(tr)=>{const g=game('Stormtroopers','X-34 Landspeeder',tr,null);g.S.round=1;g.S.cur={uid:g.a,actions:2,done:[]};const r=At.resolve(D,g.S,seq([0,0,0,0],0.99),g.a,g.b,chOf(g.S,g.a,g.b),{noAsk:true});const roll=r.events.find(e=>e.t==='roll');return{sum:roll.col.reduce((t,c)=>t+rk[c],0),imp:r.events.find(e=>e.t==='armor').impact}};
 const b0=vs({comm:[]}),b1=vs({comm:['Special Munitions']});ok(b1.sum-b0.sum===2,'Special Munitions: Anti-Materiel 2 mejora 2 dados contra Vehicle ('+b0.sum+'->'+b1.sum+')');ok(b0.imp===0&&b1.imp===1,'Special Munitions: Impact 1 contra Armor')}
console.log(fails?'FALLOS '+fails:'toursengine ok');process.exit(fails?1:0);
