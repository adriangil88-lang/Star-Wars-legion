// ORÁCULO 649: Tranquility (108): «tira tantos dados blancos como el Coraje de esta unidad» (rojos si se gasta); cada bloqueo/surge quita 1 Supresión a la unidad y a la aliada. Coraje = Coraje efectivo (base + Tours + cbonus).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const TQ=D.upgrades.findIndex(u=>u.name==='Tranquility');
function run(o){const S=E.newGame(D,[{faction:'Rebel',units:[{id:9,upgrades:[TQ]},{id:47,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:103,upgrades:[]}],hand:[]}],777);
 const ks=Object.keys(S.units);const v=ks[0],r=ks[1];S.round=1;
 if(o.cb)S.units[v].cbonus=o.cb;if(o.tours)S.units[v].tours=o.tours;if(o.dash)S.units[v].courDash=true;
 S.units[v].tokens.suppression=o.sv||6;S.units[r].tokens.suppression=o.sr||6;
 const ev=[];const X={rnd:()=>o.r};CF.effects.tranq(D,S,X,{p:0,data:{uid:v,ally:r,_paid:o.paid!==false}},{choice:o.ch||'exhaust'},ev);
 return{sv:S.units[v].tokens.suppression,sr:S.units[r].tokens.suppression}}
const cases=[
 ['Luke (Coraje 2), dados blancos con bloqueo (rnd 0): 2 éxitos → -2 a ambas',{r:0},{sv:4,sr:4}],
 ['cbonus +1 (Coraje 3): 3 dados → -3',{r:0,cb:1},{sv:3,sr:3}],
 ['Tours Coraje +1 (cbase = 3): 3 dados → -3',{r:0,tours:{cour:1}},{sv:3,sr:3}],
 ['Tours +1 y cbonus +1 (Coraje 4): 4 dados → -4',{r:0,tours:{cour:1},cb:1},{sv:2,sr:2}],
 ['Surge (rnd 0.2) cuenta como éxito: -2',{r:0.2},{sv:4,sr:4}],
 ['Dado blanco blank (rnd 0.5): 0 éxitos',{r:0.5},{sv:6,sr:6}],
 ['Dados rojos (gastar), rnd 0.45 = bloqueo rojo: -2',{r:0.45,ch:'expend'},{sv:4,sr:4}],
 ['Dados blancos (agotar), rnd 0.45 = blank blanco: 0',{r:0.45,ch:'exhaust'},{sv:6,sr:6}],
 ['Rojos: rnd 0.6 = surge rojo: éxito -2',{r:0.6,ch:'expend'},{sv:4,sr:4}],
 ['Rojos: rnd 0.9 = blank rojo: 0',{r:0.9,ch:'expend'},{sv:6,sr:6}],
 ['Supresión de la unidad 1 (< éxitos 2): se queda en 0; la aliada -2',{r:0,sv:1},{sv:0,sr:4}],
 ['Respuesta «skip»: no hace nada',{r:0,ch:'skip'},{sv:6,sr:6}]];
for(const[nm,o,ex] of cases){tick('Q');const x=run(o);let ok=true;for(const k in ex)if(x[k]!==ex[k])ok=false;chk(nm+': esperado '+JSON.stringify(ex)+' motor '+JSON.stringify(x),ok)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===12);
console.log('ORÁCULO 649 (Tranquility: dados = Coraje efectivo): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: oferta de Tranquility tras Rally (aliada a ≤Range 2, Supresión >0 en alguna), Coraje «-» (courDash), Annul sobre Tranquility, que el Coraje de Commander no cuente (es «Coraje de esta unidad»), gasto/agotado de la carta.');
