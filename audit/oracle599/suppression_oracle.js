// ORÁCULO 599: ganancia de Supresión al defender un ataque a distancia con impacto tirado: 1 (+1 Suppressive, +1 Overwhelm si el atacante gastó Aim), pero 0 si el defensor tiene Boil (mejora) o Shien Mastery y el ataque no le causó Heridas. Atacante Guerilla Troopers (Stolen Blasters, 1 dado negro, Overwhelm, Independent: Aim 1). Defensores: Stormtroopers (rojo, Courage 1), Plo Koon (Shien Mastery), Stormtroopers con Boil.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const idx=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.faction===f&&u.img&&!u.dup_of&&(!pred||pred(u)));
function run(ai,di,wname,aimTok,seqv,ans,setup){const S=E.newGame(D,[{faction:fac(D.units[ai].faction),units:[{id:ai}],hand:[]},{faction:fac(D.units[di].faction),units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=aimTok;S.smoke=[];if(setup)setup(S.units[b]);S.atkAns=new Proxy({},{get:(t,key)=>typeof key==='string'&&ans&&ans[key.replace(/\d+$/,'')]!==undefined?ans[key.replace(/\d+$/,'')]:undefined});S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===wname);if(wi!==undefined&&!ch.length){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma '+wname};
 let c=0;const rnd=()=>{c++;return c<=seqv.length?seqv[c-1]:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{na,hits:sm.hits,crits:sm.crits,sup:S.units[b].tokens.suppression,wounds:sm.wounds,aimLeft:S.units[a].tokens.aim,pierce:sm.pierce,lethal:r.events.find(e=>e.t==='lethal'),aimLeft:S.units[a].tokens.aim}}
const GT=D.units.findIndex(u=>u.name==='Guerilla Troopers'&&u.faction==='REBEL'&&u.img&&!u.dup_of),ST=103,PK=120,BOIL=D.upgrades.findIndex(x=>x.name==='Boil');
{const W='Stolen Blasters';const H=0.1,B=0.99,BL=0.01;
 const cases=[
  ['Stormtroopers: impacto, sin Aim (defensa blank) → 1 Supresión',ST,0,[H,B],{},null,1],
  ['Stormtroopers: impacto, Aim 1 no gastado (primer dado ya impacto) → 1 (Overwhelm exige gastar Aim)',ST,1,[H,B],{},null,1],
  ['Stormtroopers: blank, Aim 1 se gasta en relanzar → impacto → 2 (1 + Overwhelm)',ST,1,[B,H,B],{},null,2],
  ['Stormtroopers: blank sin Aim → sin impacto → 0 Supresión',ST,0,[B,B],{},null,0],
  ['Stormtroopers: blank con Aim, relanzado también blank → sin impacto tirado → 0',ST,1,[B,B,B],{},null,0],
  ['Stormtroopers con Boil: impacto y la defensa bloquea (0 Heridas) → 0',ST,0,[H,BL],{},s=>{s.upgrades=[BOIL];s.minis.push(Object.assign({},s.minis[0],{up:BOIL,dead:false,wounds:0}))},0],
  ['Stormtroopers con Boil: impacto y recibe Herida → 1',ST,0,[H,B],{},s=>{s.upgrades=[BOIL];s.minis.push(Object.assign({},s.minis[0],{up:BOIL,dead:false,wounds:0}))},1],
  ['Plo Koon (Shien Mastery): impacto bloqueado (0 Heridas) → 0',PK,0,[H,BL],{},null,0],
  ['Plo Koon (Shien Mastery): impacto con Herida → 1',PK,0,[H,B],{},null,1]];
 for(const[nm,di,aim,sq,ans,setup,e] of cases){const x=run(GT,di,W,aim,sq,ans,setup);tick('S');if(x.err){chk(nm+' '+x.err,false);continue}
  chk(nm+' (motor '+x.sup+'; heridas '+x.wounds+')',x.sup===e)}}
chk('cobertura '+JSON.stringify(cnt),cnt.S===9);
console.log('ORÁCULO 599 (Supresión: Overwhelm, Boil, Shien Mastery): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Overwhelm con Aim de Marksman (no cuenta), Suppressive+Overwhelm, Overwhelm contra Vehículo, Boil+Guardian, Shien Mastery con Deflect, Courage «-»');
