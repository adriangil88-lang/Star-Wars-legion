// ORÁCULO 651: Self-Destruct X (FAQ): solo con Heridas ≥ la mitad (hacia arriba) del Umbral de Heridas EFECTIVO (carta + Field Modifications de Tours). Imperial Probe Droid (w 4), DSD1 (w 6).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
function run(o){const e={id:o.id,upgrades:[]};if(o.wt)e.tours={wt:o.wt,kw:[],comm:[],res:0,cour:0};
 const S=E.newGame(D,[{faction:o.fac,units:[e],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]}],hand:[]}],777);
 const ks=Object.keys(S.units);const a=ks[0];S.units[a].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});
 let n=o.wd;for(const m of S.units[a].minis){const take=Math.min(n,(m.wt||D.units[o.id].w)-1);m.wounds=take;n-=take}
 S.round=1;S.cur={uid:a,actions:2,done:[]};return E.ucardActions(D,S,a).some(x=>x.name==='Self-Destruct')}
const P=93,DS=201;
const cases=[
 ['Probe Droid (w 4): 1 Herida < 2 → no puede',{id:P,fac:'Empire',wd:1},false],
 ['Probe Droid: 2 Heridas = mitad (4/2) → puede',{id:P,fac:'Empire',wd:2},true],
 ['Probe Droid con Field Modifications (+1 → w 5): 2 Heridas < ceil(5/2)=3 → NO puede',{id:P,fac:'Empire',wd:2,wt:1},false],
 ['Probe Droid con Field Modifications: 3 Heridas ≥ 3 → puede',{id:P,fac:'Empire',wd:3,wt:1},true],
 ['DSD1 (w 6): 2 Heridas < 3 → no puede',{id:DS,fac:'Separatist',wd:2},false],
 ['DSD1: 3 Heridas = 6/2 → puede',{id:DS,fac:'Separatist',wd:3},true],
 ['DSD1 con +1 (w 7): 3 Heridas < ceil(7/2)=4 → NO puede',{id:DS,fac:'Separatist',wd:3,wt:1},false],
 ['DSD1 con +1: 4 Heridas → puede',{id:DS,fac:'Separatist',wd:4,wt:1},true]];
for(const[nm,o,ex] of cases){tick('Q');let x;try{x=run(o)}catch(er){x='ERR '+er.message}chk(nm+': esperado '+ex+' motor '+x,x===ex)}
const CF=require(J+'cardfx.js');
function restore(o){const e={id:47,upgrades:[]};if(o.wt)e.tours={wt:o.wt,kw:[],comm:[],res:0,cour:0};
 const S=E.newGame(D,[{faction:'Rebel',units:[e],hand:[]},{faction:'Empire',units:[{id:103,upgrades:[]}],hand:[]}],777);const a=Object.keys(S.units)[0];S.units[a].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=30;m.ang=0});
 S.units[a].minis[2].dead=true;S.round=1;const ev=[];CF.effects.capDo(D,S,{rnd:()=>0.5},{p:0,data:{uid:a,kind:'x',x:1,name:'Test'}},{choice:'restore'},ev);const m=S.units[a].minis[2];return {dead:m.dead,wounds:m.wounds}}
for(const[nm,o,ex] of [['Restaurar 1 miniatura (Rebel Troopers w 1): vuelve con 0 Heridas (Umbral 1, le queda 1)',{},{dead:false,wounds:0}],['Con +1 Umbral (Tours, w 2): vuelve con 1 Herida (le queda 1)',{wt:1},{dead:false,wounds:1}]]){tick('R');const x=restore(o);chk(nm+': esperado '+JSON.stringify(ex)+' motor '+JSON.stringify(x),x.dead===ex.dead&&x.wounds===ex.wounds)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===8&&cnt.R===2);
console.log('ORÁCULO 651 (Self-Destruct y restaurar miniatura: Umbral de Heridas efectivo): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: swrStart (We Shall Start With Revenge: Heridas máximas con el Umbral efectivo; corregido pero sin caso directo), unidades con varias miniaturas (Heridas del grupo vs umbral por mini), Counterpart, Self-Destruct sin acción libre (cuesta acción), resolución de dados del Self-Destruct.');
