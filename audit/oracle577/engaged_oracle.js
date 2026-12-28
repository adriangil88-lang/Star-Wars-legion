// ORÁCULO 577: Engaged (Rules Reference: «Una unidad Engaged no puede Moverse, no puede hacer ataques a distancia y no puede ser objetivo de ataques a distancia»; Trooper en contacto de base con Trooper enemigo; Versatile: arma a distancia usable estando Engaged). Casos con poolOptions: (1) control sin contacto: las armas a distancia son elegibles a 6″; (2) atacante Engaged con una unidad enemiga C, objetivo B a ~6″: ninguna arma a distancia elegible (salvo Versatile: Weequay Pirates); (3) objetivo B Engaged con otra unidad del bando atacante: ataque a distancia no válido; (4) A y B en contacto: solo armas melee elegibles (ninguna a distancia). Los índices de armas se derivan de weaponsOf (rng /^melee/ vs numérico). Contacto = hueco ≤ 0.02 calibrado por bisección sobre gapLeader.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||6)===0)ok=!ok;if(!ok)viol.push(m)};
const U=(n,t)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(t===undefined||u.type===t));
const ST=U('Stormtroopers'),RT=U('Rebel Troopers'),WP=U('Weequay Pirates');
const isR=w=>/^\d/.test(w.rng);
// contacto: coloca mini de la unidad u (todas apiladas) a 'gap' del centro (cx,cy) hacia dirección th
function place(S,id,cx,cy,d,th){S.units[id].minis.forEach((m,i)=>{m.x=cx+d*Math.cos(th)+i*0.003;m.y=cy+d*Math.sin(th)+i*0.003;m.ang=0})}
function gapOf(S,a,b){const ua=S.units[a],ub=S.units[b];let g=1e9;ua.minis.forEach((x,i)=>{if(x.dead)return;ub.minis.forEach((y,j)=>{if(y.dead)return;g=Math.min(g,Geo.gap(At.miniShape(D,ua,i).shape,At.miniShape(D,ub,j).shape))})});return g}
function contactDist(S,id,other,th){let lo=0.1,hi=4;for(let it=0;it<40;it++){const d=(lo+hi)/2;place(S,id,30,30,d,th);const g=gapOf(S,id,other);if(g>0.005)hi=d;else lo=d}return lo}
function build(atkIds,defIds){const S=E.newGame(D,[{faction:'Empire',units:atkIds.map(id=>({id})),hand:[]},{faction:'Rebel',units:defIds.map(id=>({id})),hand:[]}],777);S.terrain=[];const ids=Object.keys(S.units);ids.forEach(i=>S.units[i].deployed=true);S.round=1;return{S,ids}}
function elig(S,a,b){S.cur={uid:a,actions:2,done:[]};const W=At.weaponsOf(D,S.units[a]);const po=At.poolOptions(D,S,a,b);const ws=new Set();(po.eligible||[]).forEach(e=>e.weapons.forEach(w=>ws.add(w)));return{po,W,ranged:[...ws].filter(i=>isR(W[i])).length,melee:[...ws].filter(i=>!isR(W[i])).length}}
for(const[an,ai] of [['Stormtroopers',ST],['Weequay Pirates',WP]]){const vers=an==='Weequay Pirates';
 // (1) control
 {const{S,ids}=build([ai],[RT]);const[a,b]=ids;S.units[b].minis.forEach(m=>{m.x=30;m.y=30;m.ang=0});place(S,a,30,30,5,Math.PI);const e=elig(S,a,b);tick('c');chk(an+' control sin contacto: armas a distancia elegibles ('+e.ranged+')',e.ranged>0&&e.melee===0)}
 // (2) atacante Engaged con C
 {const{S,ids}=build([ai],[RT,RT]);const[a,b,c]=ids;S.units[b].minis.forEach(m=>{m.x=30;m.y=30;m.ang=0});S.units[c].minis.forEach(m=>{m.x=60;m.y=60;m.ang=0});const d=contactDist(S,a,b,Math.PI);// A pegado a B... usar C como el que engancha
  S.units[b].minis.forEach(m=>{m.x=50;m.y=30});S.units[c].minis.forEach(m=>{m.x=30;m.y=30});const dc=contactDist(S,a,c,0);place(S,a,30,30,dc,0);
  // A en contacto con C; objetivo B ~6″ de A (B a la derecha, A en x≈30+dc)
  const ax=S.units[a].minis[0].x;S.units[b].minis.forEach(m=>{m.x=ax+8;m.y=30});const e=elig(S,a,b);tick('e');chk(an+' precondición: A Engaged y B no',At.isEngaged(D,S,S.units[a])&&!At.isEngaged(D,S,S.units[b]));
  chk(an+' Engaged (contacto con C), objetivo B lejano: armas a distancia '+(vers?'elegibles (Versatile)':'NO elegibles')+' (motor ranged='+e.ranged+' ok='+e.po.ok+')',vers?e.ranged>0:e.ranged===0)}
 // (3) objetivo Engaged con otra unidad atacante
 if(!vers){const{S,ids}=build([ai,ai],[RT]);const[a,a2,b]=ids;S.units[b].minis.forEach(m=>{m.x=30;m.y=30;m.ang=0});const d=contactDist(S,a2,b,Math.PI/2);place(S,a2,30,30,d,Math.PI/2);place(S,a,30,30,6,Math.PI);const e=elig(S,a,b);tick('t');chk(an+' precondición: B Engaged y A no',At.isEngaged(D,S,S.units[b])&&!At.isEngaged(D,S,S.units[a]));
  chk(an+' objetivo Engaged (con otra unidad atacante): armas a distancia NO elegibles (motor ranged='+e.ranged+')',e.ranged===0);
  // (4) A y B en contacto: solo melee
  const{S:S4,ids:i4}=build([ai],[RT]);const[a4,b4]=i4;S4.units[b4].minis.forEach(m=>{m.x=30;m.y=30;m.ang=0});const d4=contactDist(S4,a4,b4,Math.PI);place(S4,a4,30,30,d4,Math.PI);const e4=elig(S4,a4,b4);tick('m');
  chk(an+' en contacto con el objetivo: solo melee (ranged='+e4.ranged+' melee='+e4.melee+')',e4.ranged===0&&e4.melee>0)}}
chk('cobertura '+JSON.stringify(cnt),cnt.c===2&&cnt.e===2&&cnt.t===1&&cnt.m===1);
console.log('ORÁCULO 577 (Engaged y ataques a distancia): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Versatile con objetivo Engaged, Immune: Melee, vehículos Engaged (solo Troopers se enganchan), fichas de orden (A.token), Moves bloqueados por Engaged (cubierto en otros oráculos), Engaged por Counterpart/Small, contacto parcial entre minis no líder');
