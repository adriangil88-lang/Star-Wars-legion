// Oráculo 341: ai2.feats (16 rasgos de valoración de la IA) recalculados de forma independiente sobre estados sintéticos (sin misión)
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const A=require(J+'/ai2.js');const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];
function chk(m,ok){N++;if(MUT&&N%41===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||341;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const D={units:{A:{w:1,points:40},B:{w:3,points:90},C:{points:25},D:{w:2,points:60}}};const defs=Object.keys(D.units);
const ag=A.oppAggr({},1); // sin datos de rival: constante dependiente del modelo
function mk(){const S={units:{},vp:[ri(0,12),ri(0,12)],round:ri(1,6)};const n=ri(2,9);
 for(let i=0;i<n;i++){const def=defs[ri(0,3)],nm=ri(1,4),minis=[];for(let k=0;k<nm;k++){const dead=rnd()<.2;minis.push({dead,wounds:ri(0,2),x:rnd()<.1?null:+(rnd()*36).toFixed(2),y:+(rnd()*36).toFixed(2)})}
  const tokens={};if(rnd()<.4)tokens.aim=ri(1,2);if(rnd()<.3)tokens.dodge=1;if(rnd()<.3)tokens.surge=1;if(rnd()<.4)tokens.suppression=ri(1,3);
  // a veces dos unidades enemigas pegadas para ejercitar trabadas (≤1.3 / ≤1.2)
  S.units['u'+i]={def,owner:rnd()<.5?0:1,minis,tokens,defeated:rnd()<.1,deployed:rnd()<.9,activated:rnd()<.5,cardTok:rnd()<.08}}
 if(rnd()<.6){const ids=Object.keys(S.units);if(ids.length>=2){const a=S.units[ids[0]],b=S.units[ids[1]];const m=a.minis.find(x=>!x.dead&&x.x!==null);const q=b.minis.find(x=>!x.dead&&x.x!==null);if(m&&q){q.x=m.x+rnd()*1.5;q.y=m.y}}}
 return S}
const val=u=>{const d=D.units[u.def],w=d.w||1,cap=u.minis.length*w;if(!cap||u.defeated)return 0;let r=0;for(const m of u.minis)if(!m.dead)r+=w-(m.wounds||0);return (d.points||0)*r/cap};
function expected(S,p){const o=1-p,us=Object.values(S.units);let mv=0,ov=0,ms=0,os=0,mt=0,ot=0,mp=0,op=0,tot=1;
 for(const u of us){if(u.cardTok)continue;tot+=D.units[u.def].points||0;const t=(u.tokens.aim||0)+(u.tokens.dodge||0)+(u.tokens.surge||0),s=u.tokens.suppression||0,pend=!u.defeated&&u.deployed&&!u.activated;
  if(u.owner===p){mv+=val(u);ms+=s;mt+=t;if(pend)mp++}else{ov+=val(u);os+=s;ot+=t;if(pend)op++}}
 const act=us.filter(u=>!u.defeated&&u.deployed);const pos=u=>u.minis.find(m=>!m.dead&&m.x!==null&&m.x!==undefined)||null;
 const ml=act.filter(u=>u.owner===p).length,ol=act.length-ml;let dm=0,dn=0,near=0,nearE=0,eng=0;
 for(const u of act){const m=pos(u);if(!m)continue;let best=99;for(const e of act){if(e.owner===u.owner)continue;const q=pos(e);if(!q)continue;best=Math.min(best,Math.hypot(m.x-q.x,m.y-q.y))}
  if(best<99){if(u.owner===p){dm+=Math.min(best,24)/24;dn++;if(best<=6)near++;if(best<=1.2)eng++}else if(best<=6)nearE++}}
 let expM=0,expT=0,frM=0,frT=0;const L=us.filter(u=>!u.defeated&&u.deployed&&!u.cardTok).map(u=>[u,pos(u)]).filter(x=>x[1]);
 for(const [u,m] of L)for(const [e,q] of L){if(u.owner===e.owner)continue;const d=Math.hypot(m.x-q.x,m.y-q.y);const w=d<=6?1:d<=12?.5:0;if(u.owner===p)expM+=val(e)*w;else expT+=val(e)*w}
 for(const [u,m] of L){const sup=u.tokens.suppression||0;const eg=L.some(([e,q])=>e.owner!==u.owner&&Math.hypot(m.x-q.x,m.y-q.y)<=1.3);if(sup>0||eg){if(u.owner===p)frM++;else frT++}}
 return [(mv-ov)/tot*2,(S.vp[p]-S.vp[o])/12,(os-ms)/10,(mt-ot)/10,(mv-ov)/tot,(mp-op)/10,0,dn?dm/dn:0,(near-nearE)/6,eng/4,(ml-ol)/6,0,0,(expT*.5-ag*expM)/(tot*3),(frT-frM)/6,0]}
for(let i=0;i<500;i++){const S=mk();for(const p of[0,1]){const f=A.feats(D,S,p),e=expected(S,p);let ok=f.length===16;let bad='';if(ok)for(let k=0;k<16;k++)if(!(Math.abs(f[k]-e[k])<1e-9)){ok=false;bad=' rasgo '+k+': '+f[k]+' vs '+e[k];break}chk('F #'+i+' p'+p+bad,ok)}
 // simetría: para sumas de valor/puntos, el rasgo 0,1,2,3,4,5,8,10 cambia de signo al cambiar de jugador
 const f0=A.feats(D,S,0),f1=A.feats(D,S,1);for(const k of[0,1,2,3,4,5,10,14])chk('S #'+i+' antisimetría rasgo '+k,Math.abs(f0[k]+f1[k])<1e-9)}
U.push('rasgos 6, 11 y 12 (misión: proj, cercanía y disputa de POI) no se ejercitan aquí (los cubren los oráculos de misiones)');
console.log('ORÁCULO 341 (ai2.feats: 16 rasgos): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);
