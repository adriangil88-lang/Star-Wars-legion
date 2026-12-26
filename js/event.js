// Evento Conquista Galáctica (DOC28, vigente 2-feb-2026): emparejamiento suizo, Puntos de Evento (Victoria 3 / Empate 1 / Derrota 0), bye = victoria + 900 Puntos Derrotados,
// desempates (Strength of Schedule → Points Defeated → Victory Tokens → aleatorio), corte a Top 8 y eliminación directa sembrada.
(function(root){
const ROUNDS_CUT=[[4,16,4,0],[17,32,4,8],[33,64,5,8],[65,128,6,8],[129,256,7,16],[257,1e9,8,16]];        // jugadores: [min,max,rondas suizas,corte]
const ROUNDS_FULL=[[4,16,5],[17,32,5],[33,64,6],[65,128,7],[129,256,8],[257,1e9,9]];
function swissRounds(n,cut){if(cut!==false){const r=ROUNDS_CUT.find(x=>n>=x[0]&&n<=x[1]);if(r)return {rounds:r[2],cut:r[3]};return {rounds:4,cut:0}}const r=ROUNDS_FULL.find(x=>n>=x[0]&&n<=x[1]);return {rounds:r?r[2]:9,cut:0}}
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function create(names,seed,opt){opt=opt||{};const n=names.length,sw=swissRounds(n,opt.cut);
 return {v:1,seed:seed>>>0,rngN:0,round:0,rounds:opt.rounds||sw.rounds,cut:opt.cut===false?0:sw.cut,stage:'swiss',
  players:names.map((nm,i)=>({id:i,name:nm,ep:0,pd:0,vt:0,opps:[],bye:false,played:0,dropped:false})),pairings:[],history:[],bracket:null,rnd:(opt.seed||seed)>>>0}}
function R(E){E.rngN=(E.rngN||0)+1;let s=(E.seed+E.rngN*2654435761)>>>0;s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}
function shuffle(E,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R(E)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// Emparejamiento suizo: ronda 1 aleatorio; después, grupos por Puntos de Evento y al azar dentro del grupo, sin repetir rival cuando es posible; bye al azar en el grupo más bajo sin bye previo
function pair(E){if(E.stage!=='swiss')throw new Error('fase');const act=E.players.filter(p=>!p.dropped);E.round++;let pool=act.slice();let bye=null;
 if(pool.length%2){if(E.round===1)bye=shuffle(E,pool)[0];else{const rk=standings(E).filter(s=>pool.some(p=>p.id===s.id)).reverse().map(s=>E.players[s.id]); // del último al primero de la clasificación (EP, SoS, PD, VT, azar)
  bye=rk.find(p=>!p.bye)||rk[0]}pool=pool.filter(p=>p!==bye)}
 const order=E.round===1?shuffle(E,pool):shuffle(E,pool).sort((a,b)=>b.ep-a.ep);
 const out=[];const used=new Set();
 const solve=(arr)=>{ // backtracking: orden por EP, evita repeticiones
  if(!arr.length)return [];const a=arr[0];for(let i=1;i<arr.length;i++){const b=arr[i];if(a.opps.includes(b.id))continue;const rest=solve(arr.filter((_,k)=>k!==0&&k!==i));if(rest)return [[a.id,b.id]].concat(rest)}return null};
 let pr=solve(order);if(!pr){pr=[];for(let i=0;i<order.length;i+=2)pr.push([order[i].id,order[i+1].id])}
 E.pairings=pr.map(([a,b],i)=>({table:i+1,a,b,done:false,res:null}));
 if(bye){E.pairings.push({table:0,a:bye.id,b:null,done:true,res:{winner:bye.id,bye:true}});report(E,bye.id,null,{winner:bye.id,pdA:900,pdB:0,vtA:0,vtB:0,bye:true},true)}
 return E.pairings}
// resultado: {winner:id|null(empate), pdA, pdB, vtA, vtB}
function report(E,a,b,res,isBye){const A=E.players[a],B=b===null?null:E.players[b];
 const pr=E.pairings.find(p=>p.a===a&&p.b===b);if(pr&&!isBye){pr.done=true;pr.res=res}
 const win=res.winner;const pts=(p,o)=>win===null||win===undefined?1:(win===p.id?3:0);
 A.ep+=pts(A);A.pd+=res.pdA||0;A.vt+=res.vtA||0;A.played++;if(isBye)A.bye=true;
 if(B){B.ep+=pts(B);B.pd+=res.pdB||0;B.vt+=res.vtB||0;B.played++;A.opps.push(B.id);B.opps.push(A.id)}}
// Resultado de partida de Legion: pd = puntos del ejército rival derrotados (unidad completamente derrotada, con mejoras)
function simulate(E,a,b){const r=R(E);const pa=Math.round(300+R(E)*500),pb=Math.round(300+R(E)*500);const w=r<.06?null:(pa>pb?a:b);return {winner:w,pdA:pa,pdB:pb,vtA:Math.floor(R(E)*12),vtB:Math.floor(R(E)*12)}}
function pending(E){return E.pairings.filter(p=>!p.done)}
function sos(E,p){if(!p.opps.length)return 0;return p.opps.reduce((t,id)=>{const o=E.players[id];return t+(o.played?o.ep/o.played:0)},0)/p.opps.length}
// clasificación con desempates (orden: EP, SoS, PD, VT, aleatorio)
function standings(E){const tag={};E.players.forEach(p=>tag[p.id]=R(E));
 return E.players.slice().sort((x,y)=>y.ep-x.ep||sos(E,y)-sos(E,x)||y.pd-x.pd||y.vt-x.vt||tag[x.id]-tag[y.id]).map((p,i)=>({rank:i+1,id:p.id,name:p.name,ep:p.ep,sos:+sos(E,p).toFixed(3),pd:p.pd,vt:p.vt}))}
// fin de rondas suizas: ¿hay corte?
function finishSwiss(E){const st=standings(E);if(!E.cut||E.players.length<=E.cut){E.stage='done';E.final=st;return st}
 const top=st.slice(0,E.cut).map(s=>s.id);E.stage='bracket';E.bracket=seedBracket(top);return st}
function seedBracket(ids){ // sembrado estándar 1v8, 4v5, 2v7, 3v6
 const n=ids.length;let rounds=[];let order=[0];while(order.length<n){const m=order.length*2;order=order.flatMap(i=>[i,m-1-i])}
 const first=[];for(let i=0;i<n;i+=2)first.push({a:ids[order[i]],b:ids[order[i+1]],w:null});return [first]}
function bracketReport(E,matchIdx,winner){const r=E.bracket[E.bracket.length-1];if(winner===null||winner===undefined){const m=r[matchIdx];winner=R(E)<.5?m.a:m.b} // empate en eliminatoria: Tirada de Prioridad (azar)
 r[matchIdx].w=winner;
 if(r.every(m=>m.w!==null)){if(r.length===1){E.stage='done';E.champion=winner;return}const nxt=[];for(let i=0;i<r.length;i+=2)nxt.push({a:r[i].w,b:r[i+1].w,w:null});E.bracket.push(nxt)}}
// Fin de partida por Tiempo: tras la Fase Final gana quien tenga más fichas de VP; empate → más puntos derrotados (solo unidades completamente derrotadas, con mejoras); empate → ejército de más puntos; si no, Empate
function timeWinner(m){if(m.vpA!==m.vpB)return m.vpA>m.vpB?'A':'B';if(m.pdA!==m.pdB)return m.pdA>m.pdB?'A':'B';if(m.ptsA!==m.ptsB)return m.ptsA>m.ptsB?'A':'B';return null}
// Concesión: el que concede pierde; el ganador recibe 900 Puntos Derrotados o su total actual, el mayor
function concedeResult(conceder,pdWinner){return {pdWinner:Math.max(900,pdWinner||0),loser:conceder}}
// Duración variable de la ronda suiza: base 150 min (Recon 90) + 1 minuto por cada Block (D) y Surge (E) en 5 dados rojos de defensa
function roundMinutes(faces,recon){return (recon?90:150)+faces.filter(f=>f==='block'||f==='surge').length}
// Compatibilidad de Eventos guardados (localStorage) de versiones anteriores o corruptos: rellena lo que falte; devuelve null si es utilizable o el motivo (la interfaz lo descarta). Idempotente.
function migrate(E){
 if(!E||typeof E!=='object'||Array.isArray(E))return 'Evento no es un objeto';
 if(!Array.isArray(E.players)||E.players.length<2)return 'jugadores inválidos';
 const num=(o,k,d)=>{if(typeof o[k]!=='number'||!isFinite(o[k]))o[k]=d};
 for(let i=0;i<E.players.length;i++){const p=E.players[i];if(!p||typeof p!=='object')return 'jugador '+i+' inválido';if(p.id!==i)p.id=i;if(typeof p.name!=='string')p.name='J'+(i+1);for(const k of ['ep','pd','vt','played'])num(p,k,0);
  if(!Array.isArray(p.opps))p.opps=[];if(p.opps.some(o=>!E.players[o]))return 'rival inexistente en jugador '+i;if(typeof p.bye!=='boolean')p.bye=!!p.bye;if(typeof p.dropped!=='boolean')p.dropped=!!p.dropped}
 if(E.stage!=='swiss'&&E.stage!=='bracket'&&E.stage!=='done'){if(E.stage===undefined)E.stage='swiss';else return 'fase inválida'}
 num(E,'v',1);num(E,'seed',1);num(E,'rngN',0);num(E,'round',0);num(E,'rnd',E.seed);
 const sw=swissRounds(E.players.length,E.cut!==0);num(E,'rounds',sw.rounds);num(E,'cut',sw.cut);
 if(!Array.isArray(E.history))E.history=[];if(!Array.isArray(E.pairings))E.pairings=[];
 for(const pr of E.pairings){if(!pr||typeof pr!=='object'||!E.players[pr.a]||(pr.b!==null&&!E.players[pr.b]))return 'emparejamiento inválido';if(typeof pr.done!=='boolean')pr.done=!!pr.done}
 if(E.stage==='bracket'){if(!Array.isArray(E.bracket)||!E.bracket.length||E.bracket.some(r=>!Array.isArray(r)||r.some(m=>!m||!E.players[m.a]||!E.players[m.b])))return 'eliminatoria inválida'}else if(E.bracket===undefined)E.bracket=null;
 return null}
const API={migrate,timeWinner,concedeResult,roundMinutes,swissRounds,create,pair,report,simulate,pending,standings,sos,finishSwiss,bracketReport,seedBracket};
if(typeof module!=='undefined')module.exports=API;else root.GCEvent=API;
})(typeof window!=='undefined'?window:globalThis);
