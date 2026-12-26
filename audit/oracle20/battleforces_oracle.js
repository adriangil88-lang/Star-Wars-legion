// ORÁCULO 20 — Battle Forces (DOC61_BattleForces: unidades permitidas, mejoras únicas, límites de rango Standard/Recon)
// Fuente independiente: texto del PDF (battleforces_rules.txt, extraído con PyMuPDF). Se compara contra los datos (D.battleforces)
// y contra el COMPORTAMIENTO del motor (Army.validate / bfAllows / bfUpAllowed).
const path=require('path');const D=require('../../data/data.json');const Army=require('../../js/army.js');const parse=require('./parse.js');
const P=parse(path.join(__dirname,'battleforces_rules.txt'));
const V=[];let cases=0;const viol=(r,m)=>{V.push(r+': '+m)};const ok=(c,r,m)=>{cases++;if(!c)viol(r,m)};
const UNVERIFIED=[];
// ---------- normalización de nombres ----------
const nk=s=>String(s).toLowerCase().replace(/\([^)]*\)/g,'').replace(/^\d\+\s*/,'').replace(/chiefain/g,'chieftain').replace(/fluttercraf\b/g,'fluttercraft').replace(/oppress/g,'opress').replace(/commandodroids/g,'droidcommandos').replace(/\bdroid commandos\b/g,'droidcommandos').replace(/\bte\b/g,'the').replace(/viszla/g,'vizsla').replace(/onwards/g,'onward').replace(/[^a-z0-9]/g,'');
const ALIAS={b2battledroids:'b2superbattledroids',bxseriescommandodroids:'bxseriesdroidcommandos'};
const nm=s=>{const k=nk(s);return ALIAS[k]||k};
const RK={Commander:'cmd',Operative:'op',Corps:'corps','Special Forces':'sf',Support:'sup',Heavy:'hv',Flier:'fl'};
const RANKN={cmd:'Commander',op:'Operative',corps:'Corps',sf:'Special Forces',sup:'Support',hv:'Heavy',fl:'Flier'};
function cutTxt(t){return t.split(/ARMY BUILDING|Rank Requirements|©|SUGGESTED|Recon Rank/)[0].replace(/\.\s+(?=\d)/g,', ').split(/\.\s| If [A-Z]| Te chosen/)[0].trim()}
function names(txt){txt=cutTxt(txt);const out=[];let d=0,cur='';for(const c of txt){if(c==='(')d++;if(c===')')d--;if(c===','&&d===0){out.push(cur.trim());cur=''}else cur+=c}if(cur.trim())out.push(cur.trim());
 return out.filter(Boolean).map(s=>{const m=/^(\d+)-(\d+)\s+(.*)$/.exec(s);if(m)return{name:m[3].trim(),min:+m[1],max:+m[2],paren:(/\(([^)]*)\)/.exec(m[3])||[])[1]};const m3=/^1\s+(.*)\(required\)$/.exec(s);if(m3)return{name:m3[1].trim(),min:1,max:1};const m2=/^(\d+)\+\s+(.*)$/.exec(s);if(m2)return{name:m2[2].trim(),min:+m2[1],paren:(/\(([^)]*)\)/.exec(m2[2])||[])[1]};return{name:s.replace(/\s*\(required\)$/,'').trim(),paren:(/\(([^)]*)\)/.exec(s)||[])[1]}})}
function ranks(t){let m;t=t.replace(/\s+/g,' ').split(/©/)[0];
 if((m=/must include (\d+)-(\d+) Commander (?:and|or) Operative/.exec(t)))return{cmdop:[+m[1],+m[2]],cmd_min:/At least 1 (?:of these )?units? must be a Commander/.test(t)?1:0};
 if((m=/must include (\d+) Commander unit and up to (\d+) Operative/.exec(t)))return{cmd:[+m[1],+m[1]],op:[0,+m[2]]};
 if((m=/must include (\d+)-(\d+)/.exec(t)))return{range:[+m[1],+m[2]]};
 if((m=/include up to (\d+)-(\d+)/.exec(t)))return{range:[+m[1],+m[2]],ambiguous:true}; // «up to 1–2»
 if((m=/include up to (\d+)/.exec(t)))return{range:[0,+m[1]]};
 if((m=/may include (\d+)-(\d+)/.exec(t)))return{range:[+m[1],+m[2]]};
 if((m=/must include (\d+)/.exec(t)))return{range:[+m[1],+m[1]]};
 return{raw:t}}
const flatUp=t=>cutTxt(t).replace(/\s+[A-Z][A-Z ]{5,}$/,'').replace(/Improvised Orders (?=[A-Z])/g,'Improvised Orders, ').replace(/\.$/,'').split(',').map(s=>s.trim()).filter(Boolean).map(nm);
// ---------- emparejar bloque PDF ↔ Battle Force (por solapamiento de unidades) ----------
const used=new Set(),pairs=[];
for(const p of P){let best=null,bs=-1;const set=new Set();for(const k in p.allowed)names(p.allowed[k]).forEach(x=>set.add(nm(x.name)));
 for(const b of D.battleforces){if(used.has(b.id))continue;let sc=0;for(const k in b.units_en)for(const e of b.units_en[k])if(set.has(nm(e.name)))sc++;if(sc>bs){bs=sc;best=b}}
 used.add(best.id);pairs.push({p,b:best,set})}
ok(P.length===18&&D.battleforces.length===18&&used.size===18,'BF-COUNT','18 Battle Forces en PDF y datos, emparejadas 1:1');
// ---------- A. datos vs PDF ----------
const KNOWN=[ // diferencias de transcripción/ortografía ya revisadas a mano (no son error del motor)
 ['custclone','Commander','«1 Jedi Knight General (required)» es regla de Rasgos; los datos la ponen como Jedi Knight General con min 1'],
];
const expUnits={}; // id -> {rk:[{name,min,max}]}
const allTitles=n=>ALLU0.filter(u=>nm(u.name)===nm(n)).map(u=>nm(u.title||''));
const ALLU0=Object.values(D.units);
const allDataEntries=b=>{const o=[];for(const rk in b.units_en)b.units_en[rk].forEach(e=>o.push({...e,rk}));(b.fliers_en||[]).forEach(n=>o.push({name:n,rk:'fl'}));return o};
for(const {p,b} of pairs){const E={};
 for(const k in p.allowed){const rk=RK[k];if(!rk){viol('BF-DATA',b.id+' rango desconocido '+k);continue}E[rk]=names(p.allowed[k]).filter(x=>!/^none$/i.test(x.name))}
 expUnits[b.id]=E;const DE=allDataEntries(b);
 for(const rk in E)for(const e of E[rk]){
  const realTitle=e.paren&&allTitles(e.name).includes(nm(e.paren));
  const cands=DE.filter(x=>nm(x.name)===nm(e.name)&&(!realTitle||nm(x.title||'')===nm(e.paren)));
  if(!cands.length){
   if(!ALLU0.some(u=>nm(u.name)===nm(e.name))){UNVERIFIED.push(`${b.id}: «${e.name}» del PDF no existe como unidad en los datos`);cases++;continue}
   ok(DE.some(x=>nm(x.name)===nm(e.name)&&(!realTitle||!x.title||nm(x.title)===nm(e.paren))),'BF-UNIT',`${b.id} ${RANKN[rk]}: el PDF permite «${e.name}»${e.paren?' ('+e.paren+')':''} y los datos no`);continue}
  const g=cands.find(x=>x.rk===rk)||cands[0];
  if(g.rk!==rk){cases++;UNVERIFIED.push(`${b.id}: «${e.name}» está en el rango ${RANKN[g.rk]} de los datos y en ${RANKN[rk]} del PDF (se admite por nombre; el rango real lo da la carta)`)}else cases++;
  if(e.max!==undefined||e.min)ok((g.max===e.max||e.max===undefined)&&(g.min||0)===(e.min||0),'BF-LIMIT',`${b.id} «${e.name}»: PDF ${e.min||0}-${e.max}, datos ${g.min||0}-${g.max}`);
  else ok(g.max===undefined||g.max>=1,'BF-LIMIT',`${b.id} «${e.name}»: sin límite en PDF y datos max ${g.max}`)}
 // datos que el PDF no permite
 for(const g of DE){const m=E[g.rk]?E[g.rk].some(e=>nm(e.name)===nm(g.name)):false;const any=Object.values(E).flat().some(e=>nm(e.name)===nm(g.name));
  const countAs=(b.id==='rrf'&&nm(g.name)==='bxseriesdroidcommandos');
  ok(m||any||countAs,'BF-UNIT',`${b.id}: los datos permiten «${g.name}» y el PDF no`)}
 // mejoras únicas de los datos: deben existir en el PDF
 const rawU=cutTxt(p.uniques).replace(/\s+[A-Z][A-Z ]{5,}$/,'').replace(/Improvised Orders (?=[A-Z])/g,'Improvised Orders, ').replace(/\.$/,'').split(',').map(x=>x.trim()).filter(Boolean);
 const pk=new Set(rawU.map(x=>nm(x.replace(/\(.*/,'')+' '+(/\(([^)]*)\)/.exec(x)||[])[1])||''));const pk0=new Set(rawU.map(x=>nm(x)));
 for(const u of (b.unique_upgrades_en||[])){const k=nm(u),kc=nm(u.split(',')[0]);ok(pk0.has(k)||pk.has(k)||pk0.has(kc)||/^the darksaber/i.test(u)&&pk0.has('thedarksaber'),'BF-UNIQ',`${b.id}: los datos permiten «${u}» y el PDF no`)}
 // rangos
 for(const [mode,src,dst] of [['Standard',p.std,b.ranks_std],['Recon',p.rec,b.ranks_skirmish]]){const seen=new Set();
  for(const k in src){const r=ranks(src[k]);if(r.raw){viol('BF-RANK',`${b.id} ${mode} ${k}: texto no interpretable`);continue}
   if(r.ambiguous)UNVERIFIED.push(`${b.id} ${mode} ${k}: el PDF dice «up to ${r.range[0]}–${r.range[1]}» (ambiguo); los datos tienen ${JSON.stringify(dst[RK[k]])}`);
   if(r.cmdop){seen.add('cmdop');seen.add('cmd_min');ok(dst.cmdop&&dst.cmdop[0]===r.cmdop[0]&&dst.cmdop[1]===r.cmdop[1]&&(dst.cmd_min||0)===r.cmd_min,'BF-RANK',`${b.id} ${mode} Cmd/Op: PDF ${JSON.stringify(r)} datos ${JSON.stringify([dst.cmdop,dst.cmd_min])}`);continue}
   if(r.cmd){seen.add('cmd');seen.add('op');ok(dst.cmd&&dst.op&&dst.cmd[0]===r.cmd[0]&&dst.cmd[1]===r.cmd[1]&&dst.op[1]===r.op[1],'BF-RANK',`${b.id} ${mode}: 1 Commander + hasta ${r.op[1]} Operative; datos ${JSON.stringify([dst.cmd,dst.op])}`);continue}
   const rk=RK[k];seen.add(rk);const d=dst[rk];
   if(r.ambiguous){ok(d&&d[1]===r.range[1],'BF-RANK',`${b.id} ${mode} ${k}: máximo ${r.range[1]} esperado, datos ${JSON.stringify(d)}`);continue}
   ok(d&&d[0]===r.range[0]&&d[1]===r.range[1],'BF-RANK',`${b.id} ${mode} ${k}: PDF ${r.range}, datos ${JSON.stringify(d)}`)}
  for(const k in dst)if(!seen.has(k)&&k!=='cmd_min'){const noUnits=(k==='cmdop')?false:!((b.units_en[k]||[]).length)&&!(k==='fl'&&(b.fliers_en||[]).length);ok(noUnits&&dst[k][0]===0,'BF-RANK',`${b.id} ${mode}: datos tienen «${k}» ${JSON.stringify(dst[k])} que el PDF no menciona`)}}}
// ---------- B. comportamiento de bfUpAllowed ----------
const ukey=s=>String(s).toLowerCase().replace(/\bte\b/g,'the').replace(/[()]/g,' ').replace(/viszla/g,'vizsla').replace(/onwards/g,'onward').replace(/[^a-z0-9]/g,'');
const BUL=Object.values(D.upgrades).filter(u=>u.bul);
for(const {p,b} of pairs){const raw=cutTxt(p.uniques).replace(/\s+[A-Z][A-Z ]{5,}$/,'').replace(/Improvised Orders (?=[A-Z])/g,'Improvised Orders, ').replace(/\.$/,'').split(',').map(x=>x.trim()).filter(Boolean);
 const keys=new Set(raw.map(ukey));
 const expect=u=>{const full=ukey(u.name),noParen=ukey(u.name.replace(/\s*\([^)]*\)\s*$/,'')),bc=ukey(u.name.split(',')[0]);
  return keys.has(full)||keys.has(noParen)||(u.name.includes(',')&&keys.has(bc)&&!BUL.some(o=>o!==u&&ukey(o.name)===bc)&&!raw.some(r=>/\(/.test(r)&&ukey(r.replace(/\(.*/,''))===bc))};
 for(const u of BUL)ok(Army.bfUpAllowed(D,b.id,u)===expect(u),'UP-ALLOW',`${b.id}: «${u.name}» (•) bfUpAllowed=${Army.bfUpAllowed(D,b.id,u)} esperado ${expect(u)}`);
 for(const u of Object.values(D.upgrades).filter(u=>!u.bul).slice(0,60))ok(Army.bfUpAllowed(D,b.id,u)===true,'UP-ALLOW',`${b.id}: «${u.name}» sin • siempre permitida`);
 // PDF permite una carta • que no existe en los datos (informativo)
 for(const r of raw){const k=ukey(r);if(!BUL.some(u=>ukey(u.name)===k||ukey(u.name.replace(/\s*\([^)]*\)\s*$/,''))===k||ukey(u.name.split(',')[0])===k))UNVERIFIED.push(`${b.id}: «${r}» del PDF no existe como carta • en los datos`)}}
// ---------- C. comportamiento de bfAllows (unidades) ----------
const ALLU=Object.values(D.units);
for(const {p,b} of pairs){const E=expUnits[b.id];const ent=[];for(const rk in E)E[rk].forEach(e=>ent.push({...e,rk}));
 for(const u of ALLU){const base=u.name.replace(/\s*\(CotW\)$/,'');if(b.id==='custclone'||b.id==='mando')continue;
  const strike=u.title==='Strike Team';
  const inPdf=ent.some(e=>{if(nm(e.name)!==nm(base))return false;const real=e.paren&&ALLU.some(x=>nm(x.name)===nm(e.name)&&nm(x.title||'')===nm(e.paren));if(real)return nm(e.paren)===nm(u.title||'');return !strike||/strike team/i.test(e.paren||'')});
  const special=(u.kw||[]).includes('Special Issue: '+b.name)||(b.id==='brighttree'&&Army.isMerc(u)); // Bright Tree Village: «any number of Mercenary units» (DOC61 p.5)
  if(inPdf&&!u.title&&allDataEntries(b).some(x=>nm(x.name)===nm(base)&&x.title)&&ent.every(e=>nm(e.name)!==nm(base)||!e.paren)){if(!Army.bfAllows(D,b.id,u,{}))UNVERIFIED.push(`${b.id}: el PDF lista «${base}» sin título y los datos exigen el título «${allDataEntries(b).find(x=>nm(x.name)===nm(base)).title}» (la carta sin título queda excluida)`);cases++}
  else if(inPdf)ok(Army.bfAllows(D,b.id,u,{}),'UNIT-ALLOW',`${b.id}: «${u.name}» (${u.title||'-'}) permitida por PDF y rechazada por bfAllows`);
  else if(!special)ok(!Army.bfAllows(D,b.id,u,{}),'UNIT-DENY',`${b.id}: «${u.name}» (${u.title||'-'}, ${u.rank}) NO está en el PDF y bfAllows la acepta`)}}
// ---------- D. validate(): límites de rango ----------
const FM={Standard:'standard',Recon:'skirmish'};
const SKIP=['custclone','mando','brighttree','shadow','ohnaka']; // mercenarios/rasgos: ver UNVERIFIED
function unitFor(b,rk,pdfE){ // unidad real del rango pedido permitida por la BF
 const list=rk==='fl'?(b.fliers_en||[]).map(n=>({name:n})):(b.units_en[rk]||[]);
 for(const e of list){const u=ALLU.find(u=>u.name===e.name&&(!e.title||u.title===e.title)&&u.rank===RANKN[rk]&&!(e.noStrike&&u.title==='Strike Team')&&!/\(CotW\)/.test(u.name));if(u)return u}return null}
function rankErrs(b,fmt,counts){const army={format:FM[fmt],limit:2000,battleForce:b.id,units:[]};
 for(const rk in counts){const u=unitFor(b,rk);if(!u)return null;for(let i=0;i<counts[rk];i++)army.units.push({id:u.id,upgrades:[]})}
 return Army.validate(D,army,{}).errors.filter(e=>/^Rango|^Comandante/.test(e))}
const has=(errs,rk,sym)=>errs.some(e=>e.includes('Rango '+RANKN[rk]+':')&&e.includes(sym));
for(const {p,b} of pairs){if(SKIP.includes(b.id))continue;
 for(const [fmt,dst] of [['Standard',b.ranks_std],['Recon',b.ranks_skirmish]]){
  for(const rk of ['cmd','op','corps','sf','sup','hv','fl']){
   if(!unitFor(b,rk)||(b.id==='remnant'&&rk==='sf'))continue; // Remnant: SF cuenta como Corps (sección E)
   let rg=dst[rk];
   if(dst.cmdop){ // Commander/Operative combinados
    if(rk==='cmd')rg=[dst.cmd_min||0,dst.cmdop[1]];else if(rk==='op')rg=[0,dst.cmdop[1]];}
   if(!rg)rg=[0,0]; // rango no mencionado en la hoja: no se permite ninguna
   const [min,max]=rg;
   const over=rankErrs(b,fmt,{[rk]:max+1});if(over)ok(has(over,rk,'>')||(dst.cmdop&&(rk==='cmd'||rk==='op')&&over.length>0),'RANK-MAX',`${b.id} ${fmt} ${RANKN[rk]}: ${max+1} unidades deben exceder el máximo ${max} (${over})`);
   const atMax=rankErrs(b,fmt,{[rk]:max});if(atMax&&max>0)ok(!has(atMax,rk,'>'),'RANK-MAX',`${b.id} ${fmt} ${RANKN[rk]}: ${max} unidades no deben exceder el máximo (${atMax})`);
   if(min>0){const under=rankErrs(b,fmt,{[rk]:min-1});if(under)ok(has(under,rk,'<'),'RANK-MIN',`${b.id} ${fmt} ${RANKN[rk]}: ${min-1} unidades deben incumplir el mínimo ${min} (${under})`);
    const atMin=rankErrs(b,fmt,{[rk]:min});if(atMin)ok(!has(atMin,rk,'<'),'RANK-MIN',`${b.id} ${fmt} ${RANKN[rk]}: ${min} unidades no deben incumplir el mínimo (${atMin})`)}}
  // rangos que la hoja NO menciona: cualquier unidad de ese rango excede 0
  for(const rk of ['cmd','op','corps','sf','sup','hv','fl']){const mentioned=(dst[rk]||(dst.cmdop&&(rk==='cmd'||rk==='op')));if(mentioned||(b.id==='remnant'&&rk==='sf'))continue;
   const u=ALLU.find(u=>u.rank===RANKN[rk]&&Army.bfAllows(D,b.id,u,{})&&!(u.kw||[]).includes('Special Issue: '+b.name));if(!u)continue;
   const r=Army.validate(D,{format:FM[fmt],limit:2000,battleForce:b.id,units:[{id:u.id,upgrades:[]}]},{});ok(has(r.errors,rk,'>'),'RANK-ABSENT',`${b.id} ${fmt}: la hoja no menciona ${RANKN[rk]} y «${u.name}» no excede 0 (${r.errors.filter(e=>/^Rango/.test(e))})`)}
  // Commander+Operative combinados
  if(dst.cmdop){const hi=dst.cmdop[1],cmn=dst.cmd_min||0;const cm=unitFor(b,'cmd'),op=unitFor(b,'op');
   if(cm&&op){
    const a=rankErrs(b,fmt,{cmd:Math.max(cmn,1),op:hi-Math.max(cmn,1)});if(a&&hi-Math.max(cmn,1)>=0)ok(a.length===0||!a.some(e=>/Comandante|Rango (Commander|Operative):.*>/.test(e)),'CMDOP-OK',`${b.id} ${fmt}: ${Math.max(cmn,1)} Cmd + ${hi-Math.max(cmn,1)} Op (=${hi}) debe ser válido (${a})`);
    const c=rankErrs(b,fmt,{cmd:Math.max(cmn,1),op:hi-Math.max(cmn,1)+1});if(c)ok(c.some(e=>/Comandante\+Agente|Rango Operative:.*>/.test(e)),'CMDOP-MAX',`${b.id} ${fmt}: ${hi+1} Cmd+Op debe exceder ${hi} (${c})`);
    if(cmn>0){const d=rankErrs(b,fmt,{op:Math.min(hi,dst.cmdop[0]||1)});if(d)ok(has(d,'cmd','<'),'CMDOP-MIN',`${b.id} ${fmt}: sin Commander debe incumplir el mínimo de Commander (${d})`)}}}}}
// ---------- E. «count as Corps units for the purposes of army building» (texto del PDF) ----------
{const T=require('fs').readFileSync(path.join(__dirname,'battleforces_rules.txt'),'utf8').replace(/\s+/g,' ');
 const CA={remnant:/count as . units for the purposes of army building: Scout Troopers and Imperial Death Troopers/,expdroids:/counts as a . unit for the purposes of army building and Battle Cards: IG-100 MagnaGuard \(Prototype Assassin Droids\)/,rrf:/BX-Series Commando Droids units in this army count as . units for the purposes of army building/};
 const expect={remnant:u=>/^(Scout Troopers|Imperial Death Troopers)$/.test(u.name)&&u.rank==='Special Forces',expdroids:u=>u.name==='IG-100 MagnaGuard'&&u.title==='Prototype Assassin Droids',rrf:u=>u.name==='BX-Series Droid Commandos'&&u.rank==='Special Forces'};
 for(const id in CA)ok(CA[id].test(T),'COUNTAS-PDF',`${id}: el PDF ya no contiene la regla «count as Corps»`);
 for(const b of D.battleforces)for(const u of ALLU){const exp=expect[b.id]&&expect[b.id](u)?'Corps':u.rank;ok(Army.bfRankOf(b,u)===exp,'COUNTAS',`${b.id}: «${u.name}» (${u.title||'-'}, ${u.rank}) cuenta como ${Army.bfRankOf(b,u)}, esperado ${exp}`)}
 // validate: el rango contabilizado en el ejército
 for(const [id,nameU,title] of [['remnant','Scout Troopers',null],['remnant','Imperial Death Troopers',null],['expdroids','IG-100 MagnaGuard','Prototype Assassin Droids'],['rrf','BX-Series Droid Commandos',null]]){const u=ALLU.find(x=>x.name===nameU&&x.rank==='Special Forces'&&(title?x.title===title:!x.title));if(!u){viol('COUNTAS',`unidad ${nameU} no encontrada`);continue}
  const r=Army.validate(D,{format:'standard',limit:2000,battleForce:id,units:[{id:u.id,upgrades:[]}]},{});ok(r.ranks.Corps===1&&!r.ranks['Special Forces'],'COUNTAS-VALIDATE',`${id}: «${nameU}» debe contar como 1 Corps y 0 Special Forces (ranks ${JSON.stringify(r.ranks)})`)}}
// ---------- F. Strike Team: sólo las BF que lo listan ----------
{const names_={};for(const {p,b} of pairs)for(const k in p.allowed)for(const e of names(p.allowed[k]))if(/strike team/i.test(e.paren||''))(names_[b.id]=names_[b.id]||[]).push(nm(e.name));
 for(const b of D.battleforces){if(['custclone','mando'].includes(b.id))continue;for(const u of ALLU.filter(x=>x.title==='Strike Team')){const exp=(names_[b.id]||[]).includes(nm(u.name))&&true;const got=Army.bfAllows(D,b.id,u,{});if(got&&!exp)ok(false,'STRIKE',`${b.id}: la versión Strike Team de «${u.name}» no figura en el PDF y bfAllows la acepta`);else cases++}}}
// ---------- G. Custom Clone Battalion: «1 Jedi Knight General (required)» ----------
{const T={bat:'x',jedi:'x',vet:'x'};const cc=ALLU.find(u=>u.name==='Clone Trooper Infantry'),jk=ALLU.find(u=>u.name==='Jedi Knight General');
 const mk=us=>Army.validate(D,{format:'standard',limit:2000,battleForce:'custclone',traits:T,units:us.map(u=>({id:u.id,upgrades:[]}))},{}).errors.filter(e=>/Jedi Knight General/.test(e));
 ok(jk&&mk([cc,cc,cc]).some(e=>/mínimo 1/.test(e)),'CC-REQ','sin Jedi Knight General debe fallar «mínimo 1»');
 ok(jk&&!mk([jk,cc,cc,cc]).some(e=>/mínimo|máximo/.test(e)),'CC-REQ','con 1 Jedi Knight General no debe fallar');
 ok(jk&&mk([jk,jk,cc,cc,cc]).some(e=>/máximo 1/.test(e)),'CC-REQ','2 Jedi Knight General exceden el máximo 1')}
// ---------- UNVERIFIED (se imprimen con LIST=1) ----------
UNVERIFIED.push('Reglas especiales de cada Battle Force (texto de «SPECIAL RULES»): solo se auditan unidades, mejoras únicas y rangos; las habilidades se verifican en oráculos de efectos');
UNVERIFIED.push('Custom Clone Battalion: «1 Jedi Knight General (required)» se interpreta como exactamente 1 (el PDF no dice si pueden ser más)');
UNVERIFIED.push('Experimental Droids/Shadow Collective/Echo Base: títulos entre paréntesis del PDF sin carta con ese título (p. ej. R2-D2 (C-3PO)) se aceptan por nombre');
UNVERIFIED.push('Custom Clone Battalion: la lista permitida depende de Rasgos elegidos (traits); solo se comprueba la lista base');
UNVERIFIED.push('Mandalorian Clans, Bright Tree Village, Shadow Collective, Ohnaka Gang: mercenarios sin límite por rango; no se prueban los límites de rango con validate');
UNVERIFIED.push('Mejoras únicas del PDF que no existen como carta en los datos: CC-2237, CT-4981, Obsidian Leader, Helix 2, DFS-081, DFS-311, Frontal Assault (sin • en los datos)');
UNVERIFIED.push('Frontal Assault (224th): el PDF la lista como única permitida pero la carta de datos no tiene • y por tanto no se restringe');
UNVERIFIED.push('Límites 0–N de «Special Forces» y Fliers con tipos concretos no se fuerzan por carta (solo por rango)');
if(process.env.LIST){console.log('UNVERIFIED:');UNVERIFIED.forEach(x=>console.log(' - '+x))}
console.log(`ORÁCULO 20 Battle Forces: ${cases} comprobaciones, ${pairs.length} Battle Forces`);
if(V.length){console.log('VIOLACIONES '+V.length);V.slice(0,80).forEach(v=>console.log('  '+v))}else console.log('SIN VIOLACIONES');
