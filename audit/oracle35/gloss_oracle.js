// ORÁCULO 35 — Glosario de palabras clave (ayuda dentro de la app): data/faq.json (kw, inglés) y data/kw_es.json (español) frente al Glosario del reglamento.
// Expectativas desde el TEXTO del reglamento (/tmp/or/DOC61_SWQ_Rulebook.txt): vocabulario, símbolos de dados (a=Impacto b=Crítico c=Surge ataque d=Bloqueo e=Surge defensa) y definiciones.
// Uso: node gloss_oracle.js  (FAQ=ruta y KWES=ruta alternativas para pruebas de mutación; LIST=1 imprime UNVERIFIED)
const fs=require('fs'),path=require('path');const ROOT=path.resolve(__dirname,'../..');
const F=JSON.parse(fs.readFileSync(process.env.FAQ||ROOT+'/data/faq.json','utf8')),ES=JSON.parse(fs.readFileSync(process.env.KWES||ROOT+'/data/kw_es.json','utf8')),D=JSON.parse(fs.readFileSync(ROOT+'/data/data.json','utf8'));
const lig=s=>s.replace(/ﬁ/g,'fi').replace(/ﬂ/g,'fl').replace(/ﬀ/g,'ff').replace(/ﬃ/g,'ffi').replace(/ﬄ/g,'ffl');
const RB=lig(fs.readFileSync('/tmp/or/DOC61_SWQ_Rulebook.txt','utf8'));
const viol=[];let cs=0;const V=(c,m)=>viol.push('«'+c+'»: '+m);const ck=(c,ok,m)=>{cs++;if(!ok)V(c,m)};
const UNVERIFIED=[
 'Redacción exacta de cada definición frente a la imagen del reglamento: solo se verifica el vocabulario (ninguna palabra truncada o inexistente en el reglamento), los símbolos y la cobertura; el sentido completo lo verifican los oráculos 9-14.',
 'Glifos de dados: el reglamento extraído pierde los iconos y los sustituye por letras a-e; se aceptan esas letras como símbolos de dado, no se comprueba que sean el símbolo correcto en cada frase.',
 'Traducciones al español: se comprueba cobertura, números y ausencia de fragmentos corruptos, no la calidad lingüística.'];
const tk=s=>lig(s).replace(/[’]/g,"'").toLowerCase().replace(/[^a-z' ]/g,' ').split(/\s+/).filter(Boolean);
const vocab=new Set(tk(RB));for(const c of D.commands)tk(c.txt||'').forEach(w=>vocab.add(w));for(const u of D.upgrades)tk(u.txt||'').forEach(w=>vocab.add(w));
const known=w=>EXTRA_WORDS.has(w)||vocab.has(w)||vocab.has(w.replace(/s$/,''))||vocab.has(w+'s')||vocab.has(w.replace(/'s$/,''))||vocab.has(w.replace(/ed$/,''))||vocab.has(w.replace(/ing$/,''));
const ALLOWED_SINGLE=new Set(['a','b','c','d','e','x','y','i','s','t']);
const EXTRA_WORDS=new Set(['left','right','mov','noncompulsory']);
const keys=Object.keys(F.kw);
for(const k of keys){const t=F.kw[k];ck('G0',typeof t==='string'&&t.trim().length>20,k+': definición vacía o demasiado corta');
 const toks=tk(String(t));
 const oov=[...new Set(toks.filter(w=>w.length>1&&!known(w)))];ck('G1',oov.length===0,k+': palabras que no existen en el reglamento (truncadas/corruptas): '+oov.join(', '));
 const sg=toks.filter(w=>w.length===1&&!ALLOWED_SINGLE.has(w));ck('G2',sg.length===0,k+': letras sueltas que no son símbolos de dado: '+sg.join(' '));
 ck('G3',!/\s{3,}/.test(t)&&!/undefined|null|NaN/.test(t),k+': basura en el texto');
 // cola corrupta: varios fragmentos de 1-2 letras seguidos
 ck('G4',!/(^|\s)[a-z]{1,2}(\s[a-z]{1,2}){3,}(\s|$)/i.test(String(t).replace(/\b[abcdeAIxXyY]\b/g,'')),k+': cola con fragmentos sueltos')}
// G6/G7: contra el glosario extraído del PDF del reglamento 2026 (glossary_rulebook.json, por extract_glossary.py): cobertura y texto vigente
const GR=JSON.parse(fs.readFileSync(__dirname+'/glossary_rulebook.json','utf8'));
const nb=h=>h.toUpperCase().replace(/[’]/g,"'").replace(/:.*$/,'').replace(/\s+X$/,'').replace(/[^A-Z0-9' \-]/g,' ').replace(/\s+/g,' ').trim();
const ALIAS={'MY MOOD IS BASED ON MY PROFIT':'MY MOOD IS BASED ON PROFIT'};
const appBy={};for(const k of keys){appBy[nb(k)]=(appBy[nb(k)]||[]).concat(k)}
const rbBy={};for(const h in GR){if(/UPDATE$/.test(h))continue;let b=nb(h);b=ALIAS[b]||b;(rbBy[b]=rbBy[b]||[]).push(h)}
const GLY=new Set(['commander','operative','corp','support','heavy','weapon','force','programming','ewok','courage','special','forces','forc']);const stem=w=>w.replace(/s$/,'');const keep=w=>w.length>1&&!GLY.has(stem(w));
for(const b in rbBy){const ks=appBy[b];ck('G6',!!ks,'«'+rbBy[b][0]+'» del glosario del reglamento no está en el glosario de la app');if(!ks)continue;
 const R=new Set(tk(rbBy[b].map(h=>GR[h]).join(' ')).filter(keep).map(stem)),A=new Set(tk(F.kw[ks[0]]).filter(keep).map(stem));
 const rec=[...R].filter(w=>A.has(w)).length/R.size,pre=[...A].filter(w=>R.has(w)).length/A.size;
 ck('G7',rec>=0.9&&pre>=0.9,ks[0]+': el texto de la app difiere del reglamento vigente (cobertura '+rec.toFixed(2)+', precisión '+pre.toFixed(2)+')')}
// cobertura: toda palabra clave que usa una unidad o mejora tiene definición
const base=s=>s.replace(/\s*\(.*$/,'').replace(/:.*$/,'').replace(/\s+\d+.*$/,'').replace(/\s+X$/,'').trim();
const have=new Set(keys.map(k=>base(k).toLowerCase()));const used=new Map();
for(const u of D.units.filter(x=>!x.dup_of&&!x.retired))for(const k of u.kw||[]){const b=base(k).toLowerCase();if(!b||/^(mercenary|equip|special issue|detachment|entourage|retinue|associate|compel|direct|coordinate|aid|teamwork|independent|guidance|eyes on the prize|this is the way|pulling the strings|advanced targeting|immune|hover|ai|weak point)$/.test(b)){if(b&&!have.has(b))used.set(b,(used.get(b)||0)+1);continue}used.set(b,(used.get(b)||0)+1)}
for(const [b,n] of used)ck('G5',have.has(b)||/^(equip|master storyteller|wheel mode)/.test(b)&&false||have.has(b),'palabra clave «'+b+'» usada por '+n+' unidades sin definición en el glosario de la app');
// español
const ek=Object.keys(ES);
const esBase=new Set(ek.map(x=>base(x).toLowerCase()));
for(const k of keys)if(used.has(base(k).toLowerCase()))ck('S1',esBase.has(base(k).toLowerCase()),k+': palabra clave usada por unidades sin traducción al español en kw_es.json');
const digits=s=>[...new Set(String(s).match(/\d+/g)||[])].sort().join(',');
for(const k of ek){const e=ES[k];const en=keys.find(x=>base(x).toLowerCase()===base(k).toLowerCase());
 ck('S2',typeof e==='string'&&e.trim().length>15,k+': traducción vacía');
 if(!en)continue;
 {const sd=digits(e).split(',').filter(Boolean),ed=new Set(digits(F.kw[en]).split(',').filter(Boolean));ck('S3',sd.every(n=>ed.has(n)),k+': el español cita números ('+sd.filter(n=>!ed.has(n)).join(',')+') que no están en la definición inglesa vigente (¿traducción obsoleta?)')}
 ck('S5',/pips?\b/i.test(e)===/pips?\b/i.test(F.kw[en]),k+': el español habla de pips y el inglés vigente no (o al revés): traducción obsoleta');
 ck('S6',/Favored/i.test(F.kw[en])?/Favored/i.test(e):true,k+': el inglés vigente usa «Favored» y el español no');
 ck('S4',!/undefined|null|NaN/.test(e)&&!/(^|\s)[a-z]{1,2}(\s[a-z]{1,2}){4,}(\s|$)/i.test(e),k+': fragmento corrupto en español')}
console.log('ORÁCULO 35 Glosario de palabras clave (EN y ES) de la app frente al reglamento: '+cs+' comprobaciones, '+keys.length+' entradas EN, '+ek.length+' ES');
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNVERIFIED.join('\n - '));
if(!viol.length)console.log('SIN VIOLACIONES');else{const g={};for(const v of viol){const k=v.slice(0,v.indexOf('»')+1);(g[k]=g[k]||[]).push(v)}console.log('VIOLACIONES '+viol.length);for(const k in g){console.log(' '+k+' x'+g[k].length);g[k].slice(0,60).forEach(x=>console.log('   '+x))}}
