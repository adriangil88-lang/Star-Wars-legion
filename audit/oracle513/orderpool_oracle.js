// ORÁCULO 513: conservación de fichas de Orden en la Fase de Activación (p.17-23). En partidas IA vs IA, tras cada acción de la fase 'activation' (y 'end'): por jugador y por Rango, fichas en la reserva (P.pool) + en cartas (P.ctok, Voracious Ambition) + la ficha sacada (S.drawn) ≥ unidades vivas sin activar y sin ficha de orden (u.order), y el exceso ≤ unidades derrotadas de ese Rango (regla p.20: una ficha sin unidades correspondientes se retira al sacarla, no al derrotar).
const path=require('path');global.window=global;const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const G=+process.env.G||6;let N=0,V=[],acts=0,cmp=0,vor=0;const MUT=process.env.MUT;
const chk=(l,ok)=>{N++;if(MUT==='a'&&N%5===0)ok=!ok;if(!ok)V.push(l)};
for(let g=1;g<=G;g++){const r=AI.mk(g*13+5);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+300,r),SP.army(f[1],g+400,r)];
 let S=E.newGame(D,sp,g+50,{mission:true});A2.startGame();const rr=[AI.mk(g+1),AI.mk(g+2)];let n=0;
 while(S.phase!=='over'&&n++<6000){let ac=null;const tp=S.turn===null?0:S.turn;let pp=0;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error)break;S=res.state;acts++;
  if(S.phase!=='activation'&&S.phase!=='end')continue;
  cmp++;S.players.forEach((P,p)=>{if(P.ctok&&P.ctok.length)vor++;
   const tok={};const add=k=>{tok[k]=(tok[k]||0)+1};P.pool.forEach(add);(P.ctok||[]).forEach(add);if(S.phase==='activation'&&S.sub==='drawn'&&S.turn===p&&typeof S.drawn==='string')add(S.drawn);
   const el={},df={};for(const id of P.units){const u=S.units[id];const rk=E.rankOf(D,u);if(u.defeated){df[rk]=(df[rk]||0)+1;continue}if(!u.activated&&!u.order&&!(S.cur&&S.cur.uid===id))el[rk]=(el[rk]||0)+1}
   for(const rk of new Set(Object.keys(tok).concat(Object.keys(el),Object.keys(df)))){const t=tok[rk]||0,e=el[rk]||0,d=df[rk]||0;
    chk('P partida '+g+' acc '+acts+' ronda '+S.round+' '+S.phase+'/'+S.sub+' jugador '+p+' rango '+rk+': fichas '+t+' < unidades sin ficha '+e,t>=e);
    chk('P partida '+g+' acc '+acts+' ronda '+S.round+' jugador '+p+' rango '+rk+': fichas '+t+' > unidades sin ficha '+e+' + derrotadas '+d,t<=e+d)}})}
}
chk('cobertura: '+cmp+' comparaciones (mínimo 150 por partida) y '+vor+' con fichas en cartas',cmp>=G*150);
console.log('ORÁCULO 513 (conservación de fichas de Orden: reserva + cartas = unidades sin ficha): '+N+' comprobaciones, '+acts+' acciones, '+vor+' estados con fichas en cartas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,12).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');
console.log('UNVERIFIED: solo ejércitos selfplay Rebel/Empire; fichas en cartas solo observadas con Voracious Ambition; en Fase de Mando la reserva se rellena al final (no se comprueba); unidades que se activan fuera de reserva (Out of the Shadows, Independent) no ejercitadas aparte');
