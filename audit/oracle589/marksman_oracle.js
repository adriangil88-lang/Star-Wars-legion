// ORÁCULO 589: Marksman (FAQ): tras convertir Surges de ataque, gasta cualquier nº de Aim: por cada Aim, EN VEZ de relanzar, 1 Blank→impacto, 1 impacto→crítico, o 2 Aim: 1 Blank→crítico. Se verifica con Cassian Andor (4 dados) e Iden Versio (Marksman): (1) con todos Blank y k Aim: impactos/críticos esperados (primero Blank→impacto, luego impacto→crítico: coste total equivalente); (2) NUNCA relanza (los valores posteriores a los dados valen impacto: un relanzamiento se vería); (3) Aim restantes = k - gastados; (4) evento marksman n; (5) con impactos iniciales h0 se convierten primero los blancos; (6) control sin Marksman (Stormtroopers) con Aim 1 relanza (aim sí relanza).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const idx=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.faction===f&&u.img&&!u.dup_of&&(!pred||pred(u)));
function run(ai,di,wname,k,h0,rr){const S=E.newGame(D,[{faction:fac(D.units[ai].faction),units:[{id:ai}],hand:[]},{faction:fac(D.units[di].faction),units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f((lo+hi)/2);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=k;S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===wname);if(wi!==undefined&&!ch.length){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma '+wname};
 let c=0;const rnd=()=>{c++;if(c<=na)return c<=h0?0.1:0.99;if(c<=na+2*na)return 0.1;return 0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{na,hits:sm.hits,crits:sm.crits,mk:r.events.find(e=>e.t==='marksman'),aimLeft:S.units[a].tokens.aim}}
function expect(N,h0,k){let hits=h0,bl=N-h0,t=k,n=0,cr=0;const a=Math.min(t,bl);hits+=a;t-=a;n+=a;const c=Math.min(t,hits);hits-=c;cr=c;n+=c;return{hits,crits:cr,n}}
const CA=idx('Cassian Andor','REBEL'),IV=idx('Iden Versio','EMPIRE'),ST=idx('Stormtroopers','EMPIRE'),RT=idx('Rebel Troopers','REBEL');
if([CA,IV,ST,RT].some(x=>x<0))chk('unidades '+[CA,IV,ST,RT],false);else{
 for(const[ai,w,di] of [[CA,"Cassian's Covert Blaster",ST],[IV,"Iden's DLT-20A Rifle",RT]]){const dn=D.units[ai].name;
  for(const h0 of [0,1])for(const k of [0,1,2,3,4,5]){const x=run(ai,di,w,k,h0);tick('M');if(x.err){chk(dn+' '+x.err,false);continue}if(h0>x.na)continue;const e=expect(x.na,h0,k);
   chk(dn+' N='+x.na+' h0='+h0+' Aim '+k+': impactos '+e.hits+' críticos '+e.crits+' (motor '+x.hits+'/'+x.crits+')',x.hits===e.hits&&x.crits===e.crits);
   chk(dn+' h0='+h0+' Aim '+k+': Aim restantes '+(k-e.n)+' (motor '+x.aimLeft+')',x.aimLeft===k-e.n);
   chk(dn+' h0='+h0+' Aim '+k+': evento marksman '+(e.n?'n='+e.n:'ausente')+' (motor '+(x.mk?x.mk.n:'ausente')+')',e.n?(x.mk&&x.mk.n===e.n):!x.mk)}}
 // control: sin Marksman el Aim relanza
 const z=run(ST,RT,"E-11 Blaster Rifle",1,0);tick('C');chk('control Stormtroopers (sin Marksman) con 1 Aim relanza ≥1 dado: impactos '+(z.err||z.hits)+' ≥1 y sin evento marksman',!z.err&&z.hits>=1&&!z.mk)}
chk('cobertura '+JSON.stringify(cnt),cnt.M===24&&cnt.C===1);
console.log('ORÁCULO 589 (Marksman): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: elección del jugador entre 2 impactos (2 Aim) o 1 crítico (Blank→crítico), útil contra Dodge/Cobertura: el motor convierte primero Blank→impacto sin preguntar; Marksman con Surges sin convertir; Marksman+Lethal; Marksman con Aim de cartas (Veteran Operators); Clairvoyance/lockA');
