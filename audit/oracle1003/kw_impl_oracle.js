// ORÁCULO 1003: cobertura de implementación de palabras clave. Cada palabra clave que aparece en los datos de unidades debe tener al menos una línea de código del motor que la trate
// (excluida la lista de keywords válidas KWOK, que fue lo que ocultó que «Ruthless» no estaba implementada hasta el ciclo 1002).
const fs=require('fs'),path=require('path');const J=path.resolve(__dirname,'../../js');const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const lines=[];for(const f of fs.readdirSync(J))if(/\.js$/.test(f)&&!/test\.js$/.test(f)&&f!=='play.js')for(const l of fs.readFileSync(J+'/'+f,'utf8').split('\n'))if(!/KWOK\s*=/.test(l))lines.push(l);
const kws=new Map();const add=k=>{k=String(k).replace(/\s*\((?:free )?(?:card )?action\)/,'');const b=k.split(/:| \d| X/)[0].trim();if(b.length>=4)kws.set(b,(kws.get(b)||0)+1)};
for(const u of D.units)for(const k of (u.kw||[]))add(k);
let falta=[];for(const [k,n] of kws){const re=new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/['’]/g,'.')+'(?![A-Za-z]| [A-Z][a-z])','i');const imp=lines.filter(l=>re.test(l)&&/hasK\(|kwVal\(|\.test\(|\.exec\(|\.match\(|includes\(|=== ?'|== ?'|ukw\(|kwOf|case '|=== ?"/.test(l)&&!/kwAdd=\[|kw:\[|COMM_KW\s*=|\{who:/.test(l)).length;chk('keyword «'+k+'» ('+n+' unidades) sin ninguna línea de implementación en el motor',imp>0);if(!imp)falta.push(k)}
console.log('ORÁCULO 1003 (cobertura de implementación de keywords): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
