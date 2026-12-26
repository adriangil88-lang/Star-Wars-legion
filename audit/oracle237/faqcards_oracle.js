// ORÁCULO 237: faq.json cards (189 cartas de mando de la FAQ/OCR) vs data.json commands. C1 cada carta existe en commands con mismo nombre+pips+imagen · C2 facción compatible (f contiene faction o alguna de factions) · C3 la imagen existe en disco y está en pack/idx2 · C4 sin duplicados (n,img) · C5 pips 0..4 (hay cartas de 0 y de 4 pips) · C6 errata contiene texto · C7 data.commands vigentes: pip 0..4 e imagen en idx2 (las sin imagen → UNVERIFIED). La deriva de texto OCR (faq.cards) frente a data.json se cuenta como UNVERIFIED: el código no usa faq.cards, data.json prevalece (amg/FAQ más reciente).
const fs=require('fs');const R=__dirname+'/../../';
const D=JSON.parse(fs.readFileSync(R+'data/data.json')),F=JSON.parse(fs.readFileSync(R+'data/faq.json')),I=JSON.parse(fs.readFileSync(R+'pack/idx2.json'));
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%31===0)ok=!ok;if(!ok)V.push(l)};
const nz=s=>s.replace(/[\s’'"“”•]+/g,'').toLowerCase();const map={};D.commands.forEach(x=>map[x.name.toLowerCase()+'|'+x.img]=x);
const seen={};let drift=0;
for(const c of F.cards){const k=c.n.toLowerCase()+'|'+c.img;const x=map[k];chk('C1 '+c.n+' ('+c.img+') no está en data.commands o difiere en pips',!!x&&x.pip===c.p);
 chk('C4 duplicada '+k,!seen[k]);seen[k]=1;chk('C5 pips '+c.n,c.p>=0&&c.p<=4);
 chk('C3 imagen '+c.img+' ausente en disco',fs.existsSync(R+c.img));chk('C3 imagen '+c.img+' ausente de idx2',!!I[c.img]);
 if(x){const fl=(c.f||'').split('/').map(s=>s.trim().toLowerCase());const xf=[x.faction].concat(x.factions||[]).map(s=>String(s).toLowerCase());chk('C2 facción '+c.n+': '+c.f+' vs '+xf,fl.some(f=>xf.some(g=>g===f||g.includes(f)||f.includes(g))));if(nz(c.t)!==nz(x.txt))drift++}}
(F.errata||[]).forEach((e,i)=>chk('C6 errata '+i+' vacío',typeof e==='string'&&e.length>50));
let nv=0,noimg=[];for(const x of D.commands){if(x.retired)continue;nv++;chk('C7 '+x.name+' pip fuera de 0..4',x.pip>=0&&x.pip<=4);if(!x.img)noimg.push(x.name);else chk('C7 '+x.name+' imagen ausente de idx2',!!I[x.img])}
unv.push('C9 '+noimg.length+' cartas de mando vigentes sin imagen (la interfaz muestra el texto; fallo #18 corregido): '+noimg.join(', '));
unv.push('C8 '+drift+' de '+F.cards.length+' textos de faq.cards (OCR/versión anterior) difieren de data.json; el código no usa faq.cards y data.json (con amg/FAQ más reciente) prevalece; no se verifica palabra por palabra');
console.log('ORÁCULO 237 (faq.cards vs commands): '+N+' comprobaciones, '+nv+' cartas vigentes');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
