// ORÁCULO 588: Lethal X (Rules Reference): al atacar, tras modificar los dados, la unidad puede gastar hasta X fichas de Aim para obtener Pierce 1 por cada una. Se verifica: (1) Pierce = min(X, Aim) (0 sin Aim); (2) las X fichas reservadas por Lethal NO se usan para relanzar (con Aim=k se relanzan 2·(k-X) dados); (3) la ficha de Aim se gasta (queda k-min(X,k)-fichas usadas para relanzar); (4) sin Lethal (control Stormtroopers) Pierce 0; (5) opts.aim=0 no impide la Pierce de Lethal; (6) el evento lethal.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const idx=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.faction===f&&u.img&&!u.dup_of&&(!pred||pred(u)));
function run(ai,di,wname,k,optAim){const S=E.newGame(D,[{faction:fac(D.units[ai].faction),units:[{id:ai}],hand:[]},{faction:fac(D.units[di].faction),units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f((lo+hi)/2);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=k;S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===wname);if(wi!==undefined&&!ch.length){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma '+wname};
 let c=0;const rnd=()=>{c++;return c<=na?0.99:0.1};
 const o={noAsk:true,autoWound:true};if(optAim!==undefined)o.aim=optAim;const r=At.resolve(D,S,rnd,a,b,ch,o);if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{na,hits:sm.hits+sm.crits,pierce:sm.pierce,lethal:r.events.find(e=>e.t==='lethal'),aimLeft:S.units[a].tokens.aim}}
const KAL=idx('Agent Kallus','EMPIRE'),DIN=D.units.findIndex(u=>u.name==='Din Djarin'&&u.faction==='REBEL'),RT=idx('Rebel Troopers','REBEL'),ST=idx('Stormtroopers','EMPIRE');
if([KAL,DIN,RT,ST].some(x=>x<0))chk('unidades '+[KAL,DIN,RT,ST],false);else{
 for(const[ai,w,X] of [[KAL,'J-19 Bo-Rifle',1],[DIN,'IB-94 Blaster Pistol',1]]){const dn=D.units[ai].name;
  for(const k of [0,1,2,3]){const x=run(ai,D.units[ai].faction==='EMPIRE'?RT:ST,w,k);tick('L');if(x.err){chk(dn+' k='+k+' '+x.err,false);continue}
   const pe=Math.min(X,k),rr=Math.max(0,k-X),exp=Math.min(x.na,2*rr);
   chk(dn+' Lethal '+X+' con Aim '+k+': Pierce '+pe+' (motor '+x.pierce+')',x.pierce===pe);
   chk(dn+' Lethal '+X+' con Aim '+k+': solo se relanzan 2·(k-X)='+2*rr+' dados → impactos '+exp+' (motor '+x.hits+')',x.hits===exp);
   chk(dn+' Lethal con Aim '+k+': evento lethal '+(pe?'n='+pe:'ausente')+' (motor '+(x.lethal?x.lethal.n:'ausente')+')',pe?(x.lethal&&x.lethal.n===pe):!x.lethal);
   chk(dn+' Lethal con Aim '+k+': Aim restantes '+Math.max(0,k-pe-rr)+' (motor '+x.aimLeft+')',x.aimLeft===Math.max(0,k-pe-rr))}
  const y=run(ai,D.units[ai].faction==='EMPIRE'?RT:ST,w,2,0);tick('L');chk(dn+' Aim 2 con opts.aim=0: Pierce 1 aun así, 0 relanzados (pierce '+y.pierce+', impactos '+y.hits+')',!y.err&&y.pierce===1&&y.hits===0)}
 const z=run(ST,RT,"E-11 Blaster Rifle",2);tick('C');chk('control Stormtroopers (sin Lethal) con Aim 2: Pierce 0 (motor '+(z.err||z.pierce)+')',!z.err&&z.pierce===0)}
chk('cobertura '+JSON.stringify(cnt),cnt.L===10&&cnt.C===1);
console.log('ORÁCULO 588 (Lethal X): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Lethal 2+ (ningún arma base), Lethal en melee, Lethal+Marksman, Lethal+Observation/Squadron Leader, Lethal vs Immune: Pierce, Lethal con Aim de cartas (Veteran Operators), Defensive Stance');
