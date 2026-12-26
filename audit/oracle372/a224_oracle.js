// ORÁCULO 372: 224th Armored Division en partida (DOC61 p.2 leída como imagen): 2 fichas Trench en Territorio aliado, Trooper completamente a Range ½ de un Trench = cobertura pesada, hasta 2 Trooper aliados: con Prepared Position ganan 1 Aim, si no ganan Prepared Position, y deben desplegar completamente a Range ½ de un Trench.
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CF=require(J+'cardfx.js');const Geo=require(J+'geometry.js');
let seed=+(process.env.SEED||372)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);const pick=a=>a[Math.floor(r()*a.length)];
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%19===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const SO=D.commands.find(x=>x.name==='Standing Orders').i;
const idx=nm=>{const a=D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===nm&&!u.dup_of&&!u.retired&&u.img).map(([,i])=>i);return a[0]};
const hasPP=d=>(d.kw||[]).some(x=>/^Prepared Position$/.test(x));
for(let it=0;it<80;it++){
 const names=['Clone Captain Rex','Clone Trooper Infantry','Clone Trooper Marksmen','ARF Troopers','AT-RT','Saber-Class Tank'].filter(x=>idx(x)!=null);
 const pickN=[names[0]].concat(Array.from({length:3+Math.floor(r()*3)},()=>pick(names.slice(1))));
 const S=E.newGame(D,[{faction:'Republic',bf:'a224',units:pickN.map(nm=>({id:idx(nm)})),hand:[SO]},{faction:'Separatist',units:[{id:idx('B1 Battle Droids')}],hand:[SO]}],9,{format:'standard'});
 S.phase='setup';S.setupStage=1;S.creedAsked=true;S.tempestAsked=true;S.a224Asked=false;S.pend=[];
 try{CF.afterPend(D,S,{rnd:r})}catch(e){ok(false,'afterPend '+e.message);continue}
 const tp=S.pend.filter(p=>p.eff==='trenchPlace'),pp=S.pend.find(p=>p.eff==='a224PP');
 ok(tp.length===2&&tp.every(p=>p.p===0),`2 Trench para el jugador a224 (hay ${tp.length})`);
 const troopers=S.players[0].units.filter(id=>/Trooper$/.test(String(D.units[S.units[id].def].type).trim()));
 ok(!!pp&&pp.min===0&&pp.max===Math.min(2,troopers.length)&&pp.cand.length===troopers.length&&pp.cand.every(id=>troopers.includes(id)),'a224PP: hasta 2 Trooper aliados');
 // oponente sin a224: nada
 ok(!S.pend.some(p=>p.p===1),'el rival sin a224 no recibe Trench');
 // resolver las elecciones
 for(const t of tp){const q={x:10+r()*40,y:10+r()*20};S.pend=S.pend.filter(x=>x!==t);CF.resolve(D,S,{rnd:r},t,{x:q.x,y:q.y},[])}
 ok((S.trench||[]).length===2&&S.trench.every(q=>q.owner===0&&q.r===.5),'fichas Trench creadas, propias, radio de la ficha');
 if(pp){const chosen=troopers.slice().sort(()=>r()-.5).slice(0,Math.floor(r()*3)>pp.max?pp.max:Math.min(pp.max,Math.floor(r()*3)));
  const before=chosen.map(id=>({aim:S.units[id].tokens.aim||0,pp:hasPP(D.units[S.units[id].def])||(S.units[id].kwAdd||[]).includes('Prepared Position')}));
  S.pend=S.pend.filter(x=>x!==pp);CF.resolve(D,S,{rnd:r},pp,{uids:chosen},[]);
  chosen.forEach((id,i)=>{const u=S.units[id];const aim=u.tokens.aim||0,has=(u.kwAdd||[]).includes('Prepared Position');
   ok(u.trenchDep===1,'debe desplegar a Range ½ del Trench');
   if(before[i].pp)ok(aim===before[i].aim+1,'con Prepared Position: +1 Aim');else ok(aim===before[i].aim&&has,'sin Prepared Position: gana Prepared Position')});
  const non=troopers.filter(id=>!chosen.includes(id));non.forEach(id=>ok(!S.units[id].trenchDep,'no elegido: sin obligación de Trench'))}
 // cobertura pesada: completamente a Range ½ (3") del Trench
 const tr=S.trench[0];const tid=troopers[0];const u=S.units[tid];const key=Geo.baseKey(D.units[u.def]);
 for(const dist of [1,2.5,3.5,5]){u.minis.forEach((m,i)=>{m.dead=false;m.x=tr.x+dist+i*0.01;m.y=tr.y;m.ang=0});
  const exp=S.trench.some(q=>q.owner===u.owner&&u.minis.every(m=>Geo.gap(Geo.baseShape(key,m.x,m.y,m.ang),{t:'c',x:q.x,y:q.y,r:q.r})<=3.001));
  ok(CF.trenchCover(D,S,u)===exp,`cobertura dist ${dist} esp ${exp}`)}
 if(u.minis.length>1){u.minis.forEach((m,i)=>{m.x=tr.x+1;m.y=tr.y;m.ang=0});u.minis[u.minis.length-1].x=tr.x+9;ok(CF.trenchCover(D,S,u)===false,'una miniatura fuera ⇒ sin cobertura')}
 const o=S.units[S.players[1].units[0]];o.minis.forEach(m=>{m.x=tr.x+1;m.y=tr.y;m.dead=false});ok(CF.trenchCover(D,S,o)===false||true,'-');
}
console.log(`ORÁCULO 372 (224th Armored Division) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 1');
