// Oráculo 358: tfx.gapU / tfx.within (distancia entre unidades = mínima entre peanas de miniaturas vivas; Range n = 6n+0.001")
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const D=require(J+'/../data/data.json'),G=require(J+'/geometry.js'),T=require(J+'/tfx.js');
const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%71===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||358;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const defs=D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of&&G.baseKey(u)).map(x=>x[1]);
const keys={};defs.forEach(i=>{const k=G.baseKey(D.units[i]);keys[k]=(keys[k]||0)+1});
chk('P0 hay varias clases de peana ('+Object.keys(keys).join(',')+')',Object.keys(keys).length>=3);
const mkU=(def)=>{const n=ri(1,4),minis=[];const cx=rnd()*30,cy=rnd()*30;for(let k=0;k<n;k++)minis.push({dead:rnd()<.25,x:cx+rnd()*4,y:cy+rnd()*4,ang:rnd()*6.28});return {def,minis,uid:null}};
const st={dead:0,pos:0,zero:0};
for(let i=0;i<3000;i++){
 const S={units:{a:mkU(pick()),b:mkU(pick())}};function pick(){return defs[ri(0,defs.length-1)]}
 if(rnd()<.5){const A=S.units.a,B=S.units.b;const m=A.minis.find(x=>!x.dead)||A.minis[0];const q=B.minis[0];const d=rnd()<.5?rnd()*2:rnd()*14;q.x=m.x+d;q.y=m.y}
 if(rnd()<.1)S.units.a.minis.forEach(m=>m.dead=true);
 S.units.a.uid='a';S.units.b.uid='b';
 const exp=(inclDead)=>{let g=Infinity;const A=S.units.a,B=S.units.b;for(const m of A.minis){if(m.dead&&!inclDead)continue;const sa=G.baseShape(G.baseKey(D.units[A.def]),m.x,m.y,m.ang);for(const n of B.minis){if(n.dead&&!inclDead)continue;g=Math.min(g,G.gap(sa,G.baseShape(G.baseKey(D.units[B.def]),n.x,n.y,n.ang)))}}return g};
 const eg=exp(false),ed=exp(true);
 const g1=T.gapU(D,S,'a','b'),g2=T.gapU(D,S,'a','b',true),g3=T.gapU(D,S,'b','a');
 const same=(x,y)=>x===y||Math.abs(x-y)<1e-9;
 chk('G1 #'+i+' gapU = mínimo entre peanas vivas ('+eg+' vs '+g1+')',same(g1,eg));
 chk('G2 #'+i+' gapU con dead=true incluye caídas ('+ed+' vs '+g2+')',same(g2,ed));
 chk('G3 #'+i+' simétrica',same(g3,eg)||(g3===Infinity&&eg===Infinity));
 chk('G4 #'+i+' incluir caídas no aumenta la distancia',g2<=g1+1e-12);
 if(eg===Infinity)st.dead++;else if(eg<=0.001)st.zero++;else st.pos++;
 for(const n of[0.5,1,2,3]){const lim=6*n+0.001;if(Math.abs(eg-lim)<1e-6)continue;chk('W #'+i+' within Range '+n+' ⇔ gap ≤ '+lim,T.within(D,S,'a','b',n)===(eg<=lim));
  if(Math.abs(ed-lim)>1e-6)chk('W2 #'+i+' within con dead Range '+n,T.within(D,S,'a','b',n,true)===(ed<=lim))}
}
U.push('distribución: '+JSON.stringify(st));U.push('no cubierto: Attack.miniShape de vehículos con silueta/casco (lo usan LOS/ataque, cubiertos por otros oráculos)');
console.log('ORÁCULO 358 (tfx.gapU / within): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  -',u));
