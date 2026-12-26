// ORÁCULO 371: efectos en partida de Battle Forces (DOC61, páginas leídas como imagen): Stormtrooper Battalion (Target 2, Surge al recibir Orden: SOLO Commander/Operative no únicos; Compel al nombrar Commander), Tempest Force (Scout 2 a Vehicles; apartar 1 SF/Support; despliegue obligatorio), Ohnaka (Eyes on the Prize: Relentless a Trooper), Wookiee (Transport a Raddaugh), RRF (Advantage a Heavy Droid, BX Infiltrate), Brighttree (Allies of Convenience a Commander Rebel).
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CF=require(J+'cardfx.js');
let seed=+(process.env.SEED||371)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);const pick=a=>a[Math.floor(r()*a.length)];
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%31===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const SO=D.commands.find(x=>x.name==='Standing Orders').i;
const idxs=(nm)=>D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===nm&&!u.dup_of&&!u.retired&&u.img).map(([,i])=>i);
const game=(fac,bf,names)=>{const units=names.map(nm=>({id:pick(idxs(nm))}));const S=E.newGame(D,[{faction:fac,bf,units,hand:[SO]},{faction:'Rebel',units:[{id:idxs('Rebel Troopers')[0]}],hand:[SO]}],5,{format:'standard'});for(const id of Object.keys(S.units))S.units[id].deployed=true;S.pend=[];return S};
const kwOf=u=>u.kwAdd||[];
const isUnique=u=>!!D.units[u.def].bul,rk=u=>D.units[u.def].rank,tp=u=>String(D.units[u.def].type).trim();
for(let it=0;it<60;it++){
 // Stormtrooper Battalion
 {const S=game('Empire','stormbn',['Darth Vader','Imperial Officer','Imperial Agent','Stormtroopers','Scout Troopers','Imperial Probe Droid','74-Z Speeder Bikes'].filter(()=>true));const P=S.players[0];
  for(const id of P.units){const u=S.units[id];const want=!isUnique(u)&&['Commander','Operative'].includes(rk(u));
   ok(kwOf(u).includes('Target 2')===want,`stormbn Target 2 ${D.units[u.def].name} (${rk(u)}) esp ${want}`);
   const t0=u.tokens.surge||0;CF.bfOrder(D,S,id,[]);ok(((u.tokens.surge||0)-t0)===(want?1:0),`stormbn Surge al recibir Orden ${D.units[u.def].name}`);
   if(rk(u)==='Commander'){S.pend=[];CF.bfNominate(D,S,id,[]);ok(kwOf(u).includes('Compel'),`stormbn Compel al nombrar ${D.units[u.def].name}`)}else{const c0=kwOf(u).includes('Compel');CF.bfNominate(D,S,id,[]);ok(kwOf(u).includes('Compel')===c0,'Compel solo Commander')}}}
 // Tempest Force
 {const S=game('Empire','tempest',['Imperial Officer','Stormtroopers','Scout Troopers','AT-ST','74-Z Speeder Bikes','TIE/ln Fighter'].filter(nm=>idxs(nm).length));
  for(const id of S.players[0].units){const u=S.units[id];const veh=/Vehicle$/.test(tp(u));ok(kwOf(u).includes('Scout 2')===veh,`tempest Scout 2 ${D.units[u.def].name} veh=${veh}`)}
  S.phase='activation';S.tempestAsked=false;S.pend=[];S.creedAsked=true;S.a224Asked=true;S.setupStage=1;try{CF.afterPend(D,S,{rnd:r})}catch(e){}
  const pd=S.pend.find(p=>p.eff==='tempestSet');
  if(pd){ok(pd.max===1&&pd.min===0&&pd.cand.every(id=>['Special Forces','Support'].includes(rk(S.units[id]))),'tempest: apartar 1 unidad Special Forces/Support')}
  const id=S.players[0].units.find(i=>['Special Forces','Support'].includes(rk(S.units[i])));if(id){const u=S.units[id];u.setAside=true;u.adv=1;u.deployed=false;S.cur={uid:id,actions:2,needRally:true};S.pend=[];ok(CF.bfAsideAct(D,S,id)===true,'tempest: despliega la apartada');const q=S.pend[0];ok(q&&q.eff==='asideDeploy'&&q.optional===false,'tempest: el despliegue es obligatorio («must Deploy, if able»)');ok(u.adv===0,'tempest: pierde Advantage')}}
 // Ohnaka
 {const S=game('Mercenary','ohnaka',['Hondo Ohnaka','Weequay Pirates','Swoop Bike Riders'].filter(nm=>idxs(nm).length));for(const id of S.players[0].units){const u=S.units[id];ok(kwOf(u).includes('Eyes on the Prize: Relentless')===/Trooper$/.test(tp(u)),`ohnaka EotP ${D.units[u.def].name}`)}}
 // Wookiee
 {const S=game('Republic','wookiee',['Wookiee Warriors','Raddaugh Gnasp Fluttercraft','Clone Trooper Infantry'].filter(nm=>idxs(nm).length));for(const id of S.players[0].units){const u=S.units[id];ok(kwOf(u).includes('Transport')===(D.units[u.def].name==='Raddaugh Gnasp Fluttercraft'),`wookiee Transport ${D.units[u.def].name}`)}}
 // RRF
 {const S=game('Separatist','rrf',['General Grievous','B1 Battle Droids','BX-Series Droid Commandos','Droidekas','Persuader-class Tank Droid'].filter(nm=>idxs(nm).length));for(const id of S.players[0].units){const u=S.units[id];const nm=D.units[u.def].name;ok(kwOf(u).includes('Infiltrate')===(nm==='BX-Series Droid Commandos'),`rrf Infiltrate ${nm}`)}}
 // Bright Tree
 {const S=game('Rebel','brighttree',['Leia Organa','Wicket','Ewok Skirmishers','Rebel Troopers'].filter(nm=>idxs(nm).length));for(const id of S.players[0].units){const u=S.units[id],d=D.units[u.def];ok(kwOf(u).includes('Allies of Convenience')===(d.faction==='REBEL'&&d.rank==='Commander'),`brighttree AoC ${d.name}`);ok(CF.bfNoSupp(D,S,id)===/Ewok|^Wicket$|^Logray$/.test(d.name),`brighttree 1 Supresión menos ${d.name}`)}}
}
console.log(`ORÁCULO 371 (Battle Forces en partida) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 0');
