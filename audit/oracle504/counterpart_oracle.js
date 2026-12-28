// ORÁCULO 504: reglas de Counterpart (FAQ kw «Counterpart»): miniatura añadida con umbral propio; Heridas (puede recibirlas en lugar de otra, debe recibirla si derrotaría a la última no-Counterpart, el líder puede si es la única no-Counterpart); armas solo de su propia carta; al caer la Counterpart la unidad pierde sus palabras clave/efectos.
global.window=global;const R0=require('path').join(__dirname,'../../');
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
let n=0,bad=0;const MUT=process.env.MUT==='a';
const chk=(ok,msg)=>{n++;if(MUT&&n%7===0)ok=!ok;if(!ok){bad++;console.log('VIOLACIÓN',msg)}};
const FAQ=require(R0+'data/faq.json');chk(/Counterpart/.test(FAQ.kw['Counterpart']||''),'FAQ Counterpart presente');
const cps=D.upgrades.map((u,i)=>[u,i]).filter(([u])=>u.cpw);
chk(cps.length>=5,'hay Counterparts: '+cps.length);
const empire=D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img);
let usedWeapon=0,woundScen=0,lostKw=0;
for(const [up,ui] of cps){
 const names=(up.restr&&up.restr.include&&up.restr.include.unit)||[];
 const hosts=D.units.map((u,i)=>[u,i]).filter(([u])=>names.some(nm=>nm===u.name)&&!u.dup_of);
 for(const [hu,hi] of hosts){
  const adds=[];const hold=D.upgrades.map((x,j)=>[x,j]).filter(([x,j])=>/Heavy Weapon/.test(x.type)&&x.restr&&x.restr.include&&(x.restr.include.unit||[]).includes(hu.name)&&/Add 1 /.test(x.txt||'')&&x.name!=='Wrecker');
  const ups=(hu.nmini?[]:hold.slice(0,1).map(x=>x[1])).concat([ui]);
  let S;try{S=E.newGame(D,[{faction:hu.faction[0]+hu.faction.slice(1).toLowerCase(),units:[{id:hi,upgrades:ups}],hand:[]},{faction:'Empire',units:[{id:empire}],hand:[]}],5,{})}catch(e){chk(false,up.name+'/'+hu.name+': newGame falla '+e.message);continue}
  const U=S.units.u1;if(!U){continue}
  const cpIdx=U.minis.findIndex(m=>m.cp);
  chk(cpIdx>=0&&U.minis[cpIdx].wt===up.cpw&&U.minis[cpIdx].up===ui,up.name+'/'+hu.name+': miniatura Counterpart con umbral '+up.cpw);
  if(cpIdx<0)continue;
  const nc=U.minis.map((m,i)=>m.cp?-1:i).filter(i=>i>=0);
  chk(nc.length===(hu.nmini||0)+(hu.nmini?0:ups.length-1),up.name+'/'+hu.name+': minis no-Counterpart '+nc.length);
  // Heridas
  if(nc.length===1){woundScen++;const L=nc[0];const w0=At.wThr(D,U,L);
   let o=At.woundOptions(D,U);chk(o.includes(L)&&o.includes(cpIdx),up.name+'/'+hu.name+': el líder único y la Counterpart pueden recibir la Herida');
   U.minis[L].wounds=w0-1;o=At.woundOptions(D,U);chk(o.length===1&&o[0]===cpIdx,up.name+'/'+hu.name+': si la Herida derrota a la última no-Counterpart debe ir a la Counterpart: '+o);U.minis[L].wounds=0}
  else if(nc.length>1){woundScen++;let o=At.woundOptions(D,U);chk(o.includes(cpIdx),up.name+'/'+hu.name+': la Counterpart puede recibir la Herida en lugar de una no-Counterpart');chk(!o.includes(0)||nc.length===1,'líder excluido con varias no-Counterpart')}
  // Armas por miniatura
  for(const dx of [1.2,1.6,2.5,4,7]){const S2=JSON.parse(JSON.stringify(S));const A=S2.units.u1,B=S2.units.u2;A.deployed=B.deployed=true;
   A.minis.forEach((m,j)=>{m.x=20+j*1.3;m.y=20;m.ang=0});B.minis.forEach((m,j)=>{m.x=20+dx;m.y=20+j*1.3;m.ang=Math.PI});
   let po;try{po=At.poolOptions(D,S2,'u1','u2',false,false)}catch(e){continue}if(!po||!po.eligible)continue;
   const W=At.weaponsOf(D,A);
   for(const el of po.eligible){const own=A.minis[el.mini].cp;for(const wi of el.weapons){const w=W[wi];
     if(own){usedWeapon++;chk(w.minis&&w.minis.includes(el.mini),up.name+'/'+hu.name+' dx'+dx+': la Counterpart usa un arma que no es de su carta: '+w.n)}
     else if(w.minis){chk(w.minis.includes(el.mini),up.name+'/'+hu.name+': una miniatura usa un arma de otra miniatura: '+w.n)}}}}
  // Al caer la Counterpart: pierde palabras clave/efectos de la carta Counterpart
  {const T=JSON.parse(JSON.stringify(S));const A=T.units.u1;const kwsBefore=At.ukw(D,A).length;A.minis[cpIdx].dead=true;const kwsAfter=At.ukw(D,A);
   const txt=up.txt||'';const hasKw=/(Recharge|Shielded|Small|Observe|Distract|Calculate|Hunted|Latent|Squad Too)/.test(txt);
   chk(!At.upHas(D,A,up.name),up.name+'/'+hu.name+': con la Counterpart derrotada la mejora deja de estar activa');lostKw++}
 }}
chk(usedWeapon>=1,'el banco alcanzó armas de Counterpart: '+usedWeapon);chk(woundScen>=4,'escenarios de Heridas '+woundScen);
console.log('ORÁCULO 504 (Counterpart) : '+n+' comprobaciones');console.log(bad?'VIOLACIONES '+bad:'SIN VIOLACIONES');
console.log('UNVERIFIED: armas de cartas de Mando con Counterpart (solo la no-Counterpart); keywords de la carta Counterpart al caer (solo se comprueba upHas).');
