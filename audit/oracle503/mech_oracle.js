// ORÁCULO 503 (FAQ Mechanized Infantry): al empezar la Fase de Activación cada unidad con la palabra clave puede elegir una unidad Vehículo aliada DISTINTA a Range 2; ambas ganan 1 Aim o 1 Dodge.
global.window=global;const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const FAQ=JSON.parse(fs.readFileSync(J+'/../data/faq.json'));
let n=0,bad=0;const MUT=process.env.MUT==='a';
const chk=(ok,msg)=>{n++;if(MUT&&n%4===0)ok=!ok;if(!ok){bad++;console.log('VIOLACIÓN',msg)}};
chk(/Mechanized Infantry keyword may choose a different allied vehicle unit within 2/.test(FAQ.kw['Mechanized Infantry']),'texto FAQ localizado');
const GEN=[0,6,22,29,34,37,47];
const ap=(S,a)=>E.apply(D,S,a);const clone=o=>JSON.parse(JSON.stringify(o));
const ids=(S,p)=>S.players[p].units;const rankOf=(S,id)=>D.units[S.units[id].def].rank;
const settle=T=>{let g=0;while(T.pend&&T.pend[0]&&g++<8){const q=T.pend[0];const r=ap(T,q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts.includes('me')?'me':q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)});if(r.error)break;T=r.state}return T};
const play=(S,c0,c1)=>{let R=ap(S,{t:'selectCard',p:0,card:c0});if(R.error)return R;return ap(R.state,{t:'selectCard',p:1,card:c1})};
const ARF=122,MARK=138,WLO=124,COMM=112,COD=D.upgrades.findIndex(u=>u.name==='Clone Commander Cody');
const kwMech=D.upgrades[COD]&&/gains Mechanized Infantry/.test(D.upgrades[COD].txt);chk(kwMech,'la mejora de Cody concede Mechanized Infantry');
// escena: p0 = [ARF(+Cody), unidad B, unidad C, Comandante]; el resto fijo
function scene(withCody,bId,cId,farB){
 const S=E.newGame(D,[{faction:'Republic',units:[{id:ARF,upgrades:withCody?[COD]:[]},{id:bId},{id:cId},{id:COMM}],hand:GEN.slice()},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img)},{id:D.units.findIndex(u=>u.name==='AT-ST'&&u.img)}],hand:GEN.slice()}],5,{});
 for(const p of [0,1])S.players[p].units.forEach((id,k)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,j)=>{m.x=3+k*7+j*1.3;m.y=p?30:6;m.ang=0})});
 if(farB){S.units[S.players[0].units[1]].minis.forEach((m,j)=>{m.x=60+j*1.3;m.y=6})}
 S.phase='command';S.sub='select';S.turn=null;S.priority=null;S.pend=[];S.round=1;return S}
function toAct(S){let T=settle(play(S,34,47).state);for(const p of [T.turn,1-T.turn]){T=settle(T);const us=ids(T,p).filter(id=>!T.units[id].defeated);const nom=us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us[0];T=settle(ap(T,{t:'nominate',p,uid:nom}).state)}
 for(let g=0;g<2;g++){const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order&&!D.units[T.units[id].def].aff);const r=ap(T,{t:'issue',p,uids:fr.slice(0,cnt)});if(r.error)return null;T=r.state;if(g===0)T=settle(T)}
 return T}
const mech=T=>(T.pend||[]).find(q=>q.eff==='mechPick');
let reached=0;
// 1) con Cody + vehículo cercano: pend con candidato solo el vehículo (no la infantería de la unidad C ni enemigos)
{const S=scene(true,WLO,MARK,false);const T=toAct(S);
 if(!T){chk(false,'no se llegó a la fase de Activación')}else{
  const a=ids(T,0)[0],b=ids(T,0)[1],c=ids(T,0)[2];const q=mech(T);reached++;
  chk(!!q,'con Cody y un Vehículo aliado a Range 2 aparece la elección Mechanized Infantry (fase '+T.phase+', pend '+JSON.stringify((T.pend||[]).map(x=>x.eff))+')');
  if(q){chk(q.cand.includes(b)&&!q.cand.includes(c)&&!q.cand.includes(a),'candidatos = solo vehículos aliados distintos de la propia unidad: '+q.cand);chk(q.max===1&&q.min===0,'elección opcional de 1 unidad');
   const aim0=[T.units[a].tokens.aim,T.units[b].tokens.aim],dd0=[T.units[a].tokens.dodge,T.units[b].tokens.dodge];
   let r=ap(T,{t:'decide',p:q.p,uids:[b]});chk(!r.error,'responder con el vehículo es válido '+(r.error||''));let T2=r.state;
   const c1=(T2.pend||[]).filter(x=>x.eff==='upActOpt'&&x.data.name==='Mechanized Infantry');chk(c1.length===2,'se piden 2 fichas (una por unidad): '+c1.length);
   chk(c1.some(x=>x.data.uid===a)&&c1.some(x=>x.data.uid===b),'las fichas son para la infantería y para el vehículo elegido');
   let g=0;while(T2.pend&&T2.pend[0]&&T2.pend[0].eff==='upActOpt'&&g++<4){const x=T2.pend[0];const ch=x.data.uid===a?'aim':'dodge';const r2=ap(T2,{t:'decide',p:x.p,choice:ch});if(r2.error)break;T2=r2.state}
   chk(T2.units[a].tokens.aim===aim0[0]+1&&T2.units[b].tokens.dodge===dd0[1]+1,'infantería +1 Aim y vehículo +1 Dodge según lo elegido');
   chk(T2.units[a].tokens.dodge===dd0[0]&&T2.units[b].tokens.aim===aim0[1],'no ganan más fichas de las debidas');
   // omitir
   const r3=ap(T,{t:'decide',p:q.p,uids:[]});chk(!r3.error&&!(r3.state.pend||[]).some(x=>x.data&&x.data.name==='Mechanized Infantry'),'elegir 0 unidades: no hay fichas (opcional)');}}}
// 2) vehículo fuera de Range 2: no hay elección
{const S=scene(true,WLO,MARK,true);const T=toAct(S);if(T){reached++;chk(!mech(T),'sin Vehículo aliado a Range 2 no hay elección')}}
// 3) sin Cody: no hay elección
{const S=scene(false,WLO,MARK,false);const T=toAct(S);if(T){reached++;chk(!mech(T),'sin la palabra clave no hay elección')}}
// 4) sin vehículos aliados (solo infantería cerca): no hay elección
{const S=scene(true,MARK,MARK,false);const T=toAct(S);if(T){reached++;chk(!mech(T),'si solo hay infantería aliada cerca no hay elección')}}
chk(reached>=4,'el banco llegó a la Fase de Activación en las 4 escenas: '+reached);
console.log('ORÁCULO 503 (FAQ Mechanized Infantry): '+n+' comprobaciones');console.log(bad?'VIOLACIONES '+bad:'SIN VIOLACIONES');
console.log('UNVERIFIED: cada unidad (infantería y vehículo) elige su propia ficha Aim/Dodge ("each … gain 1 Aim token or 1 Dodge token"); la IA elige al azar/la primera opción; otras fuentes de Mechanized Infantry (solo Cody y el rasgo Armored Support de Clones personalizados).');
