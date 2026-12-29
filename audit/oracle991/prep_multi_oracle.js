// ORÁCULO 991: Prepared Position con unidad MULTI-miniatura (Rebel Veterans, id 45): líder COMPLETAMENTE dentro del Territorio aliado; resto «within» (alguna parte de la peana). Esperado calculado con geometría propia (círculo vs celdas de 3″), sin usar Mission.baseTerr.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Mission=require(J+'mission.js'),CF=require(J+'cardfx.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=97531;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
const names=[...new Set(Object.values(D.battle).filter(b=>b.kind==='deployment'&&b.mode==='standard').map(b=>b.name.toUpperCase()))].filter(n=>D.maps[n]&&D.maps[n].W===72);
const col=S=>S.blue===0?'B':'R';
/* para un círculo: celdas (3″) que solapa y si todas / alguna son aliadas */
function terr(S,x,y,r){let any=false,all=true,hit=false,tang=false;const c=col(S);for(let j=0;j<12;j++)for(let i=0;i<24;i++){const x0=i*3,y0=j*3;const dx=Math.max(x0-x,0,x-(x0+3)),dy=Math.max(y0-y,0,y-(y0+3));const d=Math.hypot(dx,dy);if(Math.abs(d-r)<0.03)tang=true;if(d<r){hit=true;const v=(S.mission.t[j]||[])[i];if(v===c)any=true;else all=false}}return {any,all:hit&&all,tang}}
let discr=0;
for(const name of names){const S=E.newGame(D,[{faction:'Rebel',units:[{id:45,upgrades:[]},{id:47,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:103,upgrades:[]},{id:103,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.blue=0;S.round=1;S.mission=Mission.setup(D,S,rnd,name,false);
 const u=S.units.u1,key=Geo.baseKey(D.units[u.def]),r=Geo.baseShape(key,0,0,0).r,pd={k:'place',eff:'prepDeploy',uid:'u1',p:0};
 for(let x=6;x<66;x+=0.37)for(let y=4;y<32;y+=0.53){
  const pos=CF.formation(D,u,x,y,Math.PI/2);const ts=pos.map(q=>terr(S,q.x,q.y,r));if(ts.some(t=>t.tang))continue;
  const exp=ts[0].all&&ts.every(t=>t.any);const e=CF.placeCheck(D,S,{},pd,{x,y});const terrErr=/Territorio aliado/.test(e||'');
  const leaderIn=ts[0].all,othersOk=ts.slice(1).every(t=>t.any);
  /* solo casos discriminantes: líder entero dentro con algún otro con la peana cruzando (pero con alguna parte dentro), o líder cruzando */
  const crossOther=leaderIn&&othersOk&&ts.slice(1).some(t=>!t.all),leaderCross=ts[0].any&&!ts[0].all&&othersOk;
  if(!(crossOther||leaderCross||(exp&&rnd()<0.01)))continue;
  if(!exp&&!terrErr&&!e)tick('x');
  if(crossOther){discr++;tick('resto cruza')}else if(leaderCross)tick('líder cruza');else tick('control');
  chk(name+' ('+x.toFixed(2)+','+y.toFixed(2)+') '+(crossOther?'resto cruza la frontera, líder dentro':leaderCross?'líder cruza':'control interior')+': '+(exp?'territorio aceptado':'territorio rechazado')+' ('+e+')',exp?!terrErr:terrErr)}}
chk('hubo ≥3 casos con el resto de miniaturas cruzando la frontera',discr>=3);
console.log('ORÁCULO 991 (Prepared Position multi-miniatura): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,8).join('\n'):'SIN VIOLACIONES');
