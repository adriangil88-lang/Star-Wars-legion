// ORÁCULO 992: Cad Bane «Divide» (bnCheck mode 'div'): la ficha (radio ½) no puede colocarse a Range 1 (6″) o menos del Territorio enemigo. Esperado: distancia exacta del centro a cada celda enemiga de 3″ ≤ 6 + ½ (geometría propia, sin usar el motor).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Mission=require(J+'mission.js'),CC=require(J+'cardcmd.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=86420;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
const names=[...new Set(Object.values(D.battle).filter(b=>b.kind==='deployment'&&b.mode==='standard').map(b=>b.name.toUpperCase()))].filter(n=>D.maps[n]&&D.maps[n].W===72);
for(const name of names){for(const blue of [0,1]){
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:47,upgrades:[]},{id:47,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:103,upgrades:[]},{id:103,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.blue=blue;S.round=1;S.mission=Mission.setup(D,S,rnd,name,false);S.objs=[];S.mission.poi=[];
 const enemyCol=blue===0?'R':'B'; /* jugador 0 → color propio = (blue===0?'B':'R'); el enemigo del jugador 0 es el otro color */
 let n=0;
 for(let x=1;x<71&&n<400;x+=0.77)for(let y=1;y<35;y+=0.93){
  let dmin=1e9;for(let j=0;j<12;j++)for(let i=0;i<24;i++){if((S.mission.t[j]||[])[i]!==enemyCol)continue;const dx=Math.max(i*3-x,0,x-(i*3+3)),dy=Math.max(j*3-y,0,y-(j*3+3));dmin=Math.min(dmin,Math.hypot(dx,dy))}
  if(Math.abs(dmin-6.5)<0.03)continue;
  if(rnd()>0.06&&!(Math.abs(dmin-6.5)<1.5))continue;
  const e=CC.bnCheck(D,S,{p:0,data:{mode:'div'}},{x,y});tick('pos');n++;
  chk(name+' blue='+blue+' ('+x.toFixed(2)+','+y.toFixed(2)+') dmin='+dmin.toFixed(2)+': '+(dmin<=6.5?'rechazado por Territorio enemigo':'permitido')+' ('+e+')',dmin<=6.5?/Territorio enemigo/.test(e||''):!/Territorio enemigo/.test(e||''))}}}
console.log('ORÁCULO 992 (Cad Bane Divide: ficha a Range 1 del Territorio enemigo): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,8).join('\n'):'SIN VIOLACIONES');
