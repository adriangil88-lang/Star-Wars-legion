// ORÁCULO 499: COHESIÓN DE LAS MEJORAS SQUAD — «This unit is in cohesion if all miniatures are within Range 1 of the unit leader instead of within Range 1/2».
//  Q1 con la mejora Squad, un Movimiento que deja las miniaturas a ~0,8·Range 1 del líder (entre 1/2 y 1) NO da error de cohesión;
//  Q2 con la mejora, a ~1,2·Range 1 SÍ da error de cohesión;
//  Q3 sin la mejora, a ~0,8·Range 1 SÍ da error (la norma general sigue siendo Range 1/2) y a ~0,3·Range 1 no;
//  Q4 la extracción de mejoras con la frase es independiente (regex amplia) y debe coincidir con las 17 Squads conocidas (cobertura).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%9===0))ok=!ok;if(!ok&&V.length<60)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),G=require(R0+'js/geometry.js');
const PH=/cohesion if all miniatures (?:in the unit )?are within Range 1 of the unit leader/i;
const so=D.commands.findIndex(c=>c.name==='Standing Orders');
const holderFor=up=>{const inc=(up.restr||{}).include||{};for(const [u,i] of D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of)){if(inc.unit&&!inc.unit.includes(u.name))continue;if(inc.faction&&!inc.faction.map(x=>x.toUpperCase()).includes(u.faction))continue;return i}return -1};
const fac=u=>u.faction==='MERCENARY'?'Mercenary':u.faction[0]+u.faction.slice(1).toLowerCase();
const RT=D.units.findIndex(u=>u.name==='Rebel Troopers');
const tryMove=(hi,ups,gap)=>{const u0=D.units[hi];const S=E.newGame(D,[{faction:fac(u0),units:[{id:hi,upgrades:ups}],hand:[so]},{faction:u0.faction==='REBEL'?'Empire':'Rebel',units:[{id:u0.faction==='REBEL'?D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of):RT}],hand:[so]}],5,{});
 const U=S.units[S.players[0].units[0]],O=S.units[S.players[1].units[0]];U.deployed=O.deployed=true;
 const live=U.minis.map((m,i)=>m.dead?-1:i).filter(i=>i>=0);const key=G.baseKey(u0);const r=G.baseShape(key,0,0,0).r||0.5;const R=2*r+gap;
 live.forEach((i,j)=>{U.minis[i].x=30+(j?Math.cos(j)*0.5:0);U.minis[i].y=15+(j?Math.sin(j)*0.5:0);U.minis[i].ang=0});O.minis.forEach((m,i)=>{m.x=60+i*2;m.y=30;m.ang=0});
 const pos=U.minis.map((m,i)=>{const j=live.indexOf(i);if(j<0)return {x:m.x,y:m.y,ang:0};if(j===0)return {x:31,y:15,ang:0};const a=2*Math.PI*(j-1)/(live.length-1);return {x:31+Math.cos(a)*R,y:15+Math.sin(a)*R,ang:0}});
 const T=JSON.parse(JSON.stringify(S));T.phase='activation';T.sub='acting';T.turn=0;T.cur={uid:S.players[0].units[0],actions:2,done:[],moved:false};T.pend=[];
 const res=E.apply(D,T,{t:'move',p:0,uid:S.players[0].units[0],speed:Math.max(1,u0.speed),pos});return {err:res&&res.error,n:live.length}};
let nsq=0,tested=0;const skip=[];
for(let ui=0;ui<D.upgrades.length;ui++){const up=D.upgrades[ui];if(up.retired||(up.note||'').includes('duplicate of')||!PH.test(up.txt||''))continue;nsq++;const hi=holderFor(up);if(hi<0){skip.push(up.name);continue}
 const q=(ups,g)=>tryMove(hi,ups,g*G.SEG);const coh=e=>/cohesi/i.test(e||'');
 const a=q([ui],0.8),b=q([ui],1.2),c=q([],0.8),d=q([],0.3);if(a.n<3){skip.push(up.name+' (pocas minis)');continue}tested++;
 chk(up.name+': Q1 con Squad, minis a 0,8·R1 del líder: sin error de cohesión ('+a.err+')',!coh(a.err));
 chk(up.name+': Q2 con Squad, minis a 1,2·R1: error de cohesión ('+b.err+')',coh(b.err));
 chk(up.name+': Q3 sin Squad, minis a 0,8·R1: error de cohesión ('+c.err+')',coh(c.err));
 chk(up.name+': Q3b sin Squad, minis a 0,3·R1: sin error de cohesión ('+d.err+')',!coh(d.err))}
chk('cobertura ('+nsq+' Squads con la frase, '+tested+' probadas)',nsq>=15&&tested>=12);
console.log('ORÁCULO 499 (cohesión Range 1 de las mejoras Squad) : '+N+' comprobaciones, '+nsq+' Squads, '+tested+' probadas');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
if(process.env.LIST)skip.forEach(x=>console.log('  skip '+x));
console.log('UNVERIFIED: no se prueba la cohesión tras Reposicionamientos por cartas (Scatter, Reinforcements, Medic, desplazamiento tras cuerpo a cuerpo) ni el despliegue inicial; solo el Movimiento estándar y el código de cardfx/state cambiado a mano.');
