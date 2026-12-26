// ORÁCULO 386: restricción impresa (req) de las cartas de mando que nombra unidades. Reglamento: «The required unit must be in a player's army… if they are referenced with "or" at least 1 of the named units must be included… with "and" all of the characters must be included».
// Parser propio de req (independiente del motor); para cada carta: con la(s) unidad(es) exigida(s) la carta entra en la mano, sin ellas no.
const J='../../js/';global.window=global;const fs=require('fs');
const D=JSON.parse(fs.readFileSync('../../data/data.json','utf8'));const AI=require(J+'ai.js');
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const V=[],UN=[];
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9&,]+/g,' ').replace(/\s+/g,' ').trim();
const units=D.units.map((u,i)=>({i,u,nm:norm(u.name),tt:norm(u.title)})).filter(x=>!x.u.dup_of);
const findAll=t=>{t=norm(t);let r=units.filter(x=>x.nm===t);if(r.length)return r;const m=/^(.+?), (.+)$/.exec(t);if(m)r=units.filter(x=>x.nm===m[1]&&x.tt===m[2]);if(!r.length)r=units.filter(x=>x.tt===t); // subtítulo («Jedi Council»)
 return r};
function chk(msg,ok){n++;if(MUT&&(++k%6===0))ok=!ok;if(!ok){viol++;V.push(msg)}}
const so=D.commands.find(c=>c.name==='Standing Orders').i;
let cards=0;
for(const c of D.commands){if(c.retired||!c.req)continue;const req=String(c.req).trim();
 // alternativas (OR) o conjunto (AND). «HAN & CHEWIE» es el nombre de una unidad.
 let mode='any',parts;const whole=findAll(req);
 if(whole.length){parts=[whole]}else{let p=req.split(/\s+or\s+/i);if(p.length>1){mode='any'}else{p=req.split(/\s*(?:&|\band\b)\s*/i);mode='all'}
  if(p.length<2){UN.push(c.name+' ['+req+']');continue}parts=p.map(findAll);if(parts.some(x=>!x.length)){UN.push(c.name+' ['+req+']');continue}}
 cards++;
 const all=units.map(x=>x.i);
 const rm=(idxs)=>{const s=new Set(idxs);return all.filter(i=>!s.has(i))};
 const fac=c.faction;const inPool=defs=>AI.handPool(D,fac,defs,[],[],null).some(x=>x.i===c.i)||AI.handPool(D,fac,defs,[],[],'mando').some(x=>x.i===c.i)||AI.handPool(D,fac,defs,[],[],'ohnaka').some(x=>x.i===c.i)||AI.handPool(D,fac,defs,[],[],'shadow').some(x=>x.i===c.i);
 const L=parts.map(p=>p.map(x=>x.i));
 // 1) con todas las unidades exigidas presentes: entra (si no lo hace por otro motivo, se detecta en 3)
 chk('R1 '+c.name+' ['+req+'] entra con todas las unidades exigidas',inPool(all));
 // 4) solo con las unidades exigidas (sin las demás unidades que la carta pueda ordenar): el reglamento solo exige la restricción impresa
 if(mode==='all')chk('R4 '+c.name+' ['+req+'] entra con solo las exigidas',inPool([].concat(...L)));else L.forEach((g,gi)=>chk('R4 '+c.name+' ['+req+'] entra con solo '+parts[gi][0].u.name,inPool(g)));
 if(mode==='all'){ // 2a) falta cada una de las unidades exigidas (todas sus copias/títulos): no entra
  L.forEach((g,gi)=>chk('R2 '+c.name+' ['+req+'] NO entra sin '+parts[gi][0].u.name,!inPool(rm(g))));
 }else{ // 2b) falta todo: no entra; basta una sola: entra
  chk('R2 '+c.name+' ['+req+'] NO entra sin ninguna',!inPool(rm([].concat(...L))));
  L.forEach((g,gi)=>{const others=[].concat(...L.filter((_,j)=>j!==gi));chk('R3 '+c.name+' ['+req+'] entra con solo '+parts[gi][0].u.name,inPool(rm(others)))});
 }
}
console.log('ORÁCULO 386 (restricción impresa de cartas de mando que nombra unidades: '+cards+' cartas) : '+n+' comprobaciones');
console.log(viol?'VIOLACIONES '+viol:'SIN VIOLACIONES');V.slice(0,60).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: '+UN.length+' (req que no nombra unidades concretas: '+[...new Set(UN.map(x=>x.replace(/^.*\[|\]$/g,'')))].join(' | ').slice(0,300)+')');
