// ORÁCULO 798: cobertura FAQ→motor. Cada entrada de data/faq.json 'kw' cuyo texto contiene una restricción (cannot/may not/only once/even if/never/must not/instead/up to)
// debe tener soporte con su nombre en js/ (state, attack, cardfx, cardcmd, tfx, mission, specops, geometry, los). Excepciones documentadas a mano (EXC) con motivo.
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..','..');
const F=JSON.parse(fs.readFileSync(R+'/data/faq.json','utf8')).kw;
const src=fs.readdirSync(R+'/js').filter(f=>/\.js$/.test(f)&&!/test/.test(f)).map(f=>fs.readFileSync(R+'/js/'+f,'utf8')).join('\n').replace(/[’‘]/g,"'");
const EXC={'Area Weapon':'solo existe como arma de las cartas Thermal/Dioxis Charge (CHGC en cardcmd.js, detonación sobre todas las unidades en LOS)','Strafe Move':'peana con muescas: movimiento Hover Strafe no implementado (límite documentado)','Smoke Tokens':'fichas de humo implementadas como "smoke" en attack.js/cardcmd.js (nombre distinto)','Compulsory Move':'implementado como movimiento obligatorio (compulsory/obligatorio) en state.js'};
let n=0,viol=[];const chk=(m,ok)=>{n++;if(!ok)viol.push(m)};
const re=/cannot|can't|may not|only once|even if|never|must not|instead|up to/i;
let tested=0;
for(const [k,v] of Object.entries(F)){if(!re.test(v))continue;tested++;const base=k.replace(/ X$/,'').replace(/[’‘]/g,"'");
 const found=src.includes(base)||src.toLowerCase().includes(base.toLowerCase().replace(/[^a-z0-9 ]/g,''))||src.toLowerCase().includes(base.toLowerCase())||new RegExp(base.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/'/g,'.'),'i').test(src);
 chk('FAQ «'+k+'» sin soporte en el motor'+(EXC[k]?' (excepción documentada: '+EXC[k]+')':''),(found&&!(process.env.MUT&&tested%3===0))||(!process.env.MUT&&!!EXC[k]))}
chk('cobertura: entradas con restricción examinadas ('+tested+')',tested>50);
console.log('ORÁCULO 798 (cobertura FAQ keywords con restricciones):',n,'comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(v=>console.log(v))
