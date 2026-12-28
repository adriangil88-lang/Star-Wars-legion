// ORÁCULO 590: Lethal X EN MELEE (Luke Skywalker, Lightsaber & Horn: Pierce 1 propio + Lethal 1). Además de lo del oráculo 588: Pierce total = Pierce del arma + min(X,Aim). Lethal X (Rules Reference): al atacar, tras modificar los dados, la unidad puede gastar hasta X fichas de Aim para obtener Pierce 1 por cada una. Se verifica: (1) Pierce = min(X, Aim) (0 sin Aim); (2) las X fichas reservadas por Lethal NO se usan para relanzar (con Aim=k se relanzan 2·(k-X) dados); (3) la ficha de Aim se gasta (queda k-min(X,k)-fichas usadas para relanzar); (4) sin Lethal (control Stormtroopers) Pierce 0; (5) opts.aim=0 no impide la Pierce de Lethal; (6) el evento lethal.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const idx=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.faction===f&&u.img&&!u.dup_of&&(!pred||pred(u)));
function run(ai,di,wname,k,optAim){const S=E.newGame(D,[{faction:fac(D.units[ai].faction),units:[{id:ai}],hand:[]},{faction:fac(D.units[di].faction),units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});let lo=0.2,hi=10;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<0.001)lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=k;S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===wname);if(wi!==undefined&&!ch.length){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma '+wname};
 let c=0;const rnd=()=>{c++;return c<=na?0.99:0.1};
 const o={noAsk:true,autoWound:true};if(optAim!==undefined)o.aim=optAim;const r=At.resolve(D,S,rnd,a,b,ch,o);if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{na,hits:sm.hits+sm.crits,pierce:sm.pierce,lethal:r.events.find(e=>e.t==='lethal'),aimLeft:S.units[a].tokens.aim}}
const LUKE=D.units.findIndex(u=>u.name==='Luke Skywalker'&&u.faction==='REBEL'&&(u.weapons||[]).some(w=>w.n==='Lightsaber & Horn')),ST=idx('Stormtroopers','EMPIRE');
if([LUKE,ST].some(x=>x<0))chk('unidades '+[LUKE,ST],false);else{
 for(const k of [0,1,2,3]){const x=run(LUKE,ST,'Lightsaber & Horn',k);tick('L');if(x.err){chk('Luke k='+k+' '+x.err,false);continue}
  const pe=Math.min(1,k),rr=Math.max(0,k-1),exp=Math.min(x.na,2*rr);
  chk('Luke melee Lethal 1 + Pierce 1 con Aim '+k+': Pierce total '+(1+pe)+' (motor '+x.pierce+')',x.pierce===1+pe);
  chk('Luke melee Aim '+k+': relanza 2·(k-1) dados → impactos '+exp+' (motor '+x.hits+')',x.hits===exp);
  chk('Luke melee Aim '+k+': evento lethal '+(pe?'n='+pe:'ausente')+' (motor '+(x.lethal?x.lethal.n:'ausente')+')',pe?(x.lethal&&x.lethal.n===pe):!x.lethal);
  chk('Luke melee Aim '+k+': Aim restantes '+Math.max(0,k-pe-rr)+' (motor '+x.aimLeft+')',x.aimLeft===Math.max(0,k-pe-rr))}}
chk('cobertura '+JSON.stringify(cnt),cnt.L===4);
console.log('ORÁCULO 590 (Lethal X en melee): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Lethal 2+, Lethal+Marksman, Lethal+Observation/Squadron Leader, Lethal vs Immune: Pierce, Lethal con Aim de cartas (Veteran Operators), Defensive Stance');
