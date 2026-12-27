// ORÁCULO 481: SPRAY — FAQ de keywords.
//  «Cuando una miniatura añade a la reserva un arma con Spray, esa arma añade sus dados un número de veces igual al número de miniaturas de la unidad defensora que están en LOS de la miniatura que usa el arma. Ej.: lanzallamas (2 dados negros) vs 3 Death Troopers → 6 dados negros.»
//  P1 por cada arma Spray (Flametrooper, CR-24 Flame Rifle, ZX Flame Projector, Flame Projector de Boba): nº de dados de ESA arma en la tirada = dados base × miniaturas vivas del defensor en LOS (1..N); P2 miniaturas muertas no cuentan; P3 los colores se conservan (cada color × n);
//  P4 miniaturas defensoras fuera de LOS (tapadas) no cuentan (con la unidad de prueba completa en campo abierto = todas); P5 un arma sin Spray (arma básica de la misma unidad) NO se multiplica.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%9===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const un=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());
const upn=n=>D.upgrades.findIndex(u=>u.name===n);
const CASES=[['Snowtroopers','Empire','Flametrooper',{black:1}],['Dewback Rider','Empire','CR-24 Flame Rifle',{white:1,black:1}],['Gar Saxon','Mercenary',"Saxon's ZX Flame Projector",{white:1,black:1}],['Boba Fett','Empire',"Boba's Flame Projector",{red:1}]];
const defs=[['Rebel Troopers','Rebel'],['Stormtroopers','Empire']];
let RN=()=>0.5;
function run(S,a,b,ch){const orig=JSON.stringify(S);const ans={};for(let i=0;i<40;i++){const T=JSON.parse(orig);T.atkAns=Object.assign({},ans);At.ASK.seq=100;try{const R=At.resolve(D,T,RN,a,b,ch,{});Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,T);return R}catch(e){if(!e||!e.ask)throw e;ans[e.ask.key]=e.ask.opts[0]}}return null}
let tested=0,sprayCases=0;
for(const [an,af,upName,cols] of CASES){const ai=un(an,af),ui=upn(upName);chk(an+' y '+upName+' existen',ai>=0&&ui>=0);if(ai<0||ui<0)continue;
 chk(upName+' tiene Spray',(D.upgrades[ui].weapons||[]).some(w=>/Spray/.test(w[3])));
 for(const [dn,df] of defs){const di=un(dn,df);if(di<0){chk(dn+' existe',false);continue}
  for(let alive=1;alive<=D.units[di].w*0+6;alive++){
   const S=E.newGame(D,[{faction:af,units:[{id:ai,upgrades:[ui]}],hand:[]},{faction:df,units:[{id:di}],hand:[]}],alive*7+3);S.pend=[];S.adv=[null,null];
   const a=S.players[0].units[0],b=S.players[1].units[0],A=S.units[a],B=S.units[b];A.deployed=B.deployed=true;
   A.minis.forEach((m,i)=>{m.x=10+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=false;m.ang=0;m.wounds=0});
   const nb=B.minis.length;if(alive>nb)break;B.minis.forEach((m,i)=>{m.x=14+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=i>=alive;m.ang=Math.PI;m.wounds=0});
   const po=At.poolOptions(D,S,a,b,false);const T=an+' (+'+upName+') vs '+dn+' ('+alive+' vivas): ';if(!po.ok){chk(T+'pool',false);continue}
   const W=At.weaponsOf?At.weaponsOf(D,A):null;const sw=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons.find(w=>{const x=(W||[])[w];return x&&(x.kw||[]).includes('Spray')})})).filter(x=>x.weapon!==undefined);
   if(!sw.length){chk(T+'P1 hay arma Spray elegible',false);continue}
   const ch=[sw[0]];const R=run(S,a,b,ch);if(!R){chk(T+'resolve',false);continue}tested++;sprayCases++;
   const ro=R.events.find(e=>e.t==='roll');const cnt=c=>ro.col.filter(x=>x===c).length;
   chk(T+'P1/P2 dados totales = '+(Object.values(cols).reduce((s,x)=>s+x,0)*alive)+' ('+ro.col.length+')',ro.col.length===Object.values(cols).reduce((s,x)=>s+x,0)*alive);
   for(const c of ['red','black','white'])chk(T+'P3 color '+c+' = '+((cols[c]||0)*alive)+' ('+cnt(c)+')',cnt(c)===(cols[c]||0)*alive)}}}
// P5: arma básica de la misma unidad sin Spray no se multiplica (Snowtroopers: Flametrooper + fusil)
{const ai=un('Snowtroopers','Empire'),ui=upn('Flametrooper'),di=un('Rebel Troopers','Rebel');const S=E.newGame(D,[{faction:'Empire',units:[{id:ai,upgrades:[ui]}],hand:[]},{faction:'Rebel',units:[{id:di}],hand:[]}],5);S.pend=[];S.adv=[null,null];const a=S.players[0].units[0],b=S.players[1].units[0],A=S.units[a],B=S.units[b];A.deployed=B.deployed=true;A.minis.forEach((m,i)=>{m.x=10+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=false;m.ang=0;m.wounds=0});B.minis.forEach((m,i)=>{m.x=14+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=false;m.ang=Math.PI;m.wounds=0});
 const po=At.poolOptions(D,S,a,b,false);const W=At.weaponsOf(D,A);const basic=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons.find(w=>W[w]&&!(W[w].kw||[]).includes('Spray'))})).find(x=>x.weapon!==undefined);
 if(basic){const w=W[basic.weapon];const exp=Object.values(w.dice).reduce((s,x)=>s+x,0);const R=run(S,a,b,[basic]);const ro=R&&R.events.find(e=>e.t==='roll');tested++;chk('P5 arma sin Spray ('+w.n+') tira '+exp+' dados sin multiplicar ('+(ro?ro.col.length:'?')+')',!!ro&&ro.col.length===exp)}else chk('P5 arma básica elegible',false)}
chk('cobertura ('+sprayCases+' casos Spray)',sprayCases>=20);
console.log('ORÁCULO 481 (Spray) : '+N+' comprobaciones, '+tested+' ataques');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,14).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (miniaturas defensoras sin LOS por terreno u otras miniaturas; Spray de armas Fixed: Front en AT-RT/DSD1; Spray con Twin/halve y Cumbersome)');
