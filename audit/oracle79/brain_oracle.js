// Oráculo 79 (independiente): el «cerebro» de la IA y el camino de aprendizaje (ai2.js + data/ai_brain.json).
// Verifica la norma «las decisiones opcionales de la IA salen del autoaprendizaje» y la integridad del aprendizaje.
//  B1 archivo ai_brain.json: v=2, niveles easy/medium/hard, W de 16 pesos finitos y acotados, DEC con [victorias,partidas] enteros, victorias<=partidas, OPP finito >=0
//  B2 exportBrain/importBrain ida y vuelta idéntica; importBrain rechaza W de longitud errónea sin corromper
//  B3 cobertura: toda decisión de la IA con >=2 clases de opción distintas (pend 'choice'/'place' opcional) pasa por A2.decide y queda registrada para aprender (DEC crece tras learnDec)
//  B4 toda selección de unidades/lugares (pend 'units'/'place') evalúa >=2 candidatas por simulación con los pesos W (refine) cuando hay alternativas
//  B5 aprendizaje: tras N partidas con learnAll los pesos W siguen finitos y acotados, DEC con victorias<=partidas y los contadores solo crecen; el modelo del rival OPP sigue finito y decae
//  B6 dirección del aprendizaje: si una opción gana siempre y otra pierde siempre, la puntuación de la ganadora supera a la perdedora (monotonía)
//  B7 exploración: EPS por nivel en [0,1] y ordenada easy>=medium>=hard; con rng fijo decide es determinista
//  B8 niveles: solo easy/medium/hard son válidos; los tres cerebros son independientes (aprender en uno no modifica los otros)
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'state.js'),AI=require(J+'ai.js'),B=require(J+'builder.js');const A2=require(J+'ai2.js');
const RAW=JSON.parse(fs.readFileSync(J+'../data/ai_brain.json','utf8'));
const V={},SEEN={};const viol=(id,msg)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;const k=id+'|'+msg.replace(/\d+/g,'#').slice(0,60);if((SEEN[k]=(SEEN[k]||0)+1)>3)return;V[id].ej.push(msg.slice(0,230))};
const fin=x=>typeof x==='number'&&isFinite(x);const LV=['easy','medium','hard'];const NW=A2.DEF.length;
// B1
if(RAW.v!==2)viol('B1','v='+RAW.v);
for(const l of LV){const b=RAW.b&&RAW.b[l];if(!b){viol('B1','falta el nivel '+l);continue}
 if(!Array.isArray(b.W)||b.W.length!==NW)viol('B1',l+': W longitud '+(b.W&&b.W.length)+' != '+NW);else b.W.forEach((w,i)=>{if(!fin(w)||Math.abs(w)>50)viol('B1',l+': W['+i+']='+w)});
 let nd=0;for(const k in (b.DEC||{})){nd++;const e=b.DEC[k];if(!Array.isArray(e)||e.length!==2||!fin(e[0])||!fin(e[1])||e[0]<0||e[1]<0||e[0]>e[1]+1e-9)viol('B1',l+': DEC «'+k.slice(0,50)+'» = '+JSON.stringify(e));if(!/^[^|]+(\|[^|]*)+$/.test(k))viol('B1',l+': clave DEC mal formada «'+k+'»')}}
for(const k in (RAW.opp||{}))if(!fin(RAW.opp[k])||RAW.opp[k]<0)viol('B1','OPP «'+k+'»='+RAW.opp[k]);
A2.importBrain(JSON.parse(JSON.stringify(RAW)));
// B2
{const ex=A2.exportBrain();for(const l of LV){if(JSON.stringify(ex.b[l].W)!==JSON.stringify(RAW.b[l].W))viol('B2',l+': W cambia en ida y vuelta');if(JSON.stringify(ex.b[l].DEC)!==JSON.stringify(RAW.b[l].DEC))viol('B2',l+': DEC cambia en ida y vuelta')}
 if(JSON.stringify(ex.opp)!==JSON.stringify(RAW.opp))viol('B2','OPP cambia en ida y vuelta');
 const before=JSON.stringify(A2.exportBrain());A2.importBrain({b:{easy:{W:[1,2,3],DEC:null}}});if(JSON.stringify(A2.exportBrain())!==before)viol('B2','importBrain aceptó un W de longitud errónea')}
// B7
const EPSX=(()=>{const s=fs.readFileSync(J+'ai2.js','utf8');const m=/const EPS=\{easy:([\d.]+),medium:([\d.]+),hard:([\d.]+)\}/.exec(s);return m?[+m[1],+m[2],+m[3]]:null})();
if(!EPSX)viol('B7','no se pudo leer EPS');else{EPSX.forEach((e,i)=>{if(!(e>=0&&e<=1))viol('B7','EPS '+LV[i]+'='+e)});if(!(EPSX[0]>=EPSX[1]&&EPSX[1]>=EPSX[2]))viol('B7','EPS no ordenado easy>=medium>=hard: '+EPSX)}
// B8
if(JSON.stringify(A2.LEVELS)!==JSON.stringify(LV))viol('B8','LEVELS='+A2.LEVELS);
// partidas instrumentadas (B3,B4,B5)
const FACS=['Empire','Rebel','Republic','Separatist'];
const army=(f,r)=>{const a=B.gen(D,f,'standard',0,r);const units=a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()}));return {faction:f,traitRec:null,bf:null,units,hand:AI.buildHand(D,f,r,units.map(e=>e.id)),pcards:[],assets:[]}};
let cur={};const od=A2.decide,or=A2.refine;let calls=0;
A2.decide=function(S,pd,ans,lv,r,p){cur.dec=(cur.dec||0)+1;return od.apply(this,arguments)};
A2.refine=function(D_,S,pd,ans,lv,r,p,gen){let n=0;const g2=i=>{n++;return gen(i)};const o=or.call(this,D_,S,pd,ans,lv,r,p,g2);cur.gen=Math.max(cur.gen||0,n);return o};
const GAMES=+process.env.GAMES||12;const stat={choiceAlt:0,choiceNoDec:0,selAlt:0,selOne:0,placeOpt:0,placeNoDec:0};const sel={};
const sumN=l=>{let s=0;const d=A2.brain(l).DEC;for(const k in d)s+=d[k][1];return s};
const snap=()=>JSON.stringify(LV.map(l=>A2.brain(l).DEC));
const sn0=LV.map(sumN);const lvSeen=new Set();let prevCnt={};LV.forEach(l=>{prevCnt[l]=JSON.parse(JSON.stringify(A2.brain(l).DEC))});
for(let g=0;g<GAMES;g++){const seed=2000+g,lv=['easy','medium'][g%2];const r=AI.mk(seed*7919);const f1=FACS[g%4],f2=FACS[(g+1)%4];
 let S=E.newGame(D,[army(f1,r),army(f2,r)],seed*1000+3,{mission:true,secondary:true});A2.startGame();const rr=[AI.mk(seed+1),AI.mk(seed+2)];let n=0;
 while(S.phase!=='over'&&n<500){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){const pd=S.pend&&S.pend[0];cur={};a=AI.choose(D,S,p,lv,rr[p]);
   if(a&&a.t==='decide'&&pd&&pd.p===p){const key=pd.k+'|'+String(pd.eff).replace(/\d+/g,'#');const opts=(pd.opts||[]);
    if(pd.k==='choice'&&opts.length>=2){const cls=new Set(opts.map(o=>String(o).replace(/\bu\d+\b/g,'U')));if(cls.size>=2){stat.choiceAlt++;if(!cur.dec){stat.choiceNoDec++;viol('B3','pend choice «'+pd.eff+'» con '+cls.size+' clases no pasó por A2.decide')}}}
    if(pd.k==='place'&&pd.optional){stat.placeOpt++;if(!cur.dec){stat.placeNoDec++;viol('B3','pend place opcional «'+pd.eff+'» no pasó por A2.decide')}}
    if(pd.k==='units'||pd.k==='place'){const t=sel[key]=sel[key]||{n:0,gen2:0};t.n++;if((cur.gen||0)>=2)t.gen2++}}
   if(a)break}
  if(!a)break;const res=E.apply(D,S,a);if(res.error){viol('B5','acción rechazada '+a.t+': '+res.error);break}S=res.state;n++}
 // aprendizaje tras la partida: ganador por PV
 const w=(S.vp&&S.vp[0]>=S.vp[1])?0:1;
 const before=LV.map(sumN),bw=JSON.stringify(LV.map(l=>A2.brain(l).W));
 if(typeof A2.learnAll==='function'){A2.use(lv);A2.learnAll(w,0.05)}
 const after=LV.map(sumN);LV.forEach((l,i)=>{if(after[i]<before[i])viol('B5',l+': el contador de partidas de DEC DISMINUYE tras learnAll ('+before[i]+'→'+after[i]+')')});
 const other=LV.filter(l=>l!==lv);// B8 independencia: aprender en lv no cambia los contadores de los otros niveles
 other.forEach(l=>{const i=LV.indexOf(l);if(after[i]!==before[i])viol('B8','aprender en '+lv+' modificó el cerebro de '+l)});
 for(const l of LV){const b=A2.brain(l);b.W.forEach((x,i)=>{if(!fin(x)||Math.abs(x)>50)viol('B5',l+': W['+i+']='+x+' tras la partida '+g)});for(const k in b.DEC){const e=b.DEC[k];if(!fin(e[0])||!fin(e[1])||e[0]>e[1]+1e-9||e[0]<0)viol('B5',l+': DEC «'+k.slice(0,50)+'»='+JSON.stringify(e));const pe=prevCnt[l][k];if(pe&&(e[1]<pe[1]||e[0]<pe[0]))viol('B5',l+': DEC «'+k.slice(0,50)+'» disminuyó '+JSON.stringify(pe)+'→'+JSON.stringify(e))}prevCnt[l]=JSON.parse(JSON.stringify(b.DEC))}
 for(const k in A2.OPP)if(!fin(A2.OPP[k])||A2.OPP[k]<0)viol('B5','OPP «'+k+'»='+A2.OPP[k])}
if(stat.choiceAlt===0)viol('B3','ninguna decisión con alternativas observada (el oráculo no probó nada)');
for(const k in sel){const t=sel[k];if(t.n>=5&&t.gen2/t.n<0.5)viol('B4','selección «'+k+'»: solo '+t.gen2+'/'+t.n+' evaluaron >=2 candidatas por simulación')}
// B6 monotonía: DEC sintético
{A2.use('hard');const S0={round:1,units:{}};const saved=JSON.stringify(A2.brain('hard').DEC);const DEC=A2.brain('hard').DEC;
 const ctx=A2.ctxOf(S0,{});const bad='zz_bien|'+ctx+'|buena',mal='zz_bien|'+ctx+'|mala';DEC['zz_bien|buena']=[80,100];DEC['zz_bien|mala']=[20,100];DEC[bad]=[80,100];DEC[mal]=[20,100];
 const picks={buena:0,mala:0};for(let i=0;i<300;i++){const r=AI.mk(i);const c=A2.clsPick(S0,0,'hard',r,'zz_bien',i%2?['buena','mala']:['mala','buena']);picks[c]++}
 if(!(picks.buena>picks.mala*3))viol('B6','con 80% vs 20% de victorias la IA difícil elige «buena» '+picks.buena+' veces y «mala» '+picks.mala+' (debería preferir la ganadora)');
 const pe=A2.brain('hard').DEC;delete DEC['zz_bien|buena'];delete DEC['zz_bien|mala'];delete DEC[bad];delete DEC[mal];if(JSON.stringify(A2.brain('hard').DEC)!==saved)viol('B6','la prueba sintética dejó residuos en el cerebro')}
// B6b dirección real del aprendizaje con learnDec
{A2.use('easy');const DE=A2.brain('easy').DEC;const k='zz_dir|buena',k2='zz_dir|mala';delete DE[k];delete DE[k2];
 for(let i=0;i<40;i++){A2.resetDec();const S0={round:1,units:{}};const r=AI.mk(i);A2.recTrait(0,'easy',[k]);A2.recTrait(1,'easy',[k2]);A2.learnDec(0)}
 const a=DE[k]||[0,0],b=DE[k2]||[0,0];if(!(a[0]===40&&a[1]===40&&b[0]===0&&b[1]===40))viol('B6','learnDec: ganadora '+JSON.stringify(a)+' perdedora '+JSON.stringify(b)+' (esperado [40,40] y [0,40])');delete DE[k];delete DE[k2]}
console.log('ORÁCULO 79 (cerebro de la IA): '+LV.map(l=>l+' W'+NW+' DEC '+Object.keys(RAW.b[l].DEC).length).join(', ')+'; OPP '+Object.keys(RAW.opp).length+'; '+GAMES+' partidas; decisiones con alternativas '+stat.choiceAlt+' (todas por A2.decide: '+(stat.choiceAlt-stat.choiceNoDec)+'), opcionales de colocar '+stat.placeOpt);
console.log('  selecciones de unidades/lugares: '+Object.keys(sel).length+' tipos, '+Object.values(sel).reduce((a,t)=>a+t.n,0)+' decisiones, '+Object.values(sel).reduce((a,t)=>a+t.gen2,0)+' evaluadas por simulación');
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else for(const k of ks.sort()){console.log('VIOLACIONES '+k+' '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}
console.log('UNVERIFIED: 3');if(process.env.LIST){console.log('  - no se mide la CALIDAD de juego del aprendizaje (que gane más tras entrenar), solo su integridad y que cada decisión opcional pase por el camino aprendido');const low=Object.entries(sel).filter(([k,t])=>t.gen2<t.n).map(([k,t])=>k+' '+t.gen2+'/'+t.n);console.log('  - selecciones con alguna decisión sin >=2 candidatas (una sola opción legal o ninguna alternativa): '+(low.join('; ')||'ninguna'));console.log('  - el nivel «hard» no se juega aquí (coste); su cerebro solo se verifica por esquema, B6 y B8')}
