// ORÁCULO 598: Rock Hound (rasgo de Tours): con Cobertura, +1 a la Cobertura (máx 2) y puede relanzar hasta 2 dados de la reserva de Cobertura (blank, o surge si Cobertura < 2). Se verifica: sin Cobertura no aplica; con Humo 1 pasa a pesada (surge cuenta); relanzar blancos con dados 0.01 (block); respuesta 'no' no relanza; solo 2 dados.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const idx=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.faction===f&&u.img&&!u.dup_of&&(!pred||pred(u)));
function run(ai,di,wname,smk,cv,ans,setup){const S=E.newGame(D,[{faction:fac(D.units[ai].faction),units:[{id:ai}],hand:[]},{faction:fac(D.units[di].faction),units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=0;S.smoke=[];const bm=S.units[b].minis[0];for(let q=0;q<smk;q++)S.smoke.push({x:bm.x,y:bm.y,r:3});if(setup)setup(S.units[b]);S.atkAns=new Proxy({},{get:(t,key)=>typeof key==='string'&&ans&&ans[key.replace(/\d+$/,'')]!==undefined?ans[key.replace(/\d+$/,'')]:undefined});S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===wname);if(wi!==undefined&&!ch.length){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma '+wname};
 let c=0;const rnd=()=>{c++;return c<=na?0.1:(c-na)<=cv.length?cv[c-na-1]:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{na,hits:sm.hits,crits:sm.crits,cov:r.events.find(e=>e.t==='cover'),rh:r.events.some(e=>e.up==='Rock Hound'),pierce:sm.pierce,lethal:r.events.find(e=>e.t==='lethal'),aimLeft:S.units[a].tokens.aim}}
const CA=D.units.findIndex(u=>u.name==='Chewbacca'&&u.faction==='REPUBLIC'&&u.img&&!u.dup_of),ST=47;
{const W="Chewbacca's Bowcaster";const RH=s=>{s.tours={comm:['Rock Hound']}};
 const cases=[
  ['sin Rock Hound, Humo 1 (ligera), dados blank → 4 impactos',1,[.99,.99,.99,.99],{},null,4],
  ['Rock Hound «use», Humo 1 (→ pesada), 4 blank, relanza 2 con block → 2 impactos',1,[.99,.99,.99,.99,.01,.01,.01,.01],{rockHound:'use'},RH,2],
  ['Rock Hound «no», Humo 1, 4 blank → 4 impactos',1,[.99,.99,.99,.99,.01,.01],{rockHound:'no'},RH,4],
  ['Rock Hound «use», relanzados con blank → 4 impactos',1,[.99,.99,.99,.99,.99,.99],{rockHound:'use'},RH,4],
  ['Rock Hound, sin Cobertura (0 Humo): no aplica → 4 impactos',0,[.99,.99,.99,.99],{rockHound:'use'},RH,4],
  ['sin Rock Hound, Humo 1 (ligera), 4 surge (0.2): surge no cuenta → 4',1,[.2,.2,.2,.2],{},null,4],
  ['Rock Hound, Humo 1 → pesada, 4 surge (0.2): cuentan como block → 0',1,[.2,.2,.2,.2],{rockHound:'use'},RH,0],
  ['Rock Hound «use», 1 block + 3 blank, relanza 2 de los 3 blank con block → 1 impacto',1,[.01,.99,.99,.99,.01,.01],{rockHound:'use'},RH,1]];
 for(const[nm,smk,cv,ans,setup,e] of cases){const x=run(CA,ST,W,smk,cv,ans,setup);tick('R');if(x.err){chk(nm+' '+x.err,false);continue}
  chk(nm+' (motor '+x.hits+'; cobertura '+(x.cov&&x.cov.cover)+')',x.hits===e)}}
chk('cobertura '+JSON.stringify(cnt),cnt.R===8);
console.log('ORÁCULO 598 (Rock Hound): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Rock Hound con Cobertura de terreno, relanzar surge con Cobertura <2 (imposible con +1 salvo Sharpshooter), Low Profile+Rock Hound, popup Rock Hound');
