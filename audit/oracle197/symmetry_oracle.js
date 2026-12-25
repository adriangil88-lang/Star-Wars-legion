// ORÁCULO 197: simetría del motor (no hay sesgo por asiento ni por orden de lista).
//  Y1 con los MISMOS dos ejércitos, el porcentaje de victorias de un ejército no depende de si ocupa el asiento 0 o el 1 (diferencia ≤ umbral estadístico);
//  Y2 el asiento 0 no gana sistemáticamente (share en [25%,75%] sobre todas las partidas decididas);
//  Y3 los PV medios por asiento no difieren más de 2.5 puntos entre asientos con ejércitos iguales (espejo: mismo ejército en ambos asientos);
//  Y4 el espejo (mismo ejército, mismo nivel) da un reparto de victorias dentro de [25%,75%] para el asiento 0.
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||12,LV=process.env.LV||'easy';let V=[],N=0,unv=[];const chk=(l,ok)=>{N++;if(process.env.SHOW)console.log('  '+l);if(process.env.MUT==='a')ok=!ok;if(!ok&&V.length<40)V.push(l);if(!ok)V.n=(V.n||0)+1};
function game(s0,s1,seed){const S0=E.newGame(D,[s0,s1],seed,{mission:true});let S=S0,n=0;A2.startGame();const rr=[AI.mk(seed*7+1),AI.mk(seed*7+2)];
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){ac=AI.choose(D,S,p,LV,rr[p]);if(ac){pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);const r=E.apply(D,S,ac);if(r.error){const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}S=r.state}
 return {w:S.phase==='over'?S.winner:null,vp:S.vp}}
const T0=Date.now();let seat0=0,dec=0,vp0=0,vp1=0,n=0;const xw={a0:0,a1:0,d0:0,d1:0};
for(let g=1;g<=G;g++){const r=AI.mk(g*13+7);const A=SP.army('EMPIRE',g,r),B=SP.army('REBEL',g+1,r);
 const r1=game(A,B,g*3+1),r2=game(B,A,g*3+1);// A en asiento 0 / A en asiento 1
 for(const [res,aSeat] of[[r1,0],[r2,1]]){n++;vp0+=res.vp[0];vp1+=res.vp[1];if(res.w===0||res.w===1){dec++;if(res.w===0)seat0++;const aWon=res.w===aSeat;if(aSeat===0){xw.d0++;if(aWon)xw.a0++}else{xw.d1++;if(aWon)xw.a1++}}}
 // espejo
 const m1=game(A,JSON.parse(JSON.stringify(A)),g*3+2);if(m1.w===0||m1.w===1){xw.m=(xw.m||0)+1;if(m1.w===0)xw.m0=(xw.m0||0)+1}}
const pa0=xw.d0?xw.a0/xw.d0:.5,pa1=xw.d1?xw.a1/xw.d1:.5;const tol=1.96*Math.sqrt(.25/Math.max(1,xw.d0)+.25/Math.max(1,xw.d1))+.15;
chk('Y1 el ejército gana igual en asiento 0 ('+(pa0*100|0)+'%) que en asiento 1 ('+(pa1*100|0)+'%) tol ±'+(tol*100|0)+'%',Math.abs(pa0-pa1)<=tol);
chk('Y2 asiento 0 gana '+(dec?(seat0/dec*100|0):'-')+'% de '+dec+' decididas',dec>=G&&seat0/dec>=.25&&seat0/dec<=.75);
chk('Y3 PV medios por asiento '+(vp0/n).toFixed(1)+' vs '+(vp1/n).toFixed(1),Math.abs(vp0-vp1)/n<=2.5+0*tol);
const mr=xw.m?(xw.m0||0)/xw.m:.5;chk('Y4 espejo: asiento 0 gana '+(mr*100|0)+'% de '+(xw.m||0),(xw.m||0)>=G/2&&mr>=.25&&mr<=.75);
unv.push('la muestra es pequeña (G partidas por orientación, IA easy): detecta sesgos grandes, no ventajas de pocos puntos; el primer jugador tiene ventaja legítima por Prioridad');
unv.push('no se juzga el equilibrio entre facciones (Imperio vs Rebeldes), solo que el motor trate los dos asientos igual');
console.log('ORÁCULO 197 (simetría): '+N+' comprobaciones, '+((Date.now()-T0)/1000|0)+' s');console.log(V.n?'VIOLACIONES '+V.n+'\n'+V.slice(0,20).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
