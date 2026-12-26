// Oráculo 318: R.snapshot / R.restore de Spec-Ops (lo que usa «Deshacer» de specops.html) con partidas completas IA vs IA de las 4 misiones.
const path=require('path');const R0=path.resolve(__dirname,'../../');
const SP=require(R0+'/audit/specops_selfplay.js');const R=SP.R,D=SP.D,W0=SP.W0;const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%97===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||4242;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
const KEEP=['_D','_rnd','ask','askXY','W','note','trace'];
const snaps=[];const orig=R.resolveAll;
R.resolveAll=function(D_,S,r){const out=orig.call(this,D_,S,r);snaps.push({S,snap:R.snapshot(S),str:canon(R.snapshot(S))});return out};
const canon=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(q=>[q,x[q]])):x);
let games=0,restores=0;
for(const mis of ['shifting','vehicle','codes','shields'])for(let g=0;g<6;g++){
 snaps.length=0;
 const sq=[Math.floor(rnd()*10),Math.floor(rnd()*10)];const lo=[[0,0,0].map(()=>'A'),[0,0,0].map(()=>'B')];
 let S;try{S=SP.play(sq,lo,[W0,W0],rnd,false,mis)}catch(e){chk('G0 partida '+mis+'#'+g+' sin excepción: '+e.message,false);continue}
 games++;chk('G1 '+mis+'#'+g+': hubo instantáneas por ronda ('+snaps.length+')',snaps.length>=1);
 const final=canon(R.snapshot(S));
 const fs0=R.snapshot(S);R.restore(S,fs0);chk('S6 '+mis+'#'+g+': snapshot→restore del estado final no cambia nada',canon(R.snapshot(S))===final);
 const keep0=Object.fromEntries(KEEP.map(k=>[k,S[k]]));
 const order=[...snaps.keys()].sort(()=>rnd()-.5).slice(0,3);
 for(const i of order){const sn=snaps[i];if(sn.S!==S)continue;restores++;
  const before=sn.str;
  R.restore(S,sn.snap);
  chk('S1 '+mis+'#'+g+' ronda '+i+': snapshot(restore(s)) == s',canon(R.snapshot(S))===before);
  chk('S2 '+mis+'#'+g+' ronda '+i+': restore conserva _D/_rnd/ask/askXY/W/note/trace (mismas referencias)',KEEP.every(k=>S[k]===keep0[k]));
  const ks=new Set(Object.keys(S).filter(k=>!KEEP.includes(k)&&typeof S[k]!=='function'));const kn=new Set(Object.keys(sn.snap));
  chk('S3 '+mis+'#'+g+' ronda '+i+': tras restore no sobran claves añadidas después',[...ks].every(k=>kn.has(k)));
  chk('S4 '+mis+'#'+g+' ronda '+i+': restore trae de vuelta todas las claves de la instantánea',[...kn].every(k=>ks.has(k)));
  // no comparte referencias con la instantánea (copia profunda): mutar S no cambia la instantánea
  const u=Object.values(S.units)[0];if(u){const x0=u.x;u.x=x0+123;chk('S5 '+mis+'#'+g+' ronda '+i+': mutar S no altera la instantánea (copia profunda)',canon(sn.snap)===before);u.x=x0}
  // volver al final de la partida y a otra ronda: el final guardado se recupera con la misma API
  }
}
chk('T0 se jugaron ≥24 partidas ('+games+') y ≥60 restauraciones ('+restores+')',games>=24&&restores>=60);
U.push('Solo snapshot/restore del motor; el deshacer de specops.html guarda además cur/left/mode/sel2/pick/gdPend de la interfaz (no cubierto)');
const out=['ORÁCULO 318 (Spec-Ops snapshot/restore = Deshacer): '+N+' comprobaciones, '+games+' partidas, '+restores+' restauraciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'));
