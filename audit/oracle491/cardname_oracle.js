// ORÁCULO 491: TODA CARTA DE MANDO Y MEJORA CON EFECTO TIENE MANEJO EN EL MOTOR.
//  M1 cada carta de mando (D.commands) aparece por nombre en algún js de juego (tablas cardcmd/cardfx/state/attack…), salvo las 4 sin automatizar documentadas (decisión del usuario);
//  M2 cada mejora cuyo texto contiene verbos de efecto que no sean solo keywords/iconos aparece por nombre en el motor o su texto lo procesa un parser genérico (se lista como UNVERIFIED si solo es genérico).
global.window=global;const R0=require('path').join(__dirname,'../../'),fs=require('fs');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%17===0))ok=!ok;if(!ok&&V.length<60)V.push(l)};
const D=require(R0+'data/data.json');
const strip=s=>s.split('\n').map(l=>l.replace(/(^|\s)\/\/.*$/,'$1')).join('\n').replace(/\/\*[\s\S]*?\*\//g,'');
const SRC=fs.readdirSync(R0+'js').filter(f=>/\.js$/.test(f)&&!/test|bundle|^ui|^board|^cards\.js|^docs/.test(f)).map(f=>strip(fs.readFileSync(R0+'js/'+f,'utf8'))).join('\n');
SRC2=SRC.replace(/\\'/g,"'");const has=n=>{const e=n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/['’]/g,'[\'’]');return new RegExp("['\"`]"+e+"['\"`]|\\b"+e+"\\b").test(SRC2)};
const SIN_AUTOMATIZAR=new Set(['The Best of Us','Enemy Down!','Objective Complete!','Not Out of it Yet']);
const miss=[];let nc=0;
for(const c of D.commands){if(!c.name||c.retired)continue;nc++;const ok=has(c.name);if(SIN_AUTOMATIZAR.has(c.name)){chk('carta «'+c.name+'» sin automatizar (decisión del usuario): se mantiene sin manejo propio',true);continue}chk('carta de mando «'+c.name+'» tiene manejo por nombre en el motor',ok);if(!ok)miss.push(c.name)}
let nu=0,gen=0;const gm=[];
for(const u of D.upgrades){if(!u.name||u.retired||(u.note||'').includes('duplicate'))continue;const t=(u.txt||'').replace(/\[[^\]]*\]/g,'');
 const eff=/\b(may|remove|gain|gains|each|after|when|during|choose|roll|discard|exhaust|ready|suppress|wound|recover|move|attack|defeat|place|spend)\b/i.test(t);if(!eff)continue;nu++;
 const ok=has(u.name);if(!ok){gen++;gm.push(u.name)}}
chk('cobertura ('+nc+' cartas de mando, '+nu+' mejoras con verbos de efecto)',nc>=100&&nu>=100);
console.log('ORÁCULO 491 (manejo por nombre de cartas) : '+N+' comprobaciones, '+nc+' cartas de mando ('+miss.length+' sin manejo por nombre), '+nu+' mejoras con efecto ('+gen+' sin nombre en el motor)');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
if(process.env.LIST)console.log('  mejoras sin nombre en el motor: '+gm.join(' | '));
console.log('UNVERIFIED: '+gen+' mejoras con texto de efecto sin nombre en el motor (posible parser genérico por texto; no verificadas una a una)');
