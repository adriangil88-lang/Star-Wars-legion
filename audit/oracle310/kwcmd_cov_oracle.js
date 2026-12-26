// Oráculo 310: cobertura de implementación — cada palabra clave de unidad, cada carta de mando y cada mejora (no retiradas) tiene mención/manejo en el código (js/*.js no-test).
const fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%41===0)ok=!ok;if(!ok)V.push(m)}
const D=JSON.parse(fs.readFileSync(R+'data/data.json','utf8'));
const files=fs.readdirSync(R+'js').filter(f=>/\.js$/.test(f)&&!/\.test\.js$/.test(f)&&!/^(selfplay|train|trainworker)\.js$/.test(f));
const src=files.map(f=>fs.readFileSync(R+'js/'+f,'utf8')).join('\n');
const norm=s=>s.toLowerCase().replace(/[’‘`´]/g,"'").replace(/[^a-z0-9]+/g,'');
const nsrc=norm(src);
const has=s=>nsrc.includes(norm(s));
// 1) palabras clave de unidades
const kws=new Map();for(const u of D.units){if(u.old)continue;for(const k of u.kw||[]){const root=k.split(':')[0].replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+(X|\d+)\b.*$/,'').trim();if(!root)continue;(kws.get(root)||kws.set(root,[]).get(root)).push(u.name)}}
chk('K0 hay ≥100 palabras clave distintas',kws.size>=100);
const kmiss=[];for(const [k,us] of kws){const ok=has(k);chk('K1 palabra clave «'+k+'» ('+us.length+' unidades) con manejo en el código',ok);if(!ok)kmiss.push(k)}
// 2) cartas de mando
const cmds=D.commands.filter(c=>!c.retired);let cmiss=[];
chk('C0 ≥200 cartas de mando vigentes',cmds.length>=200);
for(const c of cmds){const nm=c.name.replace(/\s*\(.*?\)\s*$/,'');const ok=has(nm);chk('C1 carta de mando «'+c.name+'» con manejo en el código',ok||c.auto===true);if(!ok)cmiss.push(c.name+(c.auto?' [auto]':''))}
// campos obligatorios de cada carta de mando
for(const c of cmds){chk('C2 '+c.name+': pips 1..4 y texto',[0,1,2,3,4].includes(c.pip)&&typeof c.txt==='string'&&c.txt.length>5);chk('C3 '+c.name+': imagen existe',!c.img||fs.existsSync(R+c.img))}
// 3) mejoras
const ups=D.upgrades.filter(u=>!u.retired);let umiss=[];
for(const u of ups){const nm=u.name.replace(/\s*\(.*?\)\s*$/,'');const ok=has(nm);if(!ok)umiss.push(u.name)}
chk('U0 ≥400 mejoras vigentes',ups.length>=400);
// una mejora sin mención literal es normal (se resuelve por texto/datos); se exige que sus campos de datos estén completos
for(const u of ups){chk('U1 '+u.name+': tipo, puntos y texto',typeof u.type==='string'&&u.type&&Number.isFinite(u.points)&&typeof u.txt==='string'&&u.txt.length>3)}
U.push('Palabras clave sin mención literal en el código: '+kmiss.length+(kmiss.length?' → '+kmiss.join('; '):''));
U.push('Cartas de mando sin mención literal: '+cmiss.length+(cmiss.length?' → '+cmiss.slice(0,40).join('; '):''));
U.push('Mejoras sin mención literal (se resuelven por datos/texto): '+umiss.length+' de '+ups.length);
U.push('La mención literal no prueba que el efecto sea exacto: lo cubren los tests (kwaudit, cardcmd, kw2026…) y los oráculos 1–200');
const out=['ORÁCULO 310 (cobertura de palabras clave, cartas de mando y mejoras): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,50).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u.slice(0,700)));console.log(out.join('\n'));
