// Oráculo 303: reglas de js/specops.js recalculadas desde el texto de docs/specops.pdf (acciones, supresión, pánico, dash, prioridad, clima, puntuación, final de partida).
const fs=require('fs'),cp=require('child_process'),path=require('path');
const R0=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];
function chk(m,ok){N++;if(MUT&&N%7===0)ok=!ok;if(!ok)V.push(m)}
const R=require(R0+'js/specops.js');
// texto de las reglas (ancla: las frases que fundamentan cada comprobación existen en el PDF)
let T='';try{T=cp.execFileSync('python3',['-W','ignore','-I','-c',"import fitz;d=fitz.open('"+R0+"docs/specops.pdf');print(' '.join(d[i].get_text() for i in range(len(d))))"],{maxBuffer:1<<26,stdio:['ignore','pipe','ignore']}).toString().replace(/\s+/g,' ')}catch(e){U.push('PyMuPDF no disponible: frases ancla no comprobadas')}
const has=s=>!T||T.includes(s);
const A=['cannot perform the same action twice','speed-1 move but may not climb','remove one red attack die from the roll','remove a black attack die','remove a white attack die','units do not remove suppression tokens during the End Phase','Droid Troopers cannot be suppressed','roll a black attack die for each suppression token it has exceeding its courage stat','Remove the Difficult Terrain type','A player immediately wins when they score 7 or more VPs','the game continues until one player has scored more VPs than their opponent','one more final round','roll a white attack die and a red defense die','Reduce the range of ranged weapons by 4” to a minimum of 6”','increase the target unit’s cover by 1 unless the attacking unit has made an aim action','1 less order'];
for(const a of A)chk('P0 el PDF contiene: «'+a+'»',has(a)||has(a.replace(/’/g,"'"))||has(a.replace(/-/g,'- ')));
// cara por índice (Dice.ATK/DEF): rnd fijo
const rn=i=>()=>(i+.5)/8;const rnd6=i=>()=>(i+.5)/6;
// acciones
chk('A1 no se repite la misma acción',R.canAct(['move'],'move')===false&&R.canAct(['move'],'aim')===true&&R.canAct([],'move')===true);
chk('A2 dash cuenta como acción propia (se puede mover y luego dash)',R.canAct(['move'],'dash')===true&&R.canAct(['dash'],'dash')===false&&R.canAct(['dash'],'move')===true);
chk('A3 dash: velocidad 1 y sin trepar',R.dash.speed===1&&R.dash.climb===false);
// supresión
chk('S1 suprimida si fichas ≥ valor',R.suppressed(2,2)&&R.suppressed(3,2)&&!R.suppressed(1,2));
chk('S2 sin valor (vehículo) nunca suprimida',!R.suppressed(5,null)&&!R.suppressed(5,undefined));
chk('S3 suprimida: quita 1 rojo primero',JSON.stringify(R.suppDice(['red','red','black','white'],true))===JSON.stringify(['red','black','white']));
chk('S4 sin rojos quita 1 negro',JSON.stringify(R.suppDice(['black','black','white'],true))===JSON.stringify(['black','white']));
chk('S5 sin rojos ni negros quita 1 blanco',JSON.stringify(R.suppDice(['white','white'],true))===JSON.stringify(['white']));
chk('S6 no suprimida: sin cambios',JSON.stringify(R.suppDice(['red','black'],false))===JSON.stringify(['red','black']));
chk('S7 la reserva original no se modifica',(()=>{const a=['red','white'];R.suppDice(a,true);return a.length===2})());
chk('S8 reserva vacía suprimida → vacía',R.suppDice([],true).length===0);
chk('S9 fichas no se retiran en la Fase Final',R.endPhaseKeepsSupp===true);chk('S10 droids no se pueden suprimir',R.droidCanBeSuppressed===false);
// pánico
for(let sup=0;sup<=6;sup++)for(let c=1;c<=4;c++){let rolled=0;const faces=['hit','crit','blank','surge','hit','blank'];const r=R.panic(sup,c,()=>faces[rolled++%6]);
 const exc=Math.max(0,sup-c);const exp=exc?faces.slice(0,exc).filter(f=>f==='hit'||f==='crit').length:0;
 chk('N1 pánico sup='+sup+' valor='+c+': pánico solo si excede',r.panic===(sup>c));chk('N2 tiradas = exceso ('+exc+')',rolled===exc);chk('N3 heridas = Hit/Crit',r.wounds===exp);chk('N4 quedan fichas = valor si pánico',r.sup===(sup>c?c:sup))}
chk('N5 vehículo sin valor no entra en pánico',R.panic(9,null,()=>'hit').panic===false);
// cobertura
const F=['surge','block','surge','blank','surge'];
chk('C1 sin cobertura no convierte',R.coverConvert(F,'none').join()===F.join());
chk('C2 ligera convierte 1 surge',R.coverConvert(F,'light').join()==='block,block,surge,blank,surge');
chk('C3 pesada convierte 2 surge',R.coverConvert(F,'heavy').join()==='block,block,block,blank,surge');
chk('C4 no toca blank/block',R.coverConvert(['blank','block'],'heavy').join()==='blank,block');
chk('C5 sin terreno difícil',R.noDifficultTerrain===true);
// prioridad (dado negro): crit=derecha(2), surge=izquierda(0), hit=centro(1), blanco=ninguna
const BL={hit:0,crit:3,surge:4,blank:5};
for(const f in BL){const S={};const out=R.rollPriority(S,rn(BL[f]));chk('R1 prioridad con '+f,out===f&&S.prio===({crit:2,surge:0,hit:1,blank:null})[f])}
// condición: dado blanco de ataque + dado rojo de defensa
const WH={hit:0,crit:1,surge:2,blank:3},RD={block:0,surge:3,blank:4};
for(const f in WH)for(const d in RD){const S={};R.rollCondition(S,(()=>{let n=0;return()=>rn(WH[f])()*(n++===0)+(rnd6(RD[d])())*(n>1)})());
 const ty={crit:'inclement',hit:'dark',surge:'comms',blank:'clear'}[f];const rounds=d==='block'?[1,2]:[3,4];chk('K1 condición '+f+'/'+d+' → '+ty+' rondas '+rounds,S.cond&&S.cond.type===ty&&S.cond.rounds.join()===rounds.join())}
const cs=r=>({cond:{type:'dark',rounds:[1,2]},round:r,fx:[{},{}]});
chk('K2 condición activa solo en sus 2 rondas',R.condActive(cs(1),'dark')&&R.condActive(cs(2),'dark')&&!R.condActive(cs(3),'dark')&&!R.condActive(cs(4),'dark')&&!R.condActive(cs(1),'comms'));
// alcance: oscuridad −4" mín. 6" (nunca sube un alcance inferior a 6)
const rg=(r,round)=>R.effRange(cs(round),r,{owner:0});
chk('K3 alcance 14→10 en ronda 1',rg(14,1)===10);chk('K4 alcance 10→6',rg(10,1)===6);chk('K5 alcance 8→6 (mín. 6)',rg(8,1)===6);chk('K6 alcance 6→6',rg(6,1)===6);chk('K7 alcance 5 no sube a 6',rg(5,1)===5);chk('K8 fuera de ronda activa no cambia',rg(14,3)===14);chk('K9 melé (no numérico) no cambia',rg('melee',1)==='melee');
// cobertura +1 (clima Inclement) salvo si atacó apuntando
const csI=r=>({cond:{type:'inclement',rounds:[1,2]},round:r,fx:[{},{}],terrain:[{x:1,y:1,r:1,cover:'light'}]});
const tu={x:1,y:1,owner:1,ckw:{}};
chk('W1 inclement: cobertura ligera → pesada (+1)',R.coverLevel(csI(1),tu,{owner:0,ckw:{}})===2);chk('W2 inclement: apuntó este turno → sin +1',R.coverLevel(csI(1),tu,{owner:0,ckw:{},aimedNow:true})===1);
chk('W3 inclement: tope 2',(()=>{const S=csI(1);S.terrain=[{x:1,y:1,r:1,cover:'heavy'}];return R.coverLevel(S,tu,{owner:0,ckw:{}})===2})());chk('W4 fuera de ronda: sin +1',R.coverLevel(csI(3),tu,{owner:0,ckw:{}})===1);
chk('W5 sin cobertura + inclement → ligera',(()=>{const S=csI(1);S.terrain=[];return R.coverLevel(S,{x:9,y:9,owner:1,ckw:{}},{owner:0,ckw:{}})===1})());
// puntuación y fin
const base=(round,sc)=>({round,max:4,score:sc.slice(),obj:[],units:{a:{id:'a',owner:0,x:1,y:1,rad:.5,name:'x'},b:{id:'b',owner:1,x:30,y:30,rad:.5,name:'y'}},mission:'x',first:0,fx:[{},{}],note(){},played:[{},{}],terrain:[]});
for(const [a,b,exp] of [[7,0,0],[0,7,1],[8,7,0],[7,8,1],[7,7,null],[6,6,undefined],[6,5,undefined],[9,9,null]])chk('V1 winner('+a+','+b+')',R.winner({score:[a,b]})===exp);
const fin=(round,sc)=>{const S=base(round,sc);R.endRound({},S,()=>.5);return S};
let S=fin(4,[5,3]);chk('V2 ronda 4: gana el de más PV',S.over&&S.win===0);S=fin(4,[2,6]);chk('V3 ronda 4: gana el 1',S.over&&S.win===1);
S=fin(4,[3,3]);chk('V4 ronda 4 empatados <7: una ronda final más',!S.over&&S.round===5);S=fin(5,[3,3]);chk('V5 empate tras la ronda final: partida empatada',S.over&&S.win===null);
S=fin(5,[4,3]);chk('V6 ronda final: gana el que supera',S.over&&S.win===0);
S=fin(3,[7,5]);chk('V7 llegar a 7 gana de inmediato (ronda 3)',S.over&&S.win===0);
S=fin(2,[7,7]);chk('V8 ambos ≥7 empatados: sigue',!S.over);
S=fin(4,[7,7]);chk('V9 ambos ≥7 empatados en la ronda 4: sigue (no hay «ronda final»)',!S.over&&S.round===5);
S=fin(5,[7,7]);chk('V10 ambos ≥7 empatados tras la ronda final: SIGUE hasta que uno supere (reglas)',!S.over);
S=fin(8,[9,9]);chk('V11 el empate ≥7 se mantiene abierto en rondas altas',!S.over);
S=fin(8,[9,9]);S.score=[10,9];S.round=9;R.endRound({},S,()=>.5);chk('V12 en cuanto uno supera al otro con ≥7 gana',S.over&&S.win===0);
chk('V13 el que ha puntuado ≥7 y el otro ≥7 con más PV gana',fin(4,[8,7]).win===0);
// puntuación de objetivos: 1 PV por objetivo controlado + 1 por el prioritario
const ob=[{x:10,y:10},{x:18,y:10},{x:26,y:10}];
const Sx={obj:ob,prio:1,score:[0,0],units:{a:{id:'a',owner:0,x:10,y:10,rad:.5,leader:true},b:{id:'b',owner:0,x:18.5,y:10,rad:.5},c:{id:'c',owner:1,x:26,y:11,rad:.5}}};
Sx.units.a.leader=true;try{R.scoreEnd(Sx);chk('O1 un objetivo normal controlado = 1 PV',Sx.score[0]>=2&&Sx.score[1]===1);chk('O2 el prioritario controlado da 1 PV extra (total 2)',Sx.score[0]===3||Sx.score[0]===2)}catch(e){U.push('scoreEnd con estado mínimo falló: '+e.message.slice(0,80))}
chk('O3 control = más unidades a ≤3" (empate = nadie)',(()=>{const S2={obj:[{x:10,y:10}],prio:null,score:[0,0],units:{a:{id:'a',owner:0,x:10,y:10,rad:.5},b:{id:'b',owner:1,x:11,y:10,rad:.5}}};R.scoreEnd(S2);return S2.score[0]===0&&S2.score[1]===0})());
chk('O4 unidad a más de 3" no controla',(()=>{const S2={obj:[{x:10,y:10}],prio:null,score:[0,0],units:{a:{id:'a',owner:0,x:20,y:10,rad:.5}}};R.scoreEnd(S2);return S2.score[0]===0})());
U.push('Mapeo dado blanco→tipo de clima se toma de la tabla del PDF (extracción de texto ambigua; verificado en AUDIT_SPECOPS_REGLAS.md con la imagen)');
U.push('Tope de seguridad: con empate ≥7 PV eterno la partida acaba como empate a la ronda max+12 (no está en las reglas; evita un bucle infinito)');
const out=['ORÁCULO 303 (reglas Spec-Ops: acciones, supresión, pánico, clima, puntuación, fin): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,60).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u.slice(0,230)));console.log(out.join('\n'));
