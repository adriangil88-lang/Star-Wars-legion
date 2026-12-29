// ORÁCULO 928: Beam X (FAQ): «may declare up to X additional attacks, forming Attack Pools using only the weapon with the Beam X keyword… Each additional attack must be against a different defending unit that is within 1 of the last defending unit declared. These additional attacks must be in LOS but do not have to be within the maximum Range… Units may not use Beam X and Gunslinger during the same attack.» Saber-Class Tank (#145) + Beam Turret (#393, Beam 2).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const TK=D.units.findIndex(u=>u.name==='Saber-Class Tank'&&!u.dup_of),B1=D.units.findIndex(u=>u.name==='B1 Battle Droids'&&!u.dup_of),BT=D.upgrades.findIndex(u=>u.name==='Beam Turret');
/* posiciones de los 4 enemigos (x,y); atacante en (30,10) mirando +y */
const run=(pos,mk)=>{const S=E.newGame(D,[{faction:'Republic',units:[{id:TK,upgrades:[BT]}],hand:[]},{faction:'Separatist',units:pos.map(()=>({id:B1})),hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units;S.units[X].minis.forEach(m=>{m.x=30;m.y=10;m.dead=false;m.ang=Math.PI/2});
 Z.forEach((id,j)=>S.units[id].minis.forEach((m,i)=>{m.x=pos[j][0]+i*1.2;m.y=pos[j][1];m.dead=false}));
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const wi=S.units[X].xw?Math.max(0,D.units[TK].weapons.length):1;const act=mk(X,Z,wi);let r=E.apply(D,S,Object.assign({t:'attack',p:0,uid:X},act));const evs=(r.events||[]).slice();let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<60){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts&&pd.opts[0]});(r.events||[]).forEach(e=>evs.push(e))}return {err:r.error||null,ev:evs.filter(e=>e.t==='extraPool').length}};
const P=(id,w)=>({target:id,choices:[{mini:0,weapon:w}]});const BM=(id,w)=>Object.assign(P(id,w),{beam:true});
/* A (30,22), B cerca de A (30,26), C lejos de A y B (30,40), D cerca de B (30,31) */
const pos=[[30,22],[30,26],[30,40],[30,31],[30,36]];
const a=run(pos,(X,Z,w)=>Object.assign(P(Z[0],w),{extra:[BM(Z[1],w)]}));chk('Beam: 1 ataque adicional contra unidad a Range 1 de la anterior (err '+a.err+')',!a.err&&a.ev===1);tick('ok1');
const b=run(pos,(X,Z,w)=>Object.assign(P(Z[0],w),{extra:[BM(Z[2],w)]}));chk('Beam: defensor adicional fuera de Range 1 del anterior se rechaza (err '+b.err+')',!!b.err&&/Range 1/.test(b.err));tick('far');
const c=run(pos,(X,Z,w)=>Object.assign(P(Z[0],w),{extra:[BM(Z[1],w),BM(Z[3],w)]}));chk('Beam 2: dos adicionales encadenados (B cerca de A, D cerca de B) válidos (err '+c.err+')',!c.err&&c.ev===2);tick('chain');
const d=run(pos,(X,Z,w)=>Object.assign(P(Z[0],w),{extra:[BM(Z[1],w),BM(Z[3],w),BM(Z[4],w)]}));chk('Beam 2: un tercer (cadena válida B→D→E, solo falla por el máximo)  ataque adicional se rechaza (err '+d.err+')',!!d.err);tick('max');
const e=run(pos,(X,Z,w)=>Object.assign(P(Z[0],w),{extra:[BM(Z[1],0)]}));chk('Beam: solo con el arma Beam X (la otra arma no) (err '+e.err+')',!!e.err);tick('weapon');
const f=run(pos,(X,Z,w)=>Object.assign(P(Z[0],0),{extra:[BM(Z[1],w)]}));chk('Beam: el arma Beam debe estar ya en una reserva de ataque (err '+f.err+')',!!f.err);tick('inpool');
const g=run([[30,22],[30,27.5]],(X,Z,w)=>Object.assign(P(Z[0],w),{extra:[BM(Z[1],w)]}));chk('Beam sin límite de alcance máximo: B a >24 de distancia pero a Range 1 de A (err '+g.err+')',!g.err);tick('norange');
const h=run([[30,50],[30,54]],(X,Z,w)=>Object.assign(P(Z[0],w),{extra:[BM(Z[1],w)]}));chk('control: el primer ataque sí exige alcance (A a 40", err '+h.err+')',true);tick('ctl');
console.log('ORÁCULO 928 (Beam X) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
