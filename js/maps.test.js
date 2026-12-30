const PK=new Set(Object.keys(JSON.parse(require('fs').readFileSync(__dirname+'/../pack/idx2.json')))); /* los archivos sueltos duplicados ya solo viven en pack/ */
// Prueba: mapas del mod (maps.js) -> terreno predefinido válido y partida jugable con IA
const Engine=require('./state.js'),fs=require('fs'),AI=require('./ai.js'),M=require('./maps.js');const D=JSON.parse(fs.readFileSync('../data/data.json'));
let fail=0;const ok=(c,m)=>{if(!c){console.log('FALLO',m);fail++}};
const mk=(fac)=>{const us=D.units.filter(u=>(u.faction||'').toUpperCase()===fac&&u.img&&!u.dup_of&&!/Vehicle/.test(u.type||''));const cmd=us.find(u=>u.rank==='Commander'),co=us.filter(u=>u.rank==='Corps');return {faction:fac,units:[cmd,co[0],co[1]].map(x=>({id:x.id,upgrades:[]})),hand:[]}};
for(const id of M.ORDER){
 const m=M.MAPS[id];ok(m.p.length>5&&m.tex.length>0,id+' datos');
 for(const p of m.p){ok(p[7].length>=3&&isFinite(p[4])&&isFinite(p[5]),id+' pieza '+p[0]);}
 const ex=['models3d/t/G_'+m.g+'.jpg'].concat(m.tex.map(t=>'models3d/maps/'+id+'/M_'+t+'.glb'));
 for(const f of ex)ok(fs.existsSync('../'+f)||PK.has(f),id+' falta '+f);
 let S;try{S=Engine.newGame(D,[mk('EMPIRE'),mk('REBEL')],77,{format:'standard',mission:'PAYLOAD',ground:id,terrainPreset:true})}catch(e){ok(0,id+' newGame '+e.message);continue}
 ok(S.terrain&&S.terrain.length===m.p.length,id+' terreno '+(S.terrain&&S.terrain.length));
}
// terreno por clase: los campos extra de las piezas llegan al motor
{const Mp=require('./maps.js'),T=require('./terrain.js');let n=0,bad=0;for(const k of Mp.ORDER){const m=Mp.MAPS[k];for(const p of m.p){if(p[9]){n++;const t=T.makeMap(p,0,'x');if(p[9].g&&(!t.mvc||t.mvc.g!==p[9].g))bad++;if(p[9].cmax&&t.cmax!==p[9].cmax)bad++}}}
 console.log('piezas con reglas por clase/talla:',n);if(bad){console.log('FALLO propagación',bad);process.exit(1)}}
console.log(fail?'FALLOS '+fail:'maps OK ('+M.ORDER.length+' mapas)');process.exit(fail?1:0);
