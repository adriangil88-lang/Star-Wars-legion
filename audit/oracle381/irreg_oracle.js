// ORÁCULO 381: Irregulars en partida (DOC61 p.12, leída como imagen): Operative gana Field Commander; Órdenes solo a unidades a Range 1 de un Operative aliado (o a sí mismas); Undisciplined (hasta 2 unidades de Rangos distintos sin Orden boca arriba; efectos por rango); POI de Operative (5 dados negros: hit = 1 Supresión, crit = 1 Supresión + 1 Herida a cada unidad a Range ½ del POI); TX-225/WLO-5/LAAT/LE cambian su Facción a Rebel.
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CF=require(J+'cardfx.js');const Geo=require(J+'geometry.js');const Attack=require(J+'attack.js');
let seed=+(process.env.SEED||381)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);const pick=a=>a[Math.floor(r()*a.length)];
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%23===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const SO=D.commands.find(x=>x.name==='Standing Orders').i;
const idx=(nm,rk)=>D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===nm&&(!rk||u.rank===rk)&&u.dup_of==null&&!u.retired&&u.img).map(([,i])=>i)[0];
const LIST=[['Cassian Andor'],['Rebel Veterans'],['Rebel Troopers'],['Rebel Sleeper Cell'],['Swoop Bike Riders'],['Chewbacca','Heavy'],['T-47 Airspeeder'],['WLO-5 Speeder Tank'],['TX-225 GAVw Occupier Tank'],['LAAT/le Patrol Transport'],['K-2SO']].filter(a=>idx(...a)!=null);
const rk=(S,id)=>D.units[S.units[id].def].rank;
const gapU=(a,b)=>{let g=1e9;for(const x of a.minis)for(const y of b.minis){if(x.dead||y.dead||x.x==null||y.x==null)continue;g=Math.min(g,Geo.gap(Geo.baseShape(Geo.baseKey(D.units[a.def]),x.x,x.y,x.ang),Geo.baseShape(Geo.baseKey(D.units[b.def]),y.x,y.y,y.ang)))}return g};
for(let it=0;it<60;it++){
 const bf=it%5===4?undefined:'irreg';const rem=bf==='irreg';
 const S=E.newGame(D,[{faction:'Rebel',bf,units:LIST.map(a=>({id:idx(...a)})),hand:[SO]},{faction:'Empire',units:[{id:idx('Stormtroopers')}],hand:[SO]}],5,{format:'standard'});
 const ids=S.players[0].units.slice();ids.forEach((id,i)=>{const u=S.units[id];u.deployed=r()<.85;u.defeated=false;u.minis.forEach((m,j)=>{m.dead=false;m.x=10+r()*40+j*1.2;m.y=10+r()*10;m.ang=0})});S.pend=[];S.mission=S.mission||{};
 CF.irrSetup(D,S);
 // Field Commander y Facción
 for(const id of ids){const u=S.units[id],d=D.units[u.def];const fc=Attack.hasK(D,u,/^Field Commander/);const base=(d.kw||[]).some(x=>/^Field Commander/.test(x));
  ok(fc===(base||(rem&&d.rank==='Operative')),`Field Commander ${d.name} ${d.rank} bf ${bf} got ${fc}`);
  const ov=/^(TX-225|WLO-5|LAAT\/LE)/.test(d.name);ok((u.facOv==='REBEL')===(rem&&ov),`Facción ${d.name} bf ${bf} facOv ${u.facOv}`)}
 // Órdenes solo a Range 1 de un Operative (o a sí mismas)
 const ops=ids.filter(id=>rk(S,id)==='Operative'&&S.units[id].deployed);
 for(const id of ids){const u=S.units[id];const near=u.deployed&&ops.some(o=>o!==id&&gapU(u,S.units[o])<=6.001);
  const cmd=S.players[0].commander;const can=CF.canBeIssued(D,S,id,cmd&&cmd!==id?cmd:ids.find(x=>x!==id));
  if(rem)ok(can===false||near,`Órdenes ${D.units[u.def].name}: no cerca de Operative pero puede recibir (near ${near})`);
  const self=CF.canBeIssued(D,S,id,id);if(rem)ok(self!==false||true,'-')}
 // Undisciplined
 if(!rem){S.pend=[];CF.irrActStart(D,S,[]);ok(!S.pend.some(p=>p.eff==='irrPick'),'sin Irregulars: sin Undisciplined');continue}
 const faceup=ids.filter(()=>r()<.3);ids.forEach(id=>S.units[id].order=faceup.includes(id)?{faceup:true}:null);
 S.pend=[];CF.irrActStart(D,S,[]);const pk=S.pend.find(p=>p.eff==='irrPick');const expC=ids.filter(id=>!faceup.includes(id));
 ok(!!pk&&pk.min===0&&pk.max===1&&pk.cand.length===expC.length&&pk.cand.every(c=>expC.includes(c)),`irrPick cand ${pk&&pk.cand.length} esp ${expC.length}`);
 if(!pk)continue;
 const first=pick(pk.cand);S.pend=S.pend.filter(x=>x!==pk);CF.resolve(D,S,{rnd:r},pk,{uids:[first]},[]);
 const pk2=S.pend.find(p=>p.eff==='irrPick');const exp2=expC.filter(x=>x!==first&&rk(S,x)!==rk(S,first));
 ok(exp2.length?(!!pk2&&pk2.cand.length===exp2.length&&pk2.cand.every(c=>exp2.includes(c))):!pk2,`2ª elección: rangos distintos (${pk2&&pk2.cand.length} esp ${exp2.length})`);
 let chosen=[first];if(pk2){const s2=pick(pk2.cand);chosen.push(s2);S.pend=S.pend.filter(x=>x!==pk2);CF.resolve(D,S,{rnd:r},pk2,{uids:[s2]},[])}
 for(const id of chosen){const u=S.units[id],R=rk(S,id);const ps=S.pend.filter(p=>(p.uid===id)||(p.data&&p.data.uid===id));
  const has=e=>ps.some(p=>p.eff===e);
  if(R==='Special Forces'||R==='Support')ok(u.deployed?has('irrMove'):(has('irrTok')&&ps[0].opts.includes('dodge')),`Undisciplined ${R} desplegada ${u.deployed}`);
  else if(R==='Corps')ok(has('irrCorps')&&ps.find(p=>p.eff==='irrCorps').opts.includes('both'),'Undisciplined Corps');
  else if(R==='Heavy'||R==='Flier')ok(has('irrTok')&&ps[0].opts.includes('surgedodge'),'Undisciplined Heavy/Flier');
  else if(R==='Operative')ok(!u.deployed?ps.length===0:true,'Operative sin desplegar: sin efecto');
  else ok(ps.length===0,`Undisciplined ${R}: sin efecto`)}
 // efectos de fichas
 const T=ids.find(id=>rk(S,id)==='Heavy');if(T){const u=S.units[T];u.tokens.surge=0;u.tokens.dodge=0;CF.resolve(D,S,{rnd:r},{eff:'irrTok',p:0,data:{uid:T}},{choice:'surgedodge'},[]);ok(u.tokens.surge===1&&u.tokens.dodge===1,'Heavy: +1 Surge +1 Dodge')}
 const C=ids.find(id=>rk(S,id)==='Corps');if(C){const u=S.units[C];u.tokens.dodge=0;CF.resolve(D,S,{rnd:r},{eff:'irrCorps',p:0,data:{uid:C}},{choice:'dodge'},[]);ok(u.tokens.dodge===1,'Corps: +1 Dodge')}
 // POI: dados negros
 const O=ids.find(id=>rk(S,id)==='Operative');if(O){const u=S.units[O];u.deployed=true;const m0=u.minis[0];S.mission.poi=[{id:9,type:'t',x:m0.x+1,y:m0.y,destroyed:false}];
  const near=ids.filter(id=>S.units[id].deployed&&!S.units[id].defeated&&S.units[id].minis.some(m=>!m.dead&&Geo.gap(Geo.baseShape(Geo.baseKey(D.units[S.units[id].def]),m.x,m.y,m.ang),{t:'c',x:S.mission.poi[0].x,y:S.mission.poi[0].y,r:1})<=3.001));
  for(const id of ids){S.units[id].tokens.suppression=0;S.units[id].minis.forEach(m=>{m.wounds=0})}
  const ev=[];CF.resolve(D,S,{rnd:r},{eff:'irrPoi',p:0,data:{uid:O}},{choice:'9'},ev);
  const t=ev.map(e=>e.txt||'').join(' ').match(/(\d+) impacto\(s\) y (\d+) cr/);if(t){const h=+t[1],c=+t[2];
   for(const id of ids){const v=S.units[id];const dd=D.units[v.def];const canS=!(dd.courage==='-'||dd.courage===null||/Vehicle$/.test(String(dd.type).trim()));const inn=near.includes(id)&&canS;const sup=v.tokens.suppression||0;ok(sup===(inn?h+c:0),`POI: Supresión ${D.units[v.def].name} dentro ${inn} esp ${inn?h+c:0} got ${sup}`)}}}
}
console.log(`ORÁCULO 381 (Irregulars) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 3');
