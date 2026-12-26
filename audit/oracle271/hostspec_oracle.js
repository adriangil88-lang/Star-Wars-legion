// ORÁCULO 271: hostGotSpec de play.js (el anfitrión recibe el ejército y la mano del invitado por la red) extraído del código real y ejecutado con ejércitos válidos y malformados
// H1 ejército válido de la facción del invitado → aceptado (o._guest con unidades, mano y assets) · H2 ningún mensaje malformado lanza ni deja o._guest (spec/army nulos, units no array, hand no array, ids no enteros/strings/NaN/negativos/fuera de rango/prototype, entradas null, tipos cruzados)
// H3 ejército de otra facción o de otro formato → rechazado con t:'err' · H4 ejército ilegal (puntos de más, mejora inexistente, unidad duplicada única) → rechazado · H5 mano inválida (cartas repetidas/inexistentes/de otra facción/n.º erróneo) → rechazada
// H6 mensajes enormes (units con 20 000 entradas, hand con 20 000) se rechazan sin colgarse (< 2 s) · H7 en formato demo (sin fmt) las unidades deben ser enteros de la facción del invitado
// H8 el campo `tours` de cada unidad llega sin validar (se anota como UNVERIFIED con un ejemplo comprobado: una unidad con tours.wt grande se acepta)
const fs=require('fs'),vm=require('vm'),path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json');const B=require(J+'builder.js'),AI=require(J+'ai.js');
const play=fs.readFileSync(J+'play.js','utf8');const i0=play.indexOf(' function hostGotSpec(m){');let d=0,j=i0,st=false;for(;j<play.length;j++){const c=play[j];if(c==='{'){d++;st=true}else if(c==='}'){d--;if(st&&d===0){j++;break}}}
const FN=play.slice(i0,j);
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%6===0)ok=!ok;if(!ok)V.push(l)};
function run(o,m){const sent=[];const ctx={root:{Builder:B,AI},D,NET:{send:x=>sent.push(x)},netO:o,netTry:()=>{ctx.tried=true},String,Array,Number,Object,Math};vm.createContext(ctx);vm.runInContext(FN+';this.f=hostGotSpec;',ctx);let thr=null;const t0=Date.now();try{ctx.f(m)}catch(e){thr=e}return {thr,sent,o,ms:Date.now()-t0,tried:!!ctx.tried}}
const fmtName=Object.keys(B.FORMATS||{})[0]||'standard';
// intenta obtener un ejército válido de la facción del invitado (índice 1 de factions = 'Rebel')
const fmts=['standard','grand','skirmish','Standard'].filter(x=>true);let army=null,FMT=null;for(const f of ['standard','grand','skirmish']){try{const a=B.gen(D,'Rebel',f,0,AI.mk(5));if(a&&B.playable(D,a)){army=a;FMT=f;break}}catch(e){}}
chk('H0 se obtuvo un ejército válido para probar',!!army);
if(army){
 const fresh=()=>({factions:['Empire','Rebel'],format:FMT});
 const mkSpec=a=>({units:a.units.map(e=>({id:e.id,upgrades:e.upgrades||[]})),hand:null});
 // mano válida
 let valid=null;try{const h=AI.buildHand(D,'Rebel',AI.mk(3),army.units.map(e=>e.id));if(AI.validateHand(D,h,'Rebel',army.units.map(e=>e.id),army.pcards||[]).ok)valid=h}catch(e){unv.push('buildHand: '+e.message)}
 if(valid){let r=run(fresh(),{spec:{units:army.units.map(e=>({id:e.id})),hand:valid},army});chk('H1 ejército y mano válidos no aceptados: '+JSON.stringify(r.sent).slice(0,200),!!r.o._guest&&!r.thr);chk('H1b o._guest.units',!r.o._guest||r.o._guest.units.length===army.units.length)}
 else unv.push('H1 no verificado: sin mano válida de ejemplo');
 // H2 malformados
 const M=[null,undefined,{},{spec:null},{spec:5},{spec:'x'},{spec:{}},{spec:{units:null,hand:[]}},{spec:{units:[],hand:[]}},{spec:{units:[null],hand:[]}},{spec:{units:[{id:'a'}],hand:[1]}},{spec:{units:[{id:-1}],hand:[]}},{spec:{units:[{id:1e9}],hand:{}}},{spec:{units:[{id:NaN}],hand:[NaN]}},{spec:{units:[{id:'__proto__'}],hand:['constructor']}},{spec:{units:[1,2,3],hand:'abc'}},{spec:{units:[{}],hand:[null]}},{spec:{units:[[]],hand:[[]]}},{spec:{units:[{id:0,upgrades:null}],hand:[]},army:null},{spec:{units:[{id:0}],hand:[]},army:{}},{spec:{units:[{id:0}],hand:[]},army:{faction:{},units:5,format:FMT}},{spec:{units:[{id:0}],hand:[]},army:{faction:'Rebel',format:FMT,units:null}},{spec:{units:[{id:0}],hand:[]},army:{faction:'Rebel',format:FMT,units:[null]}},{spec:{units:[{id:0}],hand:[]},army:{faction:'Rebel',format:FMT,units:[{id:0,upgrades:5}]}},{spec:{units:[{id:0}],hand:[]},army:{faction:'Rebel',format:FMT,units:[{id:0,upgrades:[null,{},'x',-1]}],pcards:5,assets:7}}];
 let k=0;for(const m of M){for(const fmtv of [FMT,'demo']){const o=fresh();o.format=fmtv;const r=run(o,m);chk('H2 caso '+k+' ('+fmtv+') lanzó: '+(r.thr&&r.thr.message),!r.thr);chk('H2b caso '+k+' ('+fmtv+') dejó o._guest',!r.o._guest)}k++}
 // H3
 let o=fresh();let r=run(o,{spec:{units:army.units.map(e=>({id:e.id})),hand:[]},army:Object.assign({},army,{faction:'EMPIRE'})});chk('H3 aceptó ejército de otra facción',!r.o._guest&&r.sent.some(x=>x.t==='err'));
 o=fresh();r=run(o,{spec:{units:army.units.map(e=>({id:e.id})),hand:[]},army:Object.assign({},army,{format:'otro'})});chk('H3b aceptó otro formato',!r.o._guest&&r.sent.some(x=>x.t==='err'));
 // H4: ejército con una mejora inexistente / con muchas copias
 const big=JSON.parse(JSON.stringify(army));big.units=big.units.concat(big.units,big.units,big.units);o=fresh();r=run(o,{spec:{units:big.units.map(e=>({id:e.id})),hand:[]},army:big});chk('H4 aceptó ejército 4× de puntos',!r.o._guest);
 const bad=JSON.parse(JSON.stringify(army));bad.units[0].upgrades=[999999,-5,'x'];o=fresh();r=run(o,{spec:{units:bad.units.map(e=>({id:e.id})),hand:[]},army:bad});chk('H4b aceptó mejoras inexistentes',!r.o._guest);
 // H5 mano
 for(const h of [[],[1,1,1,1,1,1,1],[999999],['a','b'],new Array(7).fill(null)]){o=fresh();r=run(o,{spec:{units:army.units.map(e=>({id:e.id})),hand:h},army});chk('H5 aceptó mano inválida '+JSON.stringify(h).slice(0,30),!r.o._guest)}
 // H6
 const huge={spec:{units:new Array(20000).fill({id:army.units[0].id}),hand:new Array(20000).fill(1)},army:Object.assign({},army,{units:new Array(20000).fill(army.units[0])})};o=fresh();r=run(o,huge);chk('H6 mensaje enorme tardó '+r.ms+' ms o lanzó '+(r.thr&&r.thr.message),!r.thr&&r.ms<2000&&!r.o._guest);
 // H7 demo
 o=fresh();o.format='demo';const reb=D.units.findIndex(u=>u&&String(u.faction).toUpperCase()==='REBEL'),emp=D.units.findIndex(u=>u&&String(u.faction).toUpperCase()==='EMPIRE');r=run(o,{spec:{units:[{id:emp}],hand:[]}});chk('H7 demo aceptó unidad imperial para el invitado rebelde',!r.o._guest);
 // H8 tours
 if(valid){const a2=JSON.parse(JSON.stringify(army));a2.units[0].tours={wt:99,kw:['Immune: Blast']};o=fresh();r=run(o,{spec:{units:a2.units.map(e=>({id:e.id})),hand:valid},army:a2});unv.push('H8 `tours` del ejército del invitado pasa a la partida sin validar (comprobado: '+(r.o._guest&&r.o._guest.units[0]&&r.o._guest.units[0].tours?'tours.wt='+r.o._guest.units[0].tours.wt+' aceptado':'rechazado')+'); la validación real exigiría el Register de Tours del invitado, que no viaja por la red')}
}
unv.push('solo se prueba hostGotSpec (extraído del texto de play.js); el resto de manejadores (init/st/cfg/err del invitado) confía en el anfitrión y no se ejecuta aquí: requieren el DOM completo de play.js');
console.log('ORÁCULO 271 (hostGotSpec): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
