// Construcción de la misión con mazos de batalla (reglamento p.19). Módulo puro y determinista.
(function(root){
function mk(seed){let a=seed>>>0;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// 4 dados negros de ataque: 3 impacto, 1 crítico, 1 surge, 3 blanco. Azul = más críticos; empate: impactos; empate: surges; si no, se repite.
function rollBlue(r){for(;;){const roll=()=>{let h=0,c=0,s=0;for(let i=0;i<4;i++){const x=Math.floor(r()*8);if(x<3)h++;else if(x===3)c++;else if(x===4)s++}return [c,h,s]};const a=roll(),b=roll();
  for(let k=0;k<3;k++)if(a[k]!==b[k])return {blue:a[k]>b[k]?0:1,dice:[a,b]}}}
// decks: [{obj:[3],sec:[3],adv:[3]},{...}]
function start(decks,seed){const r=mk(seed);const rb=rollBlue(r);const B={seed,n:0,blue:rb.blue,dice:rb.dice,step:'first',turn:rb.blue,mods:[0,0],slot:{obj:null,sec:null,adv:[null,null]},
  deck:decks.map(d=>({obj:shuffle(d.obj,r),sec:shuffle(d.sec,r),adv:shuffle(d.adv,r)})),disc:[{obj:[],sec:[],adv:[]},{obj:[],sec:[],adv:[]}],log:[]};return B}
function draw(B,p,type){const d=B.deck[p][type];if(!d.length){const r=mk(B.seed+101*(++B.n));B.deck[p][type]=shuffle(B.disc[p][type],r);B.disc[p][type]=[]}return B.deck[p][type].shift()}
function put(B,p,type,slotAdv){ // descarta la carta actual (al descarte de su dueño) y revela la superior del mazo de p
 const cur=type==='adv'?B.slot.adv[slotAdv]:B.slot[type];if(cur)B.disc[cur.owner][type].push(cur.name);
 const name=draw(B,p,type);const c={name,owner:p};if(type==='adv')B.slot.adv[slotAdv]=c;else B.slot[type]=c;B.log.push({p,type,name});return name}
function options(B){if(B.step==='first')return ['obj','sec'];if(B.step==='mod')return ['obj','sec','adv','advOpp','blue','pass'];return []}
function act(B0,p,choice){const B=JSON.parse(JSON.stringify(B0));if(B.step==='done')return {error:'la misión ya está construida'};if(p!==B.turn)return {error:'no es tu turno'};if(!options(B).includes(choice))return {error:'opción no válida'};
 if(B.step==='first'){const o=1-p,other=choice==='obj'?'sec':'obj';put(B,p,choice);put(B,o,other);put(B,B.blue,'adv',B.blue);put(B,1-B.blue,'adv',1-B.blue);B.step='mod';B.turn=B.blue;return {state:B}}
 if(choice==='obj'||choice==='sec')put(B,p,choice);else if(choice==='adv')put(B,p,'adv',p);else if(choice==='advOpp')put(B,1-p,'adv',1-p);else if(choice==='blue'){B.blue=p;B.log.push({p,type:'blue'})}else B.log.push({p,type:'pass'});
 B.mods[p]++;if(B.mods[0]>=2&&B.mods[1]>=2)B.step='done';else{B.turn=1-p;if(B.mods[B.turn]>=2)B.turn=p}return {state:B}}
function result(B){return {mission:B.slot.obj.name,secondary:B.slot.sec.name,advantage:[B.slot.adv[0].name,B.slot.adv[1].name],blue:B.blue}}
// Recon (DOC13, Setup 5-6): un jugador tira 1 dado rojo de defensa (Block => ese jugador es el Azul; si no, es el Rojo). Después el Azul roba al azar 1 Objetivo y 1 Secundario
// del mazo fijo de Recon y cada jugador roba al azar su carta de Ventaja de su mazo. Sin modificaciones ni elecciones. r() = aleatorio en [0,1).
function reconBuild(r,obj,sec,adv0,adv1){const die=['block','block','block','surge','blank','blank'][Math.floor(r()*6)];const blue=die==='block'?0:1;
 const pick=a=>a[Math.floor(r()*a.length)];const o=pick(obj),s=pick(sec),a0=pick(adv0),a1=pick(adv1);
 return {die,blue,mission:o,secondary:s,advantage:[a0,a1]}}
const API={start,act,options,result,rollBlue,reconBuild};
if(typeof module!=='undefined')module.exports=API;else root.MissionBuild=API;
})(this);
