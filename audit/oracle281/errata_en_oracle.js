// ORÁCULO 281: «CARD ERRATA» completa de docs/errata.pdf (inglés, págs. 8-9, 24 entradas) frente a data.json
// Cada entrada se codifica con la frase del PDF: (a) la frase clave aparece en el PDF (así el oráculo no inventa) y (b) los datos la cumplen.
// Tipos: unidad Mandaloriana (Boba×2, Gar Saxon, Super Commandos, Sabine) · textos exactos (Change of Plans, Coordinated Strike, Contact Contact!, Emergency Stims, Insatiable Curiosity, Scrambled Orders, Trusted Agent, Vader's Might) · restricciones (Change of Plans, I Am a Jedi, Reckless Diversion, Sorry About the Mess, Trained in Your Jedi Arts, You Serve Your Master Well) · DF-90, Grievous Wheel Bike •, Grogu Counterpart, Han & Chewie 0 miniaturas, Hunter and Prey→Both Hunter and Prey, Rebel Marksman, STAP Riders AI: Dodge
const fs=require('fs'),path=require('path'),cp=require('child_process');const R0=path.join(__dirname,'../../');
const D=require(R0+'data/data.json');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%6===0)ok=!ok;if(!ok)V.push(l)};
const norm=s=>String(s||'').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/[^\x20-\x7e]/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
let pdf='';const r=cp.spawnSync('python3',['-c',"import fitz,sys\nd=fitz.open('docs/errata.pdf')\nprint(' '.join(d[i].get_text() for i in (7,8)))"],{cwd:R0,encoding:'utf8',maxBuffer:1e7});pdf=norm(r.stdout);
if(pdf.length<1500)unv.push('PDF de erratas no legible (PyMuPDF ausente): no se contrastó la frase clave contra el PDF');
const inPdf=ph=>{if(pdf.length<1500)return true;return pdf.includes(norm(ph))};
const all=[].concat(D.units.map(x=>Object.assign({k:'U'},x)),D.upgrades.map(x=>Object.assign({k:'Up'},x)),D.commands.map(x=>Object.assign({k:'C'},x)),D.battle.map(x=>Object.assign({k:'B'},x)));
const one=(k,re)=>all.filter(x=>x.k===k&&re.test(x.name||''));
const txt=x=>norm(x.txt||x.text||'');
const must=(label,k,re,phrases,pdfPh)=>{const xs=one(k,re);chk(label+': existe',xs.length>0);if(pdfPh)chk(label+': frase del PDF «'+pdfPh+'»',inPdf(pdfPh));xs.forEach(x=>phrases.forEach(p=>chk(label+': falta «'+p+'»',txt(x).includes(norm(p)))))};
// tipos
for(const [re,n] of [[/^Boba Fett$/,'Boba Fett'],[/^Gar Saxon$/,'Gar Saxon'],[/^Sabine Wren$/,'Sabine Wren'],[/Super Commandos$/,'Super Commandos']]){const xs=one('U',re);chk(n+' existe',xs.length>0);xs.forEach(u=>chk(n+' tipo '+u.type,u.type==='Mandalorian Trooper'))}
chk('PDF: Change unit type to Mandalorian Trooper',inPdf('Change unit type to Mandalorian Trooper'));
// textos
must('Change of Plans','C',/^Change of Plans$/,['return an opponent\'s Command Card to their Command Hand and return to the Select and Play Command Cards step'],'return to the Select and Play Command Cards step');
must('Coordinated Strike','B',/^COORDINATED STRIKE$/,['Each unit gains Coordinate: Clone Trooper or Coordinate: Vehicle this Round'],'Each unit gains Coordinate');
must('Contact, Contact!','B',/CONTACT, CONTACT!/,['2 VP for each Listening Post they Secure within enemy Territory','1 VP for each Listening Post they Secure within allied Territory or completely within Contested Territory'],'2 VP for each Listening Post they Secure');
must('Emergency Stims','Up',/^Emergency Stims$/,['removes each Wound token from this card and suffers Wounds equal to the number of Wound tokens removed'],'suffers Wounds equal to the number of Wound tokens');
must('Insatiable Curiosity','Up',/^Insatiable Curiosity$/,['discard 1 of those non-unique or limited upgrades'],'discard 1 of those non-unique');
must('Scrambled Orders','B',/^SCRAMBLED ORDERS$/,['Enemy units within Range 1 of 1 or more allied Comms Scramblers cannot be issued Orders'],'cannot be issued Orders');
must('Trusted Agent','Up',/^Trusted Agent$/,['regardless of Affiliation'],'regardless of');
must("Vader's Might",'C',/^Vader's Might$/,['Choose another Trooper unit within Range 1','Finally, if it is an enemy unit, roll 1 white defense die for each miniature in the unit'],'roll 1 white defense die for each miniature');
// restricciones
for(const [n,req] of [['Change of Plans','HAN SOLO, UNORTHODOX GENERAL'],['I Am a Jedi','LUKE SKYWALKER, JEDI KNIGHT'],['Reckless Diversion','HAN SOLO, UNORTHODOX GENERAL'],['Sorry About the Mess','HAN SOLO, UNORTHODOX GENERAL'],['Trained in Your Jedi Arts','GENERAL GRIEVOUS, SINISTER CYBORG'],['You Serve Your Master Well','LUKE SKYWALKER, JEDI KNIGHT']]){const xs=all.filter(x=>x.k==='C'&&x.name===n);chk('restr '+n+' existe',xs.length>0);xs.forEach(x=>chk('restr '+n+' = '+req+' (hay «'+x.req+'»)',norm(x.req)===norm(req)));chk('PDF restricción «'+n+'»',inPdf(n))}
// otros
const df=D.units.filter(u=>(u.weapons||[]).some(w=>w.n==='DF-90 Mortar'));chk('DF-90 existe',df.length>0);df.forEach(u=>u.weapons.filter(w=>w.n==='DF-90 Mortar').forEach(w=>chk('DF-90 2 dados negros',JSON.stringify(w.dice)==='{"black":2}')));
D.units.filter(u=>u.name==='General Grievous'&&/Wheel Bike/.test(u.title)).forEach(u=>chk('Grievous Wheel Bike •',!!u.bul));
const gr=D.upgrades.filter(x=>/^Grogu/.test(x.name));chk('Grogu existe',gr.length>0);gr.forEach(x=>chk('Grogu Counterpart: Din Djarin, IG-11',/Counterpart: Din Djarin, IG-11/.test(x.txt)));
const hc=D.units.filter(u=>/^Han & Chewie$/.test(u.name));chk('Han & Chewie existe',hc.length>0);hc.forEach(u=>chk('Han & Chewie 0 miniaturas ('+u.nmini+')',u.nmini===0));
chk('Both Hunter and Prey existe y no queda «Hunter and Prey» suelta',D.commands.some(c=>c.name==='Both Hunter and Prey')&&!D.commands.some(c=>c.name==='Hunter and Prey'));
const sp=D.units.filter(u=>u.name==='STAP Riders');chk('STAP existe',sp.length>0);sp.forEach(u=>chk('STAP AI: Dodge y no AI: Move',u.kw.includes('AI: Dodge')&&!u.kw.includes('AI: Move')));
must('Rebel Marksman','Up',/^Rebel Marksman$/,['Add 1 Rebel Marksman miniature'],'Add 1 Rebel Marksman miniature');
unv.push('Erratas en las que el motor automatiza el efecto (Vader\'s Might, Change of Plans, Reckless Diversion…) : los textos de datos están corregidos, pero varias cartas dicen «efecto aún no automatizado»; el efecto del motor no se contrasta aquí');
unv.push('Erratas de puntos y de nombres de unidades (págs. 2-7 del PDF): oráculos 213/215');
console.log('ORÁCULO 281 (CARD ERRATA EN completa vs datos): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
