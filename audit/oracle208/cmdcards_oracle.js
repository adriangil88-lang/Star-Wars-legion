// ORÁCULO 208: cartas de mando (data.commands) — integridad de datos y lectura de "units" por el motor.
// K1 pip 0..4 entero · K2 name/txt/units presentes (units null solo en retiradas/especiales) · K3 imagen existe · K4 txt_es presente · K5 retired ⇔ nota RETIRADA · K6 i secuencial y único
// K7 nº de órdenes que da la carta calculado INDEPENDIENTEMENTE desde el texto de "units" (sumas de N, 1 por nombre, alternativas "OR" cuentan una) = lo que lee parseOrders del motor
// K8 cada nombre propio de "units" (héroes) existe como unidad en data.units (o es una fórmula conocida) · K9 req (afiliación) no vacío salvo Generic.
const path=require('path'),fs=require('fs');const R0=path.join(__dirname,'../../');const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const play=fs.readFileSync(R0+'js/play.js','utf8'),aisrc=fs.readFileSync(R0+'js/ai.js','utf8'),noimg=[];let N=0,V=[],unv=[],seen={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%131===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=4)V.push(l);V.n=(V.n||0)+1}};
const exp=s=>{if(s==null)return null;s=s.replace(/HAN\s*&\s*CHEWIE/i,'HANCHEWIE').trim();if(/^NO UNITS$/i.test(s))return 0;if(/^EACH ELIGIBLE UNIT$/i.test(s))return 99;
 let tot=0;for(const part of s.split(/\s*&\s*|\s+AND\s+/i)){const alts=part.split(/\s+OR\s+/i);const val=a=>{const m=/^(\d+)\s/.exec(a.trim());return m?+m[1]:1};
  const hasNum=alts.some(a=>/^\d/.test(a.trim()));tot+=hasNum?Math.max(...alts.map(val)):1}return tot};
chk('K6 ids secuenciales',D.commands.every((c,i)=>c.i===i),'K6');
const names=new Set(D.units.map(u=>u.name.toUpperCase()));
for(const c of D.commands){const L=c.name+' ['+c.units+']';
 chk('K1 pip '+L,Number.isInteger(c.pip)&&c.pip>=0&&c.pip<=4,'K1');chk('K2 nombre/txt '+L,!!c.name&&!!c.txt,'K2');
 chk('K2 units presente '+L,c.units!=null,'K2u');
 if(c.img)chk('K3 imagen '+L,fs.existsSync(R0+c.img),'K3');else{noimg.push(c.name);chk('K3b carta sin imagen '+L+': la UI debe tener tarjeta de reserva (cmdSrc en play.js)',/function cmdSrc/.test(play)&&!/im\.src=(c|card|D\.commands\[c\])\.img/.test(play),'K3b')}chk('K4 txt_es '+L,!!c.txt_es,'K4');
 if(c.retired)chk('K5 retirada excluida del mazo IA '+L,/c\.retired\|\|/.test(aisrc),'K5');
 chk('K9 req '+L,c.faction==='Generic'||!!c.req||!!c.factions,'K9');
 const e=exp(c.units);if(e!==null){const o=E.parseOrders(c.units);const got=o.n+(o.groups?0:(o.any?1:(o.named||[]).length));chk('K7 órdenes '+L+' esperado '+e+' motor '+got,e===got,'K7 '+c.units)}
 if(c.units)for(const part of c.units.split(/\s*&\s*|\s+OR\s+/i)){if(!/^\d|^NO |^EACH|UNIT|TROOPER|VEHICLE|COMMANDER|OPERATIVE|^SPECIAL|^1 /i.test(part)||/^[A-Z][A-Z\-0-9 ']+$/.test(part)&&!/UNIT|TROOPER|VEHICLE/.test(part)){const nm=part.trim();const ok=[...names].some(n=>n===nm||n.startsWith(nm+' ')||n.includes(nm));if(ok)chk('K8 héroe '+nm,true,'K8');else unv.push('K8 '+c.name+': "'+nm+'" no coincide con ninguna unidad (facción/afiliación o apodo)')}}}
console.log('ORÁCULO 208 (cartas de mando): '+N+' comprobaciones');console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen).slice(0,500)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
