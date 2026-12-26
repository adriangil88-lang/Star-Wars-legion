// ORÁCULO 260: cerebro de la IA (AI2) guardado en localStorage (legion_brain2) o incrustado (AIBRAIN), corrupto o de otra versión.
// B1 importBrain(basura) no lanza (null, números, texto, listas, b/W/DEC/opp con tipos erróneos)
// B2 tras importar basura, los pesos W de cada nivel son 16 números finitos y las entradas de DEC son [n, m] finitos y ≥0, OPP son números finitos (si no, la IA se corrompe con NaN)
// B3 una partida IA vs IA completa con el cerebro corrupto importado termina sin excepción y sin acciones inválidas repetidas
// B4 exportBrain → importBrain es la identidad (ida y vuelta) y el JSON exportado es válido
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%7===0)ok=!ok;if(!ok)V.push(l)};
const js=x=>String(JSON.stringify(x,(k,v)=>typeof v==='number'&&!isFinite(v)?'NF':v)).slice(0,70);const cl=x=>JSON.parse(JSON.stringify(x));
const junk=[null,undefined,NaN,Infinity,-1,0,'x','',[],{},true,[1],{a:1},[null],[NaN],['a','b']];
const healthy=cl(A2.exportBrain());
function bad(o,pth,acc){if(typeof o==='number'){if(!isFinite(o))acc.push(pth)}else if(o&&typeof o==='object')for(const k in o)bad(o[k],pth+'.'+k,acc)}
function check(lab){const b=A2.exportBrain();for(const l of A2.LEVELS){const W=b.b[l].W;chk('B2 '+lab+' W['+l+'] no son 16 números finitos',Array.isArray(W)&&W.length===A2.DEF.length&&W.every(x=>typeof x==='number'&&isFinite(x)));
 const DEC=b.b[l].DEC;let ok=DEC&&typeof DEC==='object';let ex='';if(ok)for(const k in DEC){const e=DEC[k];if(!(Array.isArray(e)&&e.length===2&&e.every(x=>typeof x==='number'&&isFinite(x)&&x>=0))){ok=false;ex=k+'='+JSON.stringify(e);break}}chk('B2 '+lab+' DEC['+l+'] entrada inválida '+ex,ok)}
 const o=b.opp;chk('B2 '+lab+' OPP inválido',o&&typeof o==='object'&&Object.values(o).every(x=>typeof x==='number'&&isFinite(x)))}
function game(g){const r=AI.mk(g*17+3);const f=['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+300,r),SP.army(f[1],g+400,r)];let S=E.newGame(D,sp,g+50,{mission:true});A2.startGame();const rr=[AI.mk(g+7),AI.mk(g+8)];let n=0,errs=0;
 while(S.phase!=='over'&&n++<6000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error){errs++;if(errs>3)break;continue}S=res.state}return {over:S.phase==='over',errs}}
// B1/B2 estructurados
const variants=[];for(const j of junk){variants.push(j);variants.push({v:2,b:j});variants.push({v:2,b:{medium:j}});variants.push({v:2,b:{medium:{W:j,DEC:j}},opp:j});variants.push({v:2,b:{medium:{W:A2.DEF.map(()=>j),DEC:{'a|b|c':j}}},opp:{x:j}});variants.push({v:2,b:{easy:{W:A2.DEF.map((_,i)=>i?1:j),DEC:{k:[j,j]}},hard:{W:[...A2.DEF.slice(1),j],DEC:{k:[1,j]}}},opp:{k:j}})}
for(const v of variants){A2.importBrain(cl(healthy));let thr=null;try{A2.importBrain(typeof v==='object'&&v!==null?cl(v):v)}catch(e){thr=e}chk('B1 importBrain lanza con '+js(v)+': '+(thr&&thr.message),!thr);if(!thr)check('tras '+String(JSON.stringify(v)).slice(0,60))}
// B3 partida con cerebro corrupto
for(const v of [{v:2,b:{medium:{W:A2.DEF.map((_,i)=>i%2?NaN:null),DEC:{'a|b|c':'x'}}},opp:{x:NaN}},{v:2,b:{medium:{W:A2.DEF.map(()=>'1'),DEC:{k:[NaN,1]}},hard:{W:A2.DEF.map(()=>Infinity),DEC:{}}},opp:{k:'z'}}]){A2.importBrain(cl(healthy));let thr=null,res=null;try{A2.importBrain(cl(v));res=game(11)}catch(e){thr=e}chk('B3 partida con cerebro corrupto lanza: '+(thr&&thr.message),!thr);chk('B3 la partida no termina o genera errores: '+JSON.stringify(res),!!res&&res.over&&res.errs===0)}
// B4
A2.importBrain(cl(healthy));const a=JSON.stringify(A2.exportBrain());A2.importBrain(JSON.parse(a));chk('B4 exportBrain/importBrain es identidad',JSON.stringify(A2.exportBrain())===a);
// B6 el cerebro preentrenado incrustado (js/aibrain.js) se importa sin perder ninguna entrada
{const t=require('fs').readFileSync(J+'aibrain.js','utf8');const rt={};new Function('window','root','self',t+';')(rt,rt,rt);const B=rt.AIBRAIN;chk('B6 aibrain.js define AIBRAIN',!!B&&!!B.b);if(B){A2.importBrain(cl(healthy));A2.importBrain(cl(B));const e=A2.exportBrain();for(const l of A2.LEVELS){chk('B6 '+l+' W idénticos',JSON.stringify(e.b[l].W)===JSON.stringify(B.b[l].W));chk('B6 '+l+' DEC sin pérdidas ('+Object.keys(B.b[l].DEC).length+')',Object.keys(e.b[l].DEC).length===Object.keys(B.b[l].DEC).length)}chk('B6 OPP sin pérdidas',Object.keys(e.opp).length===Object.keys(B.opp||{}).length)}}
A2.importBrain(cl(healthy));
unv.push('B5 loadAll (lectura de localStorage legion_brain2 con JSON.parse en try) y AIBRAIN incrustado se prueban a través de importBrain, que es lo que llaman; en Node root.localStorage no existe y no se ejecuta la ruta del navegador');
console.log('ORÁCULO 260 (cerebro de la IA corrupto): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
