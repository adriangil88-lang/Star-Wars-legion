// ORÁCULO 996: Tip of the Spear — «When this unit is issued an Order, an allied unit within Range 1 may remove up to 1 Suppression token.» Sin «other»: la propia unidad cuenta (reglamento p.12: un objeto siempre está dentro de cualquier Range de sí mismo). Candidatas = unidades aliadas con ≥1 Supresión a Range 1 (6″) de la portadora, incluida ella.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const clone=o=>JSON.parse(JSON.stringify(o));
const mk=()=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:79,upgrades:[109]},{id:103,upgrades:[]},{id:103,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]}],hand:[]}],3,{});S.format='standard';for(const id in S.units){const u=S.units[id];u.deployed=true;u.tokens=u.tokens||{};u.tokens.suppression=0}
 const put=(id,x,y)=>S.units[id].minis.forEach((m,i)=>{m.x=x+i*1.2;m.y=y;m.ang=0});put('u1',20,10);put('u2',24,10);put('u3',50,10);put('u4',60,30);return S};
const cands=S=>{S.pend=[];const ev=[];CF.orderFx(D,S,'u1',ev);const pd=(S.pend||[]).find(q=>q.eff==='upGive'&&q.data&&q.data.up==='Tip of the Spear');return pd?pd.opts.filter(o=>o!=='skip').sort():null};
const j=a=>JSON.stringify(a);
{const S=mk();S.units.u1.tokens.suppression=1;S.units.u2.tokens.suppression=0;const c=cands(S);chk('solo la portadora suprimida: puede quitarse a sí misma su Supresión '+j(c),!!c&&c.includes('u1')&&c.length===1)}
{const S=mk();S.units.u1.tokens.suppression=2;S.units.u2.tokens.suppression=1;const c=cands(S);chk('portadora y vecina suprimidas a Range 1: ambas candidatas '+j(c),!!c&&j(c)===j(['u1','u2']))}
{const S=mk();S.units.u2.tokens.suppression=1;const c=cands(S);chk('solo la vecina a Range 1 suprimida: '+j(c),!!c&&j(c)===j(['u2']))}
{const S=mk();S.units.u3.tokens.suppression=1;const c=cands(S);chk('aliada suprimida pero lejos (>Range 1): sin ventana '+j(c),c===null)}
{const S=mk();const c=cands(S);chk('nadie con Supresión: sin ventana '+j(c),c===null)}
{const S=mk();S.units.u4.tokens.suppression=1;S.units.u4.minis.forEach(m=>{m.x=21;m.y=10.5});const c=cands(S);chk('unidad ENEMIGA suprimida a Range 1 no es candidata '+j(c),c===null)}
{const S=mk();S.units.u2.minis.forEach((m,i)=>{m.x=20+8+i*1.2;m.y=10});S.units.u2.tokens.suppression=1;const c=cands(S);chk('vecina a ~7″ de peana (Range 2): no candidata '+j(c),c===null)}
/* ===== Self-inclusión «sin other» (p.12): Force Absorb, Luke Skywalker, Clone Shock Trooper Pilot ===== */
{const Dice=require(J+'dice.js'),Attack=require(J+'attack.js');
 Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?'hit':'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:'blank'});
 const woundsWith=(ups,pick)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:103}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:ups}],hand:[]}],3,{});S.format='standard';S.round=1;for(const k in S.units)S.units[k].deployed=true;const X='u1',Z='u2';
  S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.ang=0;m.dead=false});S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=27;m.ang=Math.PI/2;m.dead=false});
  S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
  const po=Attack.poolOptions(D,S,X,Z,false);if(!po||!po.ok)return null;let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}]});let g=0,fa=false;
  while(!r.error&&r.state.pend&&r.state.pend.length&&g++<12){const pd=r.state.pend[0];const t=(pd.data&&pd.data.txt)||'';if(/Force Absorb/.test(t))fa=true;const ch=pd.opts?(/Force Absorb/.test(t)?'use':pd.opts.find(o=>o!=='skip'&&o!=='no')||pd.opts[0]):null;r=E.apply(D,r.state,pd.opts?{t:'decide',p:pd.p,choice:ch}:{t:'decide',p:pd.p,uids:(pd.cand||[]).slice(0,pd.max||1)})}
  const st=r.state||S;return {w:st.units[Z].minis.filter(m=>m.dead).length,fa,err:r.error||null}};
 const base=woundsWith([]),withFA=woundsWith([310]);
 chk('Force Absorb en la propia unidad defensora: ofrece la carta ('+JSON.stringify(withFA)+')',!!withFA&&withFA.fa===true);
 chk('Force Absorb en la propia defensora: anula 1 impacto (sin carta '+JSON.stringify(base)+' / con carta '+JSON.stringify(withFA)+')',!!base&&!!withFA&&base.w!==null&&withFA.w===base.w-1);
}
{const Dice=require(J+'dice.js'),Attack=require(J+'attack.js');
 const afterAtk=(up,sup)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:47,upgrades:[up]}],hand:[]},{faction:'Empire',units:[{id:103}],hand:[]}],3,{});S.format='standard';S.round=1;for(const k in S.units)S.units[k].deployed=true;const X='u1',Z='u2';S.units[X].tokens.suppression=sup;
  S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=20;m.ang=0;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=27;m.ang=-Math.PI/2;m.dead=false});
  S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
  const po=Attack.poolOptions(D,S,X,Z,false);if(!po||!po.ok)return null;let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}]});let g=0;
  while(!r.error&&r.state.pend&&r.state.pend.length&&g++<12){const pd=r.state.pend[0];if(pd.eff==='upGive'&&pd.data&&pd.data.up)return pd.opts.filter(o=>o!=='skip');r=E.apply(D,r.state,pd.opts?{t:'decide',p:pd.p,choice:pd.opts.find(o=>o!=='skip'&&o!=='no')||pd.opts[0]}:{t:'decide',p:pd.p,uids:(pd.cand||[]).slice(0,pd.max||1)})}return []};
 const L=afterAtk(365,2);chk('Luke Skywalker: la propia unidad con Supresión es candidata a quitar hasta 2 ('+JSON.stringify(L)+')',!!L&&L.includes('u1'));
 const C=afterAtk(427,0);chk('Clone Shock Trooper Pilot: la propia unidad puede ganar el Surge ('+JSON.stringify(C)+')',!!C&&C.includes('u1'));
}
console.log('ORÁCULO 996 (Tip of the Spear / Force Absorb / Luke / Clone Pilot: la propia unidad cuenta): '+nchk+' comprobaciones totales');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
