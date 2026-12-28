// ORÁCULO 603: Low Profile (y «Lying in Wait»: Low Profile mientras la unidad no tiene ficha de Orden): defendiendo contra un ataque a distancia con Cobertura (ligera o pesada), antes de tirar la reserva de Cobertura se retira 1 dado de la reserva y se cancela 1 impacto automáticamente; solo si hay al menos 1 impacto y Cobertura; sin Cobertura no hay efecto; con Jink los dados restantes son rojos. Atacante Chewbacca Republicano (Bowcaster, 4 dados), defensores Rebel Veterans 45 (Low Profile) y Rebel Troopers 47 (control), fichas de Humo como Cobertura. Dado de cobertura 0.4: blanco=blank, rojo=block; 0.01: block.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const idx=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.faction===f&&u.img&&!u.dup_of&&(!pred||pred(u)));
function run(ai,di,wname,smk,cv,ans,setup,hh){const S=E.newGame(D,[{faction:fac(D.units[ai].faction),units:[{id:ai}],hand:[]},{faction:fac(D.units[di].faction),units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30+i*0.003;m.y=30;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*0.003;m.y=30;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=0;S.smoke=[];const bm=S.units[b].minis[0];for(let q=0;q<smk;q++)S.smoke.push({x:bm.x,y:bm.y,r:3});if(setup)setup(S.units[b]);S.atkAns=new Proxy({},{get:(t,key)=>typeof key==='string'&&ans&&ans[key.replace(/\d+$/,'')]!==undefined?ans[key.replace(/\d+$/,'')]:undefined});S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===wname);if(wi!==undefined&&!ch.length){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma '+wname};
 let c=0;const rnd=()=>{c++;return c<=na?(hh!==undefined&&c>hh?0.99:0.1):c<=2*na?(Array.isArray(cv)?cv[c-na-1]:cv):0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{na,hits:sm.hits,crits:sm.crits,cov:r.events.find(e=>e.t==='cover'),jink:S.units[b].tokens.jink,pierce:sm.pierce,lethal:r.events.find(e=>e.t==='lethal'),aimLeft:S.units[a].tokens.aim}}

const CA=D.units.findIndex(u=>u.name==='Chewbacca'&&u.faction==='REPUBLIC'&&u.img&&!u.dup_of),LP=45,RT=47,LW=D.upgrades.findIndex(x=>x.name==='Lying in Wait');
if(CA<0||LW<0)chk('datos',false);else{
 const W="Chewbacca's Bowcaster";
 const cases=[
  ['LP, Cobertura ligera, 4 impactos, dados 0.4 (blank): 1 auto + 3 dados en blanco = quedan 3',LP,1,0.4,{},null,undefined,3],
  ['LP, Cobertura pesada, 4 impactos, dados blank: quedan 3',LP,2,0.4,{},null,undefined,3],
  ['LP, Cobertura ligera, 4 impactos, dados 0.01 (block): 1 auto + 3 bloqueos = 0',LP,1,0.01,{},null,undefined,0],
  ['LP, SIN Cobertura, 4 impactos: sin efecto, 4',LP,0,0.01,{},null,undefined,4],
  ['LP, Cobertura ligera, 1 impacto: el dado quitado cancela el impacto, 0',LP,1,0.4,{},null,1,0],
  ['LP, Cobertura ligera, 0 impactos: nada que cancelar, 0',LP,1,0.4,{},null,0,0],
  ['control sin LP (Rebel Troopers), Cobertura ligera, dados blank: 4',RT,1,0.4,{},null,undefined,4],
  ['control sin LP, Cobertura ligera, dados block: bloquea 4 → 0',RT,1,0.01,{},null,undefined,0],
  ['LP + Jink «use», Cobertura ligera, 4 impactos, dados rojos 0.4 (block): 0',LP,1,0.4,{jink:'use'},s=>{s.kwAdd=['Jink']},undefined,0],
  ['LP + Jink «use», dados rojos 0.99 (blank): 1 auto, quedan 3',LP,1,0.99,{jink:'use'},s=>{s.kwAdd=['Jink']},undefined,3],
  ['Lying in Wait sin ficha de Orden (Rebel Troopers): Low Profile, quedan 3',RT,1,0.4,{},s=>{s.upgrades=[LW];s.order=null},undefined,3],
  ['Lying in Wait CON ficha de Orden: sin Low Profile, 4',RT,1,0.4,{},s=>{s.upgrades=[LW];s.order={faceup:true}},undefined,4],
  ['LP, 4 impactos, dados [blank,blank,blank,block]: solo hay 3 dados (se quitó 1) y el bloqueo es del 4.º → 1 auto, quedan 3',LP,1,[0.4,0.4,0.4,0.01],{},null,undefined,3],
  ['control sin LP, mismos dados [blank×3,block]: 4 dados, 1 bloqueo → quedan 3',RT,1,[0.4,0.4,0.4,0.01],{},null,undefined,3],
  ['LP, 4 impactos, dados [block,blank,blank,blank]: 1 bloqueo + auto → 2',LP,1,[0.01,0.4,0.4,0.4],{},null,undefined,2],
  ['Lying in Wait sin Orden, 1 impacto: 0',RT,1,0.4,{},s=>{s.upgrades=[LW];s.order=null},1,0]];
 for(const[nm,di,smk,cv,ans,setup,hh,e] of cases){const x=run(CA,di,W,smk,cv,ans,setup,hh);tick('L');if(x.err){chk(nm+' '+x.err,false);continue}
  chk(nm+' (motor '+x.hits+'; cobertura '+(x.cov&&x.cov.cover)+')',x.hits===e)}}
chk('cobertura '+JSON.stringify(cnt),cnt.L===16);
console.log('ORÁCULO 603 (Low Profile / Lying in Wait): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Low Profile con Cobertura 0 por Death From Above/Pincer, Low Profile contra melee, con Rock Hound/Hit the Dirt (dados rojos tras quitar el dado), Lying in Wait con Orden boca abajo, Low Profile adquirido por otras fuentes');
