const dDice=r=>{const e=r&&r.ev.filter(x=>x.t==='defense').pop();return e?e.dice.length:-1};
const lostA=r=>deadA(r);
const BL=n=>Array(n).fill('blank');
// ===== S1 Spray: el arma añade sus dados tantas veces como minis del defensor en LOS (p.57) =====
for(let k=1;k<=4;k++)for(const n of [1,2]){const r=rng({atk:BL(20),w:{dice:{red:n},kw:['Spray']},pre:(T,X,EN)=>{T.units[EN].minis.forEach((m,j)=>{m.dead=j>=k})}});
 chk('SPRAY',r&&r.roll[0]&&r.roll[0].dice.length===n*k,'Spray con '+n+' dado(s) contra '+k+' minis: esperado '+(n*k)+' dados, motor '+(r&&r.roll[0]&&r.roll[0].dice.length))}
{const r=rng({atk:BL(20),w:{dice:{red:2},kw:[]},pre:(T,X,EN)=>{}});chk('SPRAY',r&&r.roll[0]&&r.roll[0].dice.length===2,'sin Spray el arma aporta sus dados una sola vez')}
// ===== S2 Cover X + Sharpshooter X + Suppressed + Blast (p.33 y glosario) =====
function simCover(hits,cv,blast,QD){let i=0;if(cv>0&&!blast){const pool=QD.slice(0,hits);i=hits;const cn=pool.filter(f=>f==='block').length+(cv===2?pool.filter(f=>f==='surge').length:0);hits-=Math.min(hits,cn)}
 const dd=QD.slice(i,i+hits);return Math.max(0,hits-dd.filter(f=>f==='block').length)}
const QDS=[['block','block','block','surge','blank','blank','blank'],['surge','surge','block','blank','block','blank','blank'],['blank','blank','blank','blank','blank','blank','blank']];
for(const c of [0,1,2])for(const s of [0,1])for(const x of [0,1,2])for(const blast of [false,true])for(const QDx of QDS.slice(0,2)){
 const H=5;const cv=Math.max(0,Math.min(2,c+s)-x);
 const kwA=[];if(blast)kwA.push('Blast');
 const r=rng({atk:BL(0).concat(Array(H).fill('hit')),def:QDx.slice(),dkw:c?['Cover '+c]:[],aover:x?{kw:['Sharpshooter '+x]}:undefined,w:{dice:{red:H},kw:kwA},pre:s?(T,X,EN)=>{T.units[EN].tokens.suppression=+D.units[T.units[EN].def].courage}:undefined});
 if(!r||!r.sum){V('COVER','sin resultado');continue}
 const want=simCover(H,cv,blast,QDx);const hasCoverEv=r.ev.some(e=>e.t==='cover'&&e.cover!=='none');
 chk('COVER',wd(r)===want,'Cover '+c+(s?' + Suppressed':'')+' Sharpshooter '+x+(blast?' Blast':'')+' (valor '+cv+') dados '+QDx.join(',')+': esperado '+want+' Heridas, motor '+wd(r));
 chk('COVER',hasCoverEv===(cv>0&&!blast),'Cover valor '+cv+(blast?' con Blast':'')+': el evento de cobertura '+(hasCoverEv?'salió':'no salió')+' y debía '+((cv>0&&!blast)?'salir':'no salir'))}
// Immune: Blast del defensor: Blast no ignora su cobertura
for(const imm of [false,true]){const r=rng({atk:Array(5).fill('hit'),def:QDS[0].slice(),dkw:imm?['Cover 2','Immune: Blast']:['Cover 2'],w:{dice:{red:5},kw:['Blast']}});const want=simCover(5,2,!imm,QDS[0]);chk('BLAST',wd(r)===want,'Blast contra Immune: Blast='+imm+': esperado '+want+', motor '+wd(r))}
// ===== S3 High Velocity: el defensor no puede gastar Dodge si TODAS las armas del pool son High Velocity =====
for(const hv of [false,true])for(const d of [0,1,2,4])for(const atk of [['hit','hit','hit'],['crit','hit','hit'],['hit']]){
 const r=rng({atk,w:{dice:{red:atk.length},kw:hv?['High Velocity']:[]},pre:(T,X,EN)=>{T.units[EN].tokens.dodge=d}});if(!r||!r.sum){V('HVEL','sin resultado');continue}
 const hh=atk.filter(a=>a==='hit').length,cc=atk.filter(a=>a==='crit').length;const want=cc+hh-(hv?0:Math.min(d,hh));
 chk('HVEL','HV='+hv&&wd(r)===want,'High Velocity='+hv+' Dodge '+d+' dados '+atk.join(',')+': esperado '+want+', motor '+wd(r))}
// ===== S4 Block: si gasta Dodge, convierte e en d hasta el final del ataque =====
for(const blk of [false,true])for(const d of [0,1,2])for(const hv of [false,true]){
 const r=rng({atk:['hit','hit','hit'],def:['surge','surge','surge','surge'],dkw:blk?['Block']:[],w:{dice:{red:3},kw:hv?['High Velocity']:[]},pre:(T,X,EN)=>{T.units[EN].tokens.dodge=d}});if(!r||!r.sum){V('BLOCK','sin resultado');continue}
 const spent=hv?0:Math.min(d,3);const left=3-spent;const want=(blk&&spent>0)?0:left;
 chk('BLOCK',wd(r)===want,'Block='+blk+' Dodge '+d+' HV='+hv+': esperado '+want+' Heridas, motor '+wd(r))}
// ===== S5 Deflect: contra ataques a distancia, e->d; si hay 1+ e el atacante sufre 1 Herida (no una por e) =====
for(const kind of ['rng','mel'])for(const hv of [false,true])for(const imm of [false,true])for(const pat of [['surge','surge','blank'],['blank','blank','blank'],['surge','blank','blank'],['block','surge','surge']]){
 if(kind==='mel'&&(hv||imm))continue;
 const o={atk:['hit','hit','hit'],def:pat.slice(),dkw:['Deflect'],keep:true,choices:[{mini:0,weapon:1}],aover:imm?{kw:['Immune: Deflect']}:undefined,w:{dice:{red:3},kw:hv?['High Velocity']:[]}};
 const r=kind==='mel'?melS(Object.assign(o,{w:{dice:{red:3},kw:[]}})):rng(o);if(!r||!r.sum){V('DEFLECT','sin resultado');continue}
 const on=kind==='rng'&&!(hv)&&!imm;const sg=pat.filter(f=>f==='surge').length,bk=pat.filter(f=>f==='block').length;
 const wantW=3-bk-(on?sg:0);const wantL=(on&&sg>0)?1:0;
 chk('DEFLECT',wd(r)===wantW&&deadA(r)===wantL,'Deflect '+kind+' HV='+hv+' ImmuneDeflect='+imm+' dados '+pat.join(',')+': esperado '+wantW+' Heridas al defensor y '+wantL+' al atacante, motor '+wd(r)+'/'+deadA(r))}
// ===== S6 Uncanny Luck X: repite hasta X dados de defensa =====
for(const X of [1,2,3,5])for(const pat of [['blank','blank','blank','blank'],['surge','blank','block','blank'],['block','block','block','block']]){
 const r=rng({atk:Array(4).fill('hit'),def:pat.concat(['block','block','block','block','block']),dkw:['Uncanny Luck '+X],w:{dice:{red:4},kw:[]}});if(!r||!r.sum){V('UNCANNY','sin resultado');continue}
 const bad=pat.filter(f=>f!=='block').length;const want=4-(4-bad)-Math.min(X,bad);
 chk('UNCANNY',wd(r)===want,'Uncanny Luck '+X+' dados '+pat.join(',')+': esperado '+want+' Heridas, motor '+wd(r))}
// ===== S7 Danger Sense X: +1 dado de defensa por ficha de Supresión, hasta X =====
for(const X of [1,2,3])for(const s of [0,1,2,3,4])for(const has of [true,false]){
 const r=rng({atk:Array(3).fill('hit'),dkw:has?['Danger Sense '+X]:[],w:{dice:{red:3},kw:['Blast']},pre:(T,X_,EN)=>{T.units[EN].tokens.suppression=s}});if(!r||!r.sum){V('DANGER','sin resultado');continue}
 const want=3+(has?Math.min(X,s):0);chk('DANGER',dDice(r)===want,'Danger Sense '+(has?X:'no')+' con '+s+' Supresión: esperado '+want+' dados de defensa, motor '+dDice(r))}
// ===== S8 Impervious: -1 a Pierce (mín 0) =====
for(const imp of [false,true])for(const P of [0,1,2,3])for(const nb of [1,3,4]){
 const r=rng({atk:Array(4).fill('hit'),def:Array(nb).fill('block').concat(BL(8)),dkw:imp?['Impervious']:[],w:{dice:{red:4},kw:P?['Pierce '+P]:[]}});if(!r||!r.sum){V('IMPERV','sin resultado');continue}
 const pe=imp?Math.max(0,P-1):P;const bl=Math.min(nb,4);const want=Math.max(0,4-Math.max(0,bl-pe));
 chk('IMPERV',wd(r)===want,'Impervious='+imp+' Pierce '+P+' con '+nb+' bloqueos: esperado '+want+' Heridas, motor '+wd(r))}
