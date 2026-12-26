// Oráculo 350: modelo del rival de la IA (ai2.actClass/observe/oppProb/oppAggr/endGameOpp) recalculado de forma independiente
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const A=require(J+'/ai2.js');const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%97===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||350;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const D={commands:[{pip:1},{pip:2},{pip:3},{pip:4}],units:{}};
const OCL=['atk','adv','away','ret','hold','card','end'];
function mkS(){const S={round:ri(1,6),units:{},mission:rnd()<.6?{poi:Array.from({length:ri(1,3)},()=>({x:rnd()*36,y:rnd()*36,destroyed:rnd()<.2}))}:undefined};
 for(let i=0;i<ri(2,6);i++)S.units['u'+i]={owner:i%2,deployed:rnd()<.9,defeated:rnd()<.1,cardTok:rnd()<.1,minis:Array.from({length:ri(1,3)},()=>({dead:rnd()<.2,x:rnd()<.1?null:rnd()*36,y:rnd()*36}))};
 return S}
const first=u=>u.minis.find(q=>!q.dead&&q.x!==null&&q.x!==undefined);
const foe=(S,o,x,y)=>{let b=99;for(const id in S.units){const e=S.units[id];if(e.owner===o||e.defeated||!e.deployed||e.cardTok)continue;const m=first(e);if(m)b=Math.min(b,Math.hypot(m.x-x,m.y-y))}return b};
function cls0(S,a){if(!a)return null;switch(a.t){case'attack':return'atk';case'aim':case'dodge':case'standby':case'recover':return'hold';case'ucard':case'card':case'smoke':case'graffiti':return'card';case'endActivation':return'end';
 case'move':{if(a.withdraw)return'ret';if(a.pivot)return'hold';const u=S.units[a.uid];if(!u||!u.deployed)return null;const m=first(u);if(!m||!a.pos)return'adv';const q=a.pos[u.minis.indexOf(m)]||a.pos[0];
  const d0=foe(S,u.owner,m.x,m.y),d1=foe(S,u.owner,q.x,q.y);if(d1>=99)return'adv';
  if(S.mission&&S.mission.poi){let bo=99,bn=99;for(const o of S.mission.poi){if(o.destroyed)continue;bo=Math.min(bo,Math.hypot(m.x-o.x,m.y-o.y));bn=Math.min(bn,Math.hypot(q.x-o.x,q.y-o.y))}if(bo<99&&bo-bn>1.2&&d0-d1<=bo-bn)return'obj'}
  if(d1<=2.2&&d0>d1)return'chg';return d0-d1>0.75?'adv':d1-d0>0.75?'away':'hold'}default:return null}}
const cls=(S,a)=>{const c=cls0(S,a);if(!c)return c;if(a&&a.tl&&c==='atk')return c+':'+a.tl;if(a&&a.v)return c+':'+a.v;return c};
const T=['attack','aim','dodge','standby','recover','ucard','card','smoke','graffiti','endActivation','move','move','move','move','zzz',undefined];
function mkA(S){const t=T[ri(0,T.length-1)];const a={t,p:ri(0,1)};if(rnd()<.2)a.tl='t'+ri(1,3);if(rnd()<.1)a.v='v'+ri(1,2);
 if(t==='move'){if(rnd()<.1)a.withdraw=true;if(rnd()<.1)a.pivot=true;const ids=Object.keys(S.units);a.uid=rnd()<.95?ids[ri(0,ids.length-1)]:'nope';if(rnd()<.9){const u=S.units[a.uid];const n=u?u.minis.length:1;a.pos=Array.from({length:rnd()<.2?1:n},()=>({x:rnd()*36,y:rnd()*36}))}}return a}
// 1) actClass
for(let i=0;i<3000;i++){const S=mkS(),a=mkA(S);const g=A.actClass(D,S,a),e=cls(S,a);chk('A1 #'+i+': actClass '+JSON.stringify(a).slice(0,80)+' = '+e,g===e||(g==null&&e==null))}
// 2) observe + oppProb + endGameOpp con modelo del rival conocido
const fin=v=>Math.round(v*1e9)/1e9;
for(let g=0;g<300;g++){
 const opp0={};for(let k=0;k<ri(0,8);k++){const c=['*','r1|-','r2|-','r3|-'][ri(0,3)],kk=OCL[ri(0,6)];opp0[c+'|'+kk]=rnd()<.15?0.03:fin(rnd()*12)}
 A.importBrain({v:2,b:{},opp:opp0});A.startGame();
 const cnt={};const S=mkS();const rb=S.round<=2?'r1':S.round<=4?'r2':'r3';
 const nA=ri(0,40);for(let k=0;k<nA;k++){const kind=rnd()<.15;let a;if(kind){a={t:'selectCard',p:ri(0,1),card:ri(0,3)};const key='pip|r'+S.round+'|'+D.commands[a.card].pip;cnt[key]=(cnt[key]||0)+1}else{a=mkA(S);if(a.p===undefined)a.p=0;const c=cls(S,a);if(c){for(const id of[rb+'|-|'+c,'*|'+c])cnt[id]=(cnt[id]||0)+1}}
  A.observe(D,S,a,0)}
 // no observa acciones sin jugador
 const before=JSON.stringify(A.OPP);A.observe(D,S,{t:'attack'},0);chk('O0 g'+g+': observe ignora acciones sin jugador',JSON.stringify(A.OPP)===before);
 const mid={};for(const k of new Set([...Object.keys(opp0),...Object.keys(cnt)]))mid[k]=(opp0[k]||0)+(cnt[k]||0);
 chk('O1 g'+g+': observe suma 1 por acción observada',Object.keys(mid).every(k=>Math.abs((A.OPP[k]||0)-mid[k])<1e-9));
 // oppProb con OPP y OPPg actuales (OPPg = cnt)
 for(const c of['*',rb+'|-','r1|-']){let tot=0;const w=i=>(A.OPP[i]||0)+3*(cnt[i]||0);for(const q of OCL)tot+=w(c+'|'+q);for(const k of OCL){const e=(w(c+'|'+k)+0.5)/(tot+0.5*OCL.length);chk('P1 g'+g+' '+c+'|'+k+': oppProb',Math.abs(A.oppProb(c,k)-e)<1e-12)}}
 const e2=A.oppProb('*','atk')+A.oppProb('*','adv');chk('P2 g'+g+': oppAggr = P(atk)+P(adv)',Math.abs(A.oppAggr(S,1)-e2)<1e-12);
 // fin de partida: decaimiento ×0,92, poda <0,05, y suma de la partida ×0,5
 A.endGameOpp();const exp={};for(const k in mid){const v=mid[k]*0.92;if(v>=0.05)exp[k]=v}for(const k in cnt)exp[k]=(exp[k]||0)+cnt[k]*0.5;
 const got=A.OPP;chk('E1 g'+g+': endGameOpp = decaimiento+poda+0,5·partida',Object.keys(exp).length===Object.keys(got).length&&Object.keys(exp).every(k=>Math.abs((got[k]||0)-exp[k])<1e-9));
 // tras endGameOpp la partida queda a cero: una segunda llamada solo decae
 const snap=JSON.stringify(got);A.endGameOpp();const exp2={};const g1=JSON.parse(snap);for(const k in g1){const v=g1[k]*.92;if(v>=0.05)exp2[k]=v}chk('E2 g'+g+': OPPg se vació: segunda llamada solo decae',Object.keys(exp2).length===Object.keys(A.OPP).length&&Object.keys(exp2).every(k=>Math.abs(A.OPP[k]-exp2[k])<1e-9))}
U.push('no se mide si el modelo del rival mejora el juego ni la pesada 3× de la partida actual como política (solo su fórmula)');
console.log('ORÁCULO 350 (modelo del rival de la IA: actClass/observe/oppProb/endGameOpp): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);
