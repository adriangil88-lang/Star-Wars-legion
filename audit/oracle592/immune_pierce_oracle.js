// ORÁCULO 592: Immune: Pierce (Grievous): el defensor ignora Pierce del atacante, tanto de arma (Vader, Vader's Lightsaber Pierce 3, melee) como de Lethal (Agent Kallus con Aim 1, a distancia). Inmunes: Grievous y Luke Skywalker (Immune: Pierce). Control: defensores sin Immune: Pierce (Stormtroopers, Rebel Troopers) sí reciben la Pierce completa (3 / 0+Lethal 1). Además Pierce reduce los Block.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const idx=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.faction===f&&u.img&&!u.dup_of&&(!pred||pred(u)));
function run(ai,di,wname,k,optAim,melee){const S=E.newGame(D,[{faction:fac(D.units[ai].faction),units:[{id:ai}],hand:[]},{faction:fac(D.units[di].faction),units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});let lo=melee?0.2:2.5,hi=melee?10:60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<(melee?0.001:3))lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=k;S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===wname);if(wi!==undefined&&!ch.length){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma '+wname};
 let c=0;const rnd=()=>{c++;return c<=na?0.1:0.01};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{na,hits:sm.hits,crits:sm.crits,pierce:sm.pierce,blocks:sm.blocks,wounds:sm.wounds,pierce:sm.pierce,lethal:r.events.find(e=>e.t==='lethal'),aimLeft:S.units[a].tokens.aim}}
const GR=idx('General Grievous','SEPARATIST'),VD=D.units.findIndex(u=>u.name==='Darth Vader'&&u.faction==='EMPIRE'&&u.img&&!u.dup_of&&(u.weapons||[]).some(w=>w.n==="Vader's Lightsaber")),LK=8,KAL=idx('Agent Kallus','EMPIRE'),ST=idx('Stormtroopers','EMPIRE'),RT=idx('Rebel Troopers','REBEL');
if([GR,VD,KAL,ST,RT].some(x=>x<0))chk('unidades '+[GR,VD,KAL,ST,RT],false);else{
 for(const[di,imm] of [[GR,true],[LK,true],[ST,false],[RT,false]]){const dn=D.units[di].name+'#'+di;
  const x=run(VD,di,"Vader's Lightsaber",0,undefined,true);tick(imm?'I':'N');if(x.err)chk('Vader vs '+dn+' '+x.err,false);else chk('Vader (Pierce 3) vs '+dn+(imm?' (Immune: Pierce)':' (sin Immune)')+': Pierce '+(imm?0:3)+' (motor '+x.pierce+')',x.pierce===(imm?0:3));
  const y=run(KAL,di,'J-19 Bo-Rifle',1,undefined,false);tick(imm?'I':'N');if(y.err)chk('Kallus vs '+dn+' '+y.err,false);else chk('Kallus (Lethal 1, Aim 1) vs '+dn+(imm?' (Immune: Pierce)':' (sin Immune)')+': Pierce '+(imm?0:1)+' (motor '+y.pierce+')',y.pierce===(imm?0:1))}}
chk('cobertura '+JSON.stringify(cnt),cnt.I===4&&cnt.N===4);
console.log('ORÁCULO 592 (Immune: Pierce): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Immune: Melee Pierce, Impervious, Makashi Mastery (reduce Pierce para ignorar Immune: Pierce), Immune: Pierce vs Pierce de Guardian, Immune: Pierce y Armor');
