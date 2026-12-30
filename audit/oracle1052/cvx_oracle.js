// ORÁCULO 1052: Command Vehicle X (rulebook p.«Command Vehicle X»): una unidad aliada a Range 3 de una unidad con Command Vehicle X, de la misma Afiliación o Facción, la trata como un Commander con Coraje X al comprobar Pánico (también cuando el vehículo tiene Coraje nulo). Distinta facción, fuera de Range 3, derrotado o sin desplegar: no ayuda.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js')),Mi=require(J+'/mission.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const veh=D.units.map((u,i)=>[u,i]).filter(([u,i])=>!u.dup_of&&u.rank==='Commander'&&(u.kw||[]).some(k=>/^Command Vehicle \d+/.test(k)));
const fac={REPUBLIC:'Phase I Clone Troopers',SEPARATIST:'B1 Battle Droids',REBEL:'Rebel Troopers',EMPIRE:'Stormtroopers'};
const facName={REPUBLIC:'Republic',SEPARATIST:'Separatist',REBEL:'Rebel',EMPIRE:'Empire'};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.2;m.y=y;m.ang=0;m.dead=false})};
for(const [vu,vi] of veh){const X=+/^Command Vehicle (\d+)/.exec(vu.kw.find(k=>/^Command Vehicle \d+/.test(k)))[1];
 const same=ui(fac[vu.faction]),other=ui(vu.faction==='REPUBLIC'?fac.SEPARATIST:fac.REPUBLIC);const oc=D.units[other].courage;
 for(const [lab,tgt,dist,mod] of [['misma facción a 5',same,5,null],['misma facción a 40',same,40,null],['otra facción a 5',other,5,null],['derrotado',same,5,'def'],['sin desplegar',same,5,'und']]){
  const own=D.units[tgt].courage;const S=E.newGame(D,[{faction:facName[D.units[tgt].faction],units:[{id:tgt}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});
  // el vehículo se añade al jugador 0 solo si es de la misma facción; si no, a un aliado (mismo propietario) igualmente: construimos el ejército mixto con el validador desactivado
  const S2=E.newGame(D,[{faction:facName[vu.faction],units:[{id:vi}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});
  const v=S2.players[0].units[0];
  const t=Object.keys(S2.units).length+'';const tid='ox'+t;
  /* unidad objetivo: copiamos una unidad real de la facción deseada al ejército del jugador 0 */
  const S3=E.newGame(D,[{faction:facName[D.units[tgt].faction],units:[{id:tgt},{id:vi}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});
  const [a,b]=S3.players[0].units;place(S3,a,0,0);place(S3,b,dist,0);if(mod==='def')S3.units[b].defeated=true;if(mod==='und')S3.units[b].deployed=false;
  const helps=!mod&&dist<=18&&D.units[tgt].faction===vu.faction;
  for(const s of [1,2,3,4,5,6,8]){S3.units[a].tokens.suppression=s;
   const near=!mod&&dist<=18;const exp=helps?s>=2*Math.max(own,X):(near&&typeof vu.courage!=='number')?false:s>=2*own; /* otra facción: no aplica «Command Vehicle X», pero sigue siendo un p con Coraje nulo ⇒ aliados a Range 3 nunca entran en Pánico (regla de Coraje nulo) */
   chk(vu.name+' CV'+X+' / '+D.units[tgt].name+' ('+lab+') sup '+s+': Pánico '+exp,Mi.panicked(D,S3.units[a],S3)===exp)}}}
console.log('ORÁCULO 1052 (Command Vehicle X): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
