// Oráculo 304: partidas completas IA vs IA de Spec-Ops (4 misiones) con el árbitro audit/specops_selfplay.js; falla si el árbitro reporta violaciones.
const cp=require('child_process'),path=require('path'),fs=require('fs');
const A=path.resolve(__dirname,'..')+'/';const MUT=process.env.MUT==='a';
const GAMES=+process.env.GAMES||120,SEEDS=(process.env.SEEDS||'12345,777').split(',');
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%3===0)ok=!ok;if(!ok)V.push(m)}
const rep=A+'specops_audit_report.json';const had=fs.existsSync(rep)?fs.readFileSync(rep):null;
let total=0;
for(const mis of ['priority','shields','codes','vehicle'])for(const sd of SEEDS){
 const args=['specops_selfplay.js',String(GAMES),'0'].concat(mis==='priority'?[]:[mis]);
 let out='';try{out=cp.execFileSync('node',args,{cwd:A,env:Object.assign({},process.env,{SEED:sd}),timeout:200000,maxBuffer:1<<24}).toString()}catch(e){out=String(e.stdout||'')+String(e.stderr||'')}
 const tag=mis+' semilla '+sd;
 chk('G0 '+tag+': el árbitro termina y escribe su informe',/VIOLACIONES por regla:/.test(out));
 const i=out.indexOf('VIOLACIONES por regla:');const tail=i>=0?out.slice(i).split('\n').slice(1).filter(l=>l.trim()):[];
 chk('G1 '+tag+': ninguna violación de reglas',tail.length===1&&/ninguna/.test(tail[0]));
 if(!(tail.length===1&&/ninguna/.test(tail[0])))V.push('   '+tail.slice(0,6).join(' | ').slice(0,300));
 if(mis==='priority'){const m=out.match(/partidas (\d+) victorias IA aprendida\/base[^\[]*\[ (\d+), (\d+) \] tablas (\d+) rondas medias ([\d.]+)/);
  chk('G2 '+tag+': todas las partidas terminaron (victorias+tablas = partidas)',!!m&&(+m[2]+ +m[3]+ +m[4])===+m[1]);
  if(m){total+=+m[1];chk('G3 '+tag+': rondas medias entre 3 y 5',+m[5]>=3&&+m[5]<=5);chk('G4 '+tag+': tablas < 20%',+m[4]<0.2*+m[1])}}
 else{const m=out.match(/aprendido vs aprendido ([\d.]+) \| base vs base ([\d.]+)/);chk('G5 '+tag+': tasa de victoria del asiento 0 en (0,1)',!!m&&+m[1]>0&&+m[1]<1);}
}
if(had)fs.writeFileSync(rep,had);else try{fs.unlinkSync(rep)}catch(e){}
U.push('Partidas por misión/semilla: '+GAMES+' ('+SEEDS.length+' semillas); la cobertura de combinaciones escuadra×carga×mapa es aleatoria, no exhaustiva');
U.push('El árbitro es audit/specops_selfplay.js (30+ reglas con frase del PDF); las reglas puras de oráculo 303 son independientes de él');
const out=['ORÁCULO 304 (partidas completas Spec-Ops IA vs IA, 4 misiones, '+SEEDS.length+' semillas): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'));
