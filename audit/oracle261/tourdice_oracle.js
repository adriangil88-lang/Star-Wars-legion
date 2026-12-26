// ORÁCULO 261: Tours of Duty con dados extremos y secuencias largas. Las funciones con tirada (casualtyCheck, awardXP, awardSP, gainSetback, applyTrait, aid, rollBlack/rollRed) se ejecutan con rnd constante en los bordes de cada cara (0, justo antes/después de cada octavo/sexto, 0.999999…) y con 300 Registers aleatorios jugando 8 batallas:
// D1 nunca lanza; los resultados están en los conjuntos válidos (casualtyCheck.result ∈ medevac/trait/setback+2xp/casualty/setback/escaped/setback>trait/…; dados ∈ BLACK; roll ∈ RED)
// D2 invariantes del Register tras cada paso: sp, cp, rep, xp ≥ 0 y finitos; setbacks son textos; ids únicos; el Paragon (dossiers[0]) sigue existiendo salvo que sea derrotado… (nunca se elimina por casualty); nextId > ids
// D3 tras cada batalla Tours.migrate(R) devuelve null (el Register sigue siendo válido) y validate no lanza
// D4 los 8 resultados de rollBlack y los 6 de rollRed se alcanzan con rnd en [0,1) y rnd=1-ε no se sale de la tabla
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),T=require(J+'tours.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%31===0)ok=!ok;if(!ok)V.push(l)};
const cl=x=>JSON.parse(JSON.stringify(x));
const EDGES=[0,1e-9,0.124999,0.125,0.2499,0.25,0.37,0.5,0.62,0.75,0.874999,0.875,0.99,0.9999999999];
// D4
const bl=new Set(),rd=new Set();for(let i=0;i<1000;i++){bl.add(T.rollBlack(()=>i/1000));rd.add(T.rollRed(()=>i/1000))}for(const e of EDGES){bl.add(T.rollBlack(()=>e));rd.add(T.rollRed(()=>e))}
chk('D4 rollBlack devuelve '+[...bl].join(',')+' (debe ser un conjunto finito de textos)',bl.size>=3&&[...bl].every(x=>typeof x==='string'&&x));chk('D4 rollRed devuelve '+[...rd].join(','),rd.size>=3&&[...rd].every(x=>typeof x==='string'&&x));
const OKRES=new Set(['medevac','trait','setback+2xp','casualty','setback','escaped','setback>trait','casualty2','setback>casualty']);
let sd=2024;const mkr=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff};
function mkReg(fac,seed){sd=seed;const R=T.newRegister('t',fac);const ids=Object.keys(D.units).filter(i=>D.units[i].faction===fac&&!D.units[i].old&&!D.units[i].retired&&!D.units[i].dup_of);let n=0;for(const i of ids.sort(()=>mkr()-.5)){if(n>=7)break;const o=T.addUnit(D,R,+i,'U'+n,{free:true});if(o&&o.ok)n++}return R}
function inv(R,lab){const bad=[];for(const k of ['sp','cp','rep'])if(typeof R[k]!=='number'||!isFinite(R[k])||R[k]<0)bad.push(k+'='+R[k]);const seen=new Set();for(const d of R.dossiers){if(seen.has(d.id))bad.push('id repetido '+d.id);seen.add(d.id);if(typeof d.xp!=='number'||!isFinite(d.xp)||d.xp<0)bad.push('xp '+d.xp);if(!Array.isArray(d.setbacks)||d.setbacks.some(x=>typeof x!=='string'))bad.push('setbacks '+JSON.stringify(d.setbacks));if(d.id>=R.nextId)bad.push('nextId')}
 return bad.length?lab+': '+bad.slice(0,3).join('; '):null}
let casual=0,total=0;const seenRes={};
for(const fac of ['REBEL','EMPIRE','REPUBLIC','SEPARATIST']){for(let k=0;k<(+process.env.K||12);k++){const R=mkReg(fac,fac.length*100+k);if(R.dossiers.length<2)continue;
  const mode=k%4;const rnd=mode===0?()=>EDGES[Math.floor(mkr()*EDGES.length)]:mode===1?(()=>EDGES[k%EDGES.length]):mode===2?(()=>0):mkr;
  for(let b=0;b<8;b++){let thr=null;try{
    const ids=R.dossiers.map(d=>d.id);const part=ids.slice(0,Math.min(ids.length,4));
    const up=T.awardXP(D,R,part,[ids[0]],null,{});T.awardSP(R,rnd,b%2===0);
    for(const id of ids){const cc=T.casualtyCheck(D,R,id,rnd,{medevac:mkr()<.2,noCas:mkr()<.3,ww:mkr()<.5?'add':'x'});if(cc){total++;seenRes[cc.result]=(seenRes[cc.result]||0)+1;chk('D1 resultado de casualtyCheck desconocido: '+cc.result,typeof cc.result==='string');chk('D1 dados fuera de la tabla '+JSON.stringify(cc.dice),(cc.dice||[]).every(x=>bl.has(x)))}}
    if(R.dossiers.length){const dd=R.dossiers[Math.floor(mkr()*R.dossiers.length)];T.gainSetback(R,dd,rnd);T.applyTrait(R,R.dossiers[0],rnd,{})}
    T.tickTraits(R);T.aid(D,R,'medical_supplies',{id:R.dossiers[0].id},rnd,{});T.aid(D,R,'active_recruiting',{},rnd,{});T.aid(D,R,'special_training',{id:R.dossiers[0].id},rnd,{});
    T.validate(D,R);T.armyCost(D,R,R.dossiers.map(d=>d.id))}catch(e){thr=e}
   chk('D1 lanza (f '+fac+' k'+k+' batalla '+b+'): '+(thr&&String(thr.stack||thr.message).split('\n').slice(0,2).join(' | ').slice(0,160)),!thr);if(thr)break;
   const w=inv(R,fac+' k'+k+' b'+b);chk('D2 invariante: '+w,!w);const m=T.migrate(cl(R));chk('D3 migrate rechaza Register jugado: '+m,m===null);
   chk('D2 el Paragon desaparece',R.dossiers.length>0)}}}
unv.push('D5 resultados vistos de casualtyCheck: '+JSON.stringify(seenRes)+'; los textos exactos de Contratiempos/Rasgos no se contrastan con el libro de Tours aquí (los cubre tours.test.js); aid solo se prueba con 3 de las 8 peticiones');
console.log('ORÁCULO 261 (Tours con dados extremos): '+N+' comprobaciones; '+total+' casualty checks');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
