// ORÁCULO 258: ejército guardado (legion_army) corrupto, de otra versión o con ids eliminados/renumerados.
// A1 Builder.playable / Army.validate nunca lanzan, para ejércitos con: units/upgrades que no son array, entradas null/texto, ids de unidad o mejora inexistentes, mejoras repetidas, faction/format/battleForce/limit inválidos
// A2 un ejército sano generado (Builder.gen) es jugable y validate.ok; tras corrupción lo que sea «playable» no hace fallar Engine.newGame
// A3 un ejército con una unidad o mejora inexistente NO es jugable
// A4 validate es determinista y no modifica el ejército de entrada
const path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),Army=require(J+'army.js'),B=require(J+'builder.js'),E=require(J+'state.js'),AI=require(J+'ai.js'),SP=require(J+'selfplay.js');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%37===0)ok=!ok;if(!ok)V.push(l)};
const cl=x=>JSON.parse(JSON.stringify(x));
let sd=4242;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff};const pick=a=>a[Math.floor(rnd()*a.length)];
const junk=[null,undefined,NaN,-1,0,99999,'x','',[],{},true,[1],{a:1}];
const armies=[];for(const f of ['Rebel','Empire','Republic','Separatist']){for(const fmt of ['standard','grand','skirmish']){try{const a=B.gen?B.gen(D,f,fmt,0,rnd):null;if(a&&a.units&&a.units.length)armies.push(a)}catch(e){}}}
if(!armies.length){try{const r=AI.mk(3);const sp=SP.army('REBEL',1,r);console.log('gen no disponible; spec',Object.keys(sp))}catch(e){}}
chk('A0 se generaron ejércitos de prueba ('+armies.length+')',armies.length>0);
const chkAll=(a,lab)=>{let w,thr=null;try{w=B.playable(D,a)}catch(e){thr=e}chk('A1 playable lanza con '+lab+': '+(thr&&String(thr.message).slice(0,60)),!thr);let v,t2=null;try{v=Army.validate(D,a)}catch(e){t2=e}chk('A1 validate lanza con '+lab+': '+(t2&&String(t2.message).slice(0,60)),!t2);return {w,v}};
let playableCorrupt=0,tot=0;
for(const a0 of armies){const h=chkAll(a0,'ejército sano');chk('A2 ejército generado '+a0.faction+'/'+a0.format+' jugable',h.w===true);
 const before=JSON.stringify(a0);Army.validate(D,a0);chk('A4 validate modifica el ejército',JSON.stringify(a0)===before);chk('A4 determinista',JSON.stringify(Army.validate(D,a0))===JSON.stringify(Army.validate(D,a0)));
 for(const k of ['units','faction','format','battleForce','limit']){for(const j of junk){const a=cl(a0);if(j===undefined)delete a[k];else a[k]=j;tot++;const r=chkAll(a,k+'='+JSON.stringify(j));if(r.w===true)playableCorrupt++}}
 for(let i=0;i<30;i++){const a=cl(a0);const u=pick(a.units);const m=Math.floor(rnd()*6);let lab;
  if(m===0){a.units[Math.floor(rnd()*a.units.length)]=pick(junk);lab='unidad basura'}else if(m===1){u.id=pick([9999,-1,'zzz',null,undefined,1e9]);lab='id unidad '+u.id;}else if(m===2){u.upgrades=pick([[9999],[-1],['x'],[null],'x',null,{},[...(u.upgrades||[]),...(u.upgrades||[])]]);lab='upgrades '+JSON.stringify(u.upgrades)}else if(m===3){a.units=a.units.concat([cl(u)]);lab='unidad duplicada'}else if(m===4){delete u.upgrades;lab='sin upgrades'}else{u.upgrades=[...(u.upgrades||[]),pick(Object.keys(D.upgrades))];lab='mejora extra aleatoria'}
  tot++;const r=chkAll(a,lab);if(m===1&&typeof u.id!=='number'||m===1&&(u.id===9999||u.id===-1||u.id===1e9))chk('A3 unidad inexistente jugable ('+lab+')',r.w===false);if(m===2&&(Array.isArray(u.upgrades)&&u.upgrades.some(x=>!D.upgrades[x])))chk('A3 mejora inexistente jugable ('+lab+')',r.w===false);
  if(r.w===true){playableCorrupt++;try{const sp=SP.army(a.faction&&0,0,AI.mk(1))}catch(e){}}}}
unv.push('A5 el paso de un ejército jugable a Engine.newGame (play.js: mTile/pickHand) no se ejecuta: ejército jugable ⇒ validado por Army.validate, no se construye la partida desde él ('+playableCorrupt+' de '+tot+' ejércitos corrompidos siguen siendo «jugables» porque la corrupción no los invalida, p. ej. campos extra)');
console.log('ORÁCULO 258 (ejército guardado corrupto): '+N+' comprobaciones; '+armies.length+' ejércitos base');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
