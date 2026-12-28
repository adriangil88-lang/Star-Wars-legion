// ORÁCULO 511: invariantes dinámicos tras CADA acción en partidas IA vs IA: (C) conservación de cartas de Mando por jugador (mano+descarte+aside+permanentes+jugada/isb pendiente = total inicial, sin duplicados entre zonas); (T) fichas enteras ≥0 y con tope observado documentado; (K) sin palabras clave duplicadas (At.ukw) ni duplicados en kwAdd/kwLost/kwLostRound/upx; (L) longitudes de listas acotadas (mano ≤ total, S.pend ≤ 12).
const path=require('path');global.window=global;const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js'),At=require(J+'attack.js');
const G=+process.env.G||5;let N=0,V=[],acts=0;const MUT=process.env.MUT,ML=process.env.MUTINV;
const chk=(l,ok)=>{N++;if(MUT==='a'&&N%5===0)ok=!ok;if(!ok)V.push(l)};
const zones=P=>{const all=[].concat(P.hand||[],P.discard||[],P.aside||[],P.perm||[]);const pl=P.played==null?[]:[].concat(P.played);const ex=pl.filter(x=>!all.includes(x)).length+(P.isb&&P.isb.card!=null&&!all.includes(P.isb.card)?1:0);return {n:all.length+ex,dup:all.length-new Set(all).size}};
let maxTok={};
for(let g=1;g<=G;g++){const r=AI.mk(g*13+5);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+300,r),SP.army(f[1],g+400,r)];
 let S=E.newGame(D,sp,g+50,{mission:true});A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;const t0=S.players.map(P=>zones(P).n);
 while(S.phase!=='over'&&n++<6000){let ac=null;const tp=S.turn===null?0:S.turn;let pp=0;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error)break;S=res.state;acts++;
  if(ML&&acts===30){S.players[0].discard.push(S.players[0].hand[0])}
  for(const p of[0,1]){const z=zones(S.players[p]);chk('C partida '+g+' acc '+acts+' jugador '+p+': cartas '+z.n+' (inicial '+t0[p]+')',z.n===t0[p]);chk('C partida '+g+' acc '+acts+' jugador '+p+': '+z.dup+' cartas duplicadas entre zonas',z.dup===0)}
  chk('L S.pend ≤ 12 ('+S.pend.length+')',S.pend.length<=12);
  for(const id of Object.keys(S.units)){const u=S.units[id];if(u.defeated)continue;
   for(const [t,v] of Object.entries(u.tokens||{})){maxTok[t]=Math.max(maxTok[t]||0,v);chk('T '+t+'='+v+' en unidad '+id,Number.isInteger(v)&&v>=0)}
   for(const k of ['kwAdd','kwLost','kwLostRound','upx']){const a=u[k];if(Array.isArray(a))chk('K duplicados en '+k+' de '+id+': '+a.join(','),new Set(a.map(String)).size===a.length)}
   const kw=At.ukw(D,u);chk('K At.ukw duplicado en '+id+': '+kw.join(','),new Set(kw).size===kw.length);
   chk('T supresión ≤ 12 en '+id,(u.tokens.suppression||0)<=12)}}
}
chk('cobertura: '+acts+' acciones (mínimo 100 por partida)',acts>=G*100);
console.log('ORÁCULO 511 (invariantes por acción: cartas, fichas, palabras clave, listas): '+N+' comprobaciones, '+acts+' acciones, topes de ficha observados '+JSON.stringify(maxTok));console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,15).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');
console.log('UNVERIFIED: solo ejércitos selfplay Rebel/Empire con misión; el total de cartas se toma del estado inicial (no se verifica contra el mazo impreso); sin comprobar efectos que roban/devuelven cartas fuera de estas zonas (Change of Plans, Paragon)');
