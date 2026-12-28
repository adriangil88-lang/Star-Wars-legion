// ORÁCULO 597: color de los dados de Cobertura: blancos [block<1/6, surge 1/6-1/3] por defecto; ROJOS [block<0.5, surge 0.5-0.667] con Jink (el defensor gana ficha de Jink antes de la reserva) o Hit the Dirt (gasta la carta). El surge solo cuenta con Cobertura pesada (2). Atacante Chewbacca Republicano (Bowcaster, 4 dados, todos impacto, sin Sharpshooter), defensor Rebel Troopers (defensa blanca) con Jink (kwAdd) / Hit the Dirt (mejora 253), 1 o 2 fichas de Humo. Dado de cobertura 0.4: blanco=blank, rojo=block; 0.6: blanco=blank, rojo=surge.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const idx=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.faction===f&&u.img&&!u.dup_of&&(!pred||pred(u)));
function run(ai,di,wname,smk,cv,ans,setup){const S=E.newGame(D,[{faction:fac(D.units[ai].faction),units:[{id:ai}],hand:[]},{faction:fac(D.units[di].faction),units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=0;S.smoke=[];const bm=S.units[b].minis[0];for(let q=0;q<smk;q++)S.smoke.push({x:bm.x,y:bm.y,r:3});if(setup)setup(S.units[b]);S.atkAns=new Proxy({},{get:(t,key)=>typeof key==='string'&&ans&&ans[key.replace(/\d+$/,'')]!==undefined?ans[key.replace(/\d+$/,'')]:undefined});S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===wname);if(wi!==undefined&&!ch.length){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma '+wname};
 let c=0;const rnd=()=>{c++;return c<=na?0.1:c<=2*na?cv:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{na,hits:sm.hits,crits:sm.crits,cov:r.events.find(e=>e.t==='cover'),jink:S.units[b].tokens.jink,pierce:sm.pierce,lethal:r.events.find(e=>e.t==='lethal'),aimLeft:S.units[a].tokens.aim}}
const CA=D.units.findIndex(u=>u.name==='Chewbacca'&&u.faction==='REPUBLIC'&&u.img&&!u.dup_of),ST=47,HTD=D.upgrades.findIndex(x=>x.name==='Hit the Dirt');
if(CA<0||HTD<0)chk('datos',false);else{
 const W="Chewbacca's Bowcaster";
 const cases=[
  ['sin nada, Cobertura ligera, dado 0.4 (blanco→blank)',1,0.4,{},null,4],
  ['sin nada, Cobertura pesada, dado 0.6 (blanco→blank)',2,0.6,{},null,4],
  ['Jink «use», Cobertura ligera, dado 0.4 (rojo→block): cancela todo',1,0.4,{jink:'use'},s=>{s.kwAdd=['Jink']},0],
  ['Jink «no», Cobertura ligera, dado 0.4 (blanco)',1,0.4,{jink:'no'},s=>{s.kwAdd=['Jink']},4],
  ['Jink «use», Cobertura ligera, dado 0.6 (rojo→surge, ligera no cuenta)',1,0.6,{jink:'use'},s=>{s.kwAdd=['Jink']},4],
  ['Jink «use», Cobertura pesada, dado 0.6 (rojo→surge, pesada cuenta): cancela todo',2,0.6,{jink:'use'},s=>{s.kwAdd=['Jink']},0],
  ['Hit the Dirt «use», Cobertura ligera, dado 0.4 (rojo→block)',1,0.4,{upHtD:'use'},s=>{s.upgrades=[HTD]},0],
  ['Hit the Dirt «no», Cobertura ligera, dado 0.4 (blanco)',1,0.4,{upHtD:'no'},s=>{s.upgrades=[HTD]},4],
  ['Hit the Dirt «use», Cobertura pesada, dado 0.6 (rojo→surge cuenta)',2,0.6,{upHtD:'use'},s=>{s.upgrades=[HTD]},0],
  ['Hit the Dirt «use», sin Cobertura (nada que tirar)',0,0.4,{upHtD:'use'},s=>{s.upgrades=[HTD]},4]];
 for(const[nm,smk,cv,ans,setup,e] of cases){const x=run(CA,ST,W,smk,cv,ans,setup);tick('C');if(x.err){chk(nm+' '+x.err,false);continue}
  chk(nm+': impactos tras Cobertura '+e+' (motor '+x.hits+'; cobertura '+(x.cov&&x.cov.cover)+')',x.hits===e)}
 const y=run(CA,ST,W,1,0.4,{jink:'use'},s=>{s.kwAdd=['Jink']});tick('J');chk('Jink «use»: ficha de Jink 1 en el defensor (motor '+y.jink+')',y.jink===1);
 const z=run(CA,ST,W,1,0.4,{jink:'no'},s=>{s.kwAdd=['Jink']});tick('J');chk('Jink «no»: sin ficha (motor '+z.jink+')',!z.jink)}
chk('cobertura '+JSON.stringify(cnt),cnt.C===10&&cnt.J===2);
console.log('ORÁCULO 597 (dados rojos de Cobertura: Jink, Hit the Dirt): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Dug In (requiere misión), Strongpoint Expertise (Tours), Rock Hound, Low Profile con dados rojos, Jink contra melee/Blast, Hit the Dirt solo con dados defensa blancos, Concussive (sin armas base), Death From Above, Pincer');
