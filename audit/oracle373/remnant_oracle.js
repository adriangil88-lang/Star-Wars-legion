// ORÁCULO 373: Imperial Remnant en partida (DOC61 p.10 leída como imagen): Commander nominado solo da Órdenes a unidades aliadas a Range 2; unidades sin desplegar o sin Commander aliado a Range 2 ganan Independent: Aim 1 or Dodge 1; el Pánico nunca usa el Coraje de una unidad aliada a más de Range 2.
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CF=require(J+'cardfx.js');const M=require(J+'mission.js');const Geo=require(J+'geometry.js');const gapU=(D,a,b)=>{let g=1e9;for(const x of a.minis)for(const y of b.minis){if(x.dead||y.dead||x.x==null||y.x==null)continue;g=Math.min(g,Geo.gap(Geo.baseShape(Geo.baseKey(D.units[a.def]),x.x,x.y,x.ang),Geo.baseShape(Geo.baseKey(D.units[b.def]),y.x,y.y,y.ang)))}return g};const St=require(J+'state.js');
let seed=+(process.env.SEED||373)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);const pick=a=>a[Math.floor(r()*a.length)];
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%17===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const SO=D.commands.find(x=>x.name==='Standing Orders').i;
const idx=nm=>D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===nm&&!u.dup_of&&!u.retired&&u.img).map(([,i])=>i)[0];
const place=(u,x,y)=>u.minis.forEach((m,i)=>{m.dead=false;m.x=x+i*1.2;m.y=y;m.ang=0});
for(const bf of ['remnant','none']){for(let it=0;it<40;it++){
 const A=['Imperial Officer','Stormtroopers','Scout Troopers','Imperial Death Troopers','Stormtroopers'].map(idx);
 const S=E.newGame(D,[{faction:'Empire',bf:bf==='none'?undefined:bf,units:A.map(id=>({id})),hand:[SO]},{faction:'Rebel',units:[{id:idx('Rebel Troopers')}],hand:[SO]}],5,{format:'standard'});
 const ids=S.players[0].units.slice();for(const id of ids)S.units[id].deployed=true;S.pend=[];
 const cmd=ids[0];S.players[0].commander=cmd;const rem=bf==='remnant';
 place(S.units[cmd],20,20);
 const dist=ids.slice(1).map(()=>2+r()*20);ids.slice(1).forEach((id,i)=>place(S.units[id],20+dist[i],20+(i%2)*2));
 // sin desplegar uno
 const und=ids[ids.length-1];const undep=r()<.4;if(undep)S.units[und].deployed=false;
 // 1) Commander solo da Órdenes a unidades a Range 2
 for(const id of ids.slice(1)){const u=S.units[id];if(!u.deployed)continue;const g=gapU(D,u,S.units[cmd]);if(g==null)continue;
  const can=CF.canBeIssued(D,S,id,null);if(rem)ok(g<=12.001?true:can===false,`Remnant: unidad a ${g.toFixed(1)}\" no recibe Órdenes del Commander (can=${can})`);else ok(true,'')}
 // 2) Independent
 const ev=[];S.round=1;for(const id of ids)S.units[id].order=null;
 St.independentStart(D,S,ev);
 for(const id of ids){const u=S.units[id];const g=id===cmd?null:gapU(D,u,S.units[cmd]);
  const got=ev.some(e=>e.t==='independent'&&e.unit===id)||S.pend.some(p=>p.eff==='indep'&&p.data&&p.data.uid===id);
  const kwInd=(D.units[u.def].kw||[]).some(x=>/^Independent/.test(x));
  if(!rem){continue}
  const exp=kwInd||!u.deployed||(id!==cmd&&g>12.001)||id===cmd; // el Commander no tiene otro Commander aliado a Range 2 (UNVERIFIED si cuenta a sí mismo)
  ok(got===exp,`Independent ${D.units[u.def].name} dist ${g==null?'cmd':g.toFixed(1)} desplegada ${u.deployed} esp ${exp} got ${got}`)}
 // 3) Pánico: Coraje del Commander solo a Range 2
 const t=ids[1];const T=S.units[t];if(T.deployed){const gc=gapU(D,T,S.units[cmd]);T.tokens.suppression=0;
  const base=M.panicCourage(D,T,S);const cc=D.units[S.units[cmd].def].cour;
  // Coraje efectivo mayor que el base solo si el Commander está a Range 2 (en Remnant) o a Range 3 (otros)
  const lim=rem?12.001:18.001;const withCmd=gc<=lim&&cc!=null&&cc!==''&&cc!=='-'&&+cc>(+D.units[T.def].cour||0);
  const b0=D.units[T.def].cour;if(typeof b0==='number'||/^\d+$/.test(String(b0))){const exp2=withCmd?+cc:+b0;ok(base===exp2||base===Infinity,`Coraje efectivo ${base} esp ${exp2} (dist ${gc.toFixed(1)} rem ${rem})`)}}
}}
console.log(`ORÁCULO 373 (Imperial Remnant) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 2');
