// ORÁCULO 1004: keywords con una sola línea de implementación, comprobadas DINÁMICAMENTE desde el texto FAQ:
// Full Pivot («may Pivot up to 360°»), Plodding («only 1 Move action during its Activation»), Swashbuckler («spends 1 or more Aim tokens during an Attack action → gains 1 Dodge»).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Attack=require(J+'attack.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:'blank'});
const game=(a,b)=>{const S=E.newGame(D,[{faction:D.units[a].faction[0]+D.units[a].faction.slice(1).toLowerCase(),units:[{id:a}],hand:[]},{faction:'Rebel',units:[{id:b}],hand:[]}],3,{});S.format='standard';S.round=1;for(const k in S.units)S.units[k].deployed=true;
 S.units.u1.minis.forEach((m,i)=>{m.x=30+i*1.5;m.y=20;m.ang=0;m.dead=false});S.units.u2.minis.forEach((m,i)=>{m.x=30+i*1.5;m.y=40;m.ang=Math.PI;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units.u1.order={rank:'x',faceup:true};S.cur={uid:'u1',actions:2,done:[],suppressed:false,needRally:false};return S};
const FP=52,NOFP=35,PLOD=76,SWB=6;
/* Full Pivot */
const piv=(id,ang)=>{const S=game(id,47);const u=S.units.u1;const pos=u.minis.map(m=>({x:m.x,y:m.y,ang}));return E.apply(D,S,{t:'move',p:0,uid:'u1',speed:1,pos,pivot:true,ang})};
{const r=piv(FP,Math.PI);chk('Full Pivot: pivotar 180° está permitido ('+(r.error||'ok')+')',!r.error)}
{const r=piv(NOFP,Math.PI);chk('Sin Full Pivot: pivotar 180° NO está permitido ('+(r.error||'sin error')+')',!!r.error&&/90/.test(r.error))}
{const r=piv(NOFP,Math.PI/2);chk('Sin Full Pivot: pivotar 90° sí ('+(r.error||'ok')+')',!r.error)}
/* Plodding: solo 1 acción de Movimiento */
const mv=S=>{const u=S.units.u1;const pos=u.minis.map(m=>({x:m.x,y:m.y+2,ang:0}));return E.apply(D,S,{t:'move',p:0,uid:'u1',speed:1,pos})};
{const S=game(PLOD,47);const r1=mv(S);chk('Plodding: el primer Movimiento es válido ('+(r1.error||'ok')+')',!r1.error);if(!r1.error){const r2=mv(r1.state);chk('Plodding: el segundo Movimiento se rechaza ('+(r2.error||'sin error')+')',!!r2.error&&/Plodding/.test(r2.error))}}
{const S=game(8,47);const r1=mv(S);const r2=!r1.error&&mv(r1.state);chk('Sin Plodding: dos Movimientos permitidos ('+(r1.error||(r2&&r2.error)||'ok')+')',!r1.error&&r2&&!r2.error)}
/* Swashbuckler: gasta Aim en un Ataque → +1 Dodge */
const atk=(id,aim)=>{const S=game(id,47);const u=S.units.u1;u.tokens.aim=aim;u.tokens.dodge=0;u.minis.forEach((m,i)=>{m.y=20;m.ang=Math.PI/2});S.units.u2.minis.forEach((m,i)=>{m.x=30+i*1.5;m.y=26;m.ang=-Math.PI/2});
 const po=Attack.poolOptions(D,S,'u1','u2',false);if(!po||!po.ok)return null;let r=E.apply(D,S,{t:'attack',p:0,uid:'u1',target:'u2',aim:aim>0?1:0,choices:[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}]});let g=0;
 while(!r.error&&r.state.pend&&r.state.pend.length&&g++<12){const pd=r.state.pend[0];r=E.apply(D,r.state,pd.opts?{t:'decide',p:pd.p,choice:pd.opts.find(o=>o!=='skip'&&o!=='no')||pd.opts[0]}:{t:'decide',p:pd.p,uids:(pd.cand||[]).slice(0,pd.max||1)})}
 return r.error?{err:r.error}:{dodge:r.state.units.u1.tokens.dodge||0,aim:r.state.units.u1.tokens.aim||0}};
{const a=atk(SWB,1),b=atk(SWB,0),c=atk(NOFP,1);chk('Swashbuckler con Aim gastada: +1 Dodge ('+JSON.stringify(a)+')',!!a&&a.dodge===1);chk('Swashbuckler sin Aim: 0 Dodge ('+JSON.stringify(b)+')',!!b&&b.dodge===0);chk('Sin Swashbuckler con Aim: 0 Dodge ('+JSON.stringify(c)+')',!!c&&c.dodge===0)}
console.log('ORÁCULO 1004 (Full Pivot, Plodding, Swashbuckler dinámicos): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
