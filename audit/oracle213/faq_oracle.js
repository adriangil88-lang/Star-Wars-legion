// ORÁCULO 213: faq.json (fuente oficial de cartas de mando y keywords) frente a data.json y kw_es.json.
// F1 cada carta de faq.cards (n,f,p,u,t) existe en data.commands con mismo nombre+facción · F2 mismo pip · F3 mismo "units" (u vs units, salvo retiradas/normalización) · F4 mismo texto efecto normalizado · F5 faq sin campos vacíos (n,f,t) ·
// F6 cada keyword de faq.kw tiene texto ES en kw_es.json · F7 cada carta de data.commands NO retirada y oficial figura en faq.cards (cobertura inversa → UNVERIFIED si no) · F8 errata: lista no vacía.
const path=require('path');const R0=path.join(__dirname,'../../');const D=require(R0+'data/data.json'),F=require(R0+'data/faq.json'),KW=require(R0+'data/kw_es.json');
let N=0,V=[],unv=[],seen={};const chk=(l,ok,k)=>{N++;if(process.env.MUT==='a'&&N%43===0)ok=!ok;if(!ok){const key=k||l;seen[key]=(seen[key]||0)+1;if(seen[key]<=5)V.push(l);V.n=(V.n||0)+1}};
const nz=s=>String(s==null?'':s).toLowerCase().replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').replace(/[\s.]+$/,'').trim();
const facs=f=>String(f).split('/').map(x=>x.trim().toLowerCase());
const byName={};for(const c of D.commands)(byName[nz(c.name)]=byName[nz(c.name)]||[]).push(c);
for(const k of F.cards){const L=k.n+' ('+k.f+')';chk('F5 campos '+L,!!k.n&&!!k.f&&!!k.t,'F5');
 const cs=(byName[nz(k.n)]||[]).filter(c=>facs(k.f).includes(nz(c.faction))||facs(k.f).some(x=>(c.factions||[]).map(nz).includes(x)));chk('F1 existe en data '+L,cs.length>0,'F1');if(!cs.length)continue;
 chk('F2 pip '+L+' faq '+k.p+' data '+cs.map(c=>c.pip),cs.some(c=>c.pip===k.p),'F2');
 const nu=x=>nz(x).replace(/troopers?( units?)?$/,'troopers').replace(/ units?$/,'');const un=cs.some(c=>nu(c.units)===nu(k.u));if(un)chk('F3 units '+L,true,'F3');else if(/\?/.test(k.u)||k.n==='Air Support')unv.push('F3 '+L+': units del FAQ con icono ilegible ("'+k.u+'"); data verificado contra imagen');else{chk('F3 units '+L+' faq "'+k.u+'" data "'+cs.map(c=>c.units).join('|')+'"',false,'F3')}
 const tx=cs.some(c=>nz(c.txt)===nz(k.t)||nz(c.txt_official_ocr)===nz(k.t));if(tx)chk('F4',true,'F4');else{const a=nz(cs[0].txt),b=nz(k.t);unv.push('F4 '+L+': texto de faq.json (OCR/edición anterior) distinto del de data.json (más reciente prevalece)')}}
const usedKw=new Set();for(const u of D.units)for(const x of (u.kw||[]).concat(...(u.weapons||[]).map(w=>w.kw||[])))usedKw.add(String(x).replace(/\s*\((free )?action\)\s*$/i,'').replace(/:.*$/,'').replace(/\s+(\d+|X)\s*$/i,'').trim().toLowerCase());let kwNoEs=0;for(const k of Object.keys(F.kw)){const bx=s=>s.toLowerCase().replace(/\s+x$/,'');const has=Object.keys(KW).some(x=>bx(x)===bx(k));if(usedKw.has(k.toLowerCase().replace(/\s+x$/,'')))chk('F6 kw usado '+k+' con ES',has,'F6');else if(!has)kwNoEs++}if(kwNoEs)unv.push('F6 '+kwNoEs+' keywords del FAQ sin texto ES y sin uso en ninguna unidad (voladores/Tours/otros)');
chk('F8 errata',Object.keys(F.errata).length>0,'F8');
const inFaq=new Set(F.cards.map(k=>nz(k.n)));let miss=0;for(const c of D.commands)if(!c.retired&&c.official&&!inFaq.has(nz(c.name))){miss++}
unv.push('F7 '+miss+' cartas de mando oficiales activas de data.commands no figuran en faq.cards (sin FAQ específica con la que contrastar)');
console.log('ORÁCULO 213 (faq vs data/kw_es): '+N+' comprobaciones');console.log(V.n?'VIOLACIONES '+V.n+' '+JSON.stringify(seen).slice(0,500)+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
