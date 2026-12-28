// ORÁCULO 600: quién gana Supresión: ataque a distancia con impacto tirado → 1, +1 Suppressive (Count Dooku, Force Lightning); NO en melee, NO si el defensor es Vehículo ni tiene Coraje «-» (Vader); un ataque sin impacto tirado no da Supresión aunque sea Suppressive. Atacante Count Dooku (Force Lightning, 6 dados negros, Suppressive/Scatter/Pierce 1; Dooku's Lightsaber melee).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const idx=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.faction===f&&u.img&&!u.dup_of&&(!pred||pred(u)));
function run(ai,di,wname,aimTok,seqv,ans,setup,mel){const S=E.newGame(D,[{faction:fac(D.units[ai].faction),units:[{id:ai}],hand:[]},{faction:fac(D.units[di].faction),units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});let lo=mel?0.2:2.5,hi=mel?10:60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<(mel?0.001:3))lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=aimTok;S.smoke=[];if(setup)setup(S.units[b]);S.atkAns=new Proxy({},{get:(t,key)=>typeof key==='string'&&ans&&ans[key.replace(/\d+$/,'')]!==undefined?ans[key.replace(/\d+$/,'')]:undefined});S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===wname);if(wi!==undefined&&!ch.length){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma '+wname};
 let c=0;const rnd=()=>{c++;return c<=seqv.length?seqv[c-1]:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{na,hits:sm.hits,crits:sm.crits,sup:S.units[b].tokens.suppression,wounds:sm.wounds,aimLeft:S.units[a].tokens.aim,pierce:sm.pierce,lethal:r.events.find(e=>e.t==='lethal'),aimLeft:S.units[a].tokens.aim}}
const DK=D.units.findIndex(u=>u.name==='Count Dooku'&&u.faction==='SEPARATIST'&&u.img&&!u.dup_of),ST=103,VD=74,ATST=83;
{const FL='Force Lightning',LS="Dooku's Lightsaber";const H=0.1,B=0.99;const six=a=>a.concat([B,B,B,B,B,B]);
 const cases=[
  ['Dooku Force Lightning (Suppressive) con impacto vs Stormtroopers → 2 Supresión',ST,FL,[H,B,B,B,B,B,B,B],null,false,2],
  ['Dooku Force Lightning SIN impacto tirado (todo blank) → 0',ST,FL,[B,B,B,B,B,B,B],null,false,0],
  ['Dooku Force Lightning con impacto vs Vader (Coraje «-») → 0',VD,FL,[H,B,B,B,B,B,B,B],null,false,0],
  ['Dooku Force Lightning con impacto vs AT-ST (Vehículo) → 0',ATST,FL,[H,B,B,B,B,B,B,B],null,false,0],
  ['Dooku sable en melee con impacto vs Stormtroopers → 0',ST,LS,[H,B,B,B,B,B,B,B,B,B,B],null,true,0]];
 for(const[nm,di,w,sq,setup,mel,e] of cases){const x=run(DK,di,w,0,sq,{},setup,mel);tick('S');if(x.err){chk(nm+' '+x.err,false);continue}
  chk(nm+" (motor "+x.sup+")",x.sup===e);if(process.env.DBG)console.log(nm,x)}}
chk('cobertura '+JSON.stringify(cnt),cnt.S===5);
console.log('ORÁCULO 600 (Supresión: Suppressive, melee, Vehículo, Coraje «-»): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Suppressive con Overwhelm (mejora Overcharged Blaster Packs), Courage «-» por Enraged, Suppression tras Guardian, límite de fichas');
