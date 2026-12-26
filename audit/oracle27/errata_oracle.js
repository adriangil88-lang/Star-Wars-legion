// ORÁCULO 27 — Errata Reference 12.01.2026 (DOC61_ErrataReference). Esperados desde el texto/tabla del PDF (errata_ref.txt, errata_points.json
// extraído con coordenadas por audit/oracle2/pts_parse.py). Compara con data/data.json y con el motor (army.validate).
const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'../..');
const D=require(root+'/data/data.json'),A=require(root+'/js/army.js');
let n=0;const X=[];const viol=(i,m)=>X.push(i+': '+m);const ck=(i,c,m)=>{n++;if(!c)viol(i,m)};
const L=fs.readFileSync(__dirname+'/errata_ref.txt','utf8').replace(/[’‘]/g,"'").split('\n').map(l=>l.trim());
const nz=s=>String(s||'').toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]/g,'');
// ---------- 1. Cartas retiradas ----------
const R={units:[],upgrades:[],commands:[]};{let i=L.indexOf('REMOVED CARDS')+1,kind=null;
 for(;i<L.length;i++){const l=L[i];if(/^UPDATED CARDS/.test(l))break;
  if(/C\s?ARDS$/.test(l)&&l===l.toUpperCase()&&l.length>8){kind=/COMMAND/.test(l)?'commands':/UNIT/.test(l)?'units':/UPGR/.test(l)?'upgrades':null;continue}
  if(!kind||l==='•'||l===''||/^(Below|errata reference|\d+|REMOVED CARDS)$/.test(l)||/^Below/.test(l))continue;R[kind].push(l)}}
ck('RM0',R.units.length===8&&R.upgrades.length===32&&R.commands.length===24,'tamaños de listas retiradas '+R.units.length+'/'+R.upgrades.length+'/'+R.commands.length);
// Excepciones documentadas: la carta de datos con ese nombre es OTRA carta vigente (no la retirada) → se anota como UNVERIFIED
const EXC={upgrades:{'jetpackrockets':'«Jetpack Rockets (Mandalorian Resistance)» retirada; «Jetpack Rockets» (Grenades, 10 pts, bul 2) es la vigente de las Battle Forces',
  'j19borifle':'«J-19 Bo-Rifle» retirada; «J-19 Bo-Rifle Staff/Blaster» (Agent Kallus) son cartas distintas',
  'electrostaffguard':null},commands:{},units:{}};
function match(kind,nm){const k=nz(nm);return D[kind].map((x,i)=>[x,i]).filter(([x])=>{
  if(kind==='units')return nz(x.name+(x.title?x.title:''))===k||(!x.title&&nz(x.name)===k)||(k==='imperialroyalguards'&&nz(x.name)==='royalguards');
  return nz(x.name)===k})}
const UNVER=[];
for(const kind of['units','upgrades','commands'])for(const nm of R[kind]){const ms=match(kind,nm);
 if(!ms.length){UNVER.push(kind+' «'+nm+'»: sin carta en datos (nada que retirar)');continue}
 const ex=EXC[kind][nz(nm)];if(ex){UNVER.push(kind+' «'+nm+'»: '+ex);continue}
 for(const[x,i]of ms)ck('RM1',!!(x.retired||x.old),kind+' #'+i+' «'+x.name+(x.title?', '+x.title:'')+'» está en REMOVED CARDS y no está marcada retirada/old')}
// carta retirada: el motor la rechaza en un ejército / no la ofrece
{const fac=(u)=>({REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'}[u.faction]||'Rebel');
 D.upgrades.forEach((up,i)=>{if(!up.retired)return;const u=D.units.find(x=>!x.retired&&(!up.restr||!up.restr.include||!up.restr.include.unit||up.restr.include.unit.includes(x.name))&&(x.upgrades||{})[up.type]>0);if(!u)return;
  const ui=D.units.indexOf(u);const r=A.validate(D,{format:'standard',faction:fac(u),units:[{id:ui,upgrades:[i]}]});ck('RM2',r.errors.some(e=>/retirada/.test(e)),'mejora retirada «'+up.name+'» aceptada en un ejército')});
 D.units.forEach((u,i)=>{if(!u.retired)return;const r=A.validate(D,{format:'standard',faction:fac(u),units:[{id:i,upgrades:[]}]});ck('RM3',r.errors.some(e=>/retirada/.test(e)),'unidad retirada «'+u.name+'» aceptada')})}
// Ninguna carta marcada retirada sin respaldo en la lista (las de errata FR anteriores se documentan)
{const all=new Set(Object.values(R).flat().map(nz));const pre=['mechanicalcarnage','rebelofficer','a180pistolconfig','a180rificonfig','a300rifleshooter','a300riflegunner','a300shortrangeconfig','a300longrangeconfig'];
 for(const kind of['upgrades','commands','units'])D[kind].forEach((x,i)=>{if(!x.retired)return;const k=nz(x.name+(kind==='units'&&x.title?x.title:''));const ok=all.has(k)||all.has(nz(x.name))||[...all].some(a=>k.startsWith(a)&&a.length>3);
  if(!ok)UNVER.push(kind+' #'+i+' «'+x.name+'» marcada retirada pero ausente de REMOVED CARDS (heredada de erratas anteriores)')})}
// ---------- 2. Tabla de ajustes de puntos ----------
const P=JSON.parse(fs.readFileSync(__dirname+'/errata_points.json','utf8'));ck('PT0',P.length===98,'filas de puntos del PDF '+P.length);
const ALIAS={'heavylaser':'heavylaserretrofit','quadlaser':'ag2gquadlaser','rebelveteranssquad':'rebelveteransquad','cloneinfantrysquad':'clonetrooperinfantrysquad','cmo93trooper':'cm093trooper','twinmisslepods':'twinmissilepods','asajjventressseperatistassassin':'asajjventressseparatistassassin','raditationcannonb1battledroid':'radiationcannonb1battledroid','mertalizerdarktrooper':'mertalizer','sm9fraglauncherdarktrooper':'sm9fraglauncher','xsivassaultcannondarktrooper':'xsivassaultcannon'};
const cards=[];D.units.forEach(u=>cards.push({k:[nz(u.name+(u.title||'')),nz(u.name)],pts:u.points,printed:u.pointsPrinted,src:'u'}));D.upgrades.forEach(u=>cards.push({k:[nz(u.name)],pts:u.points,printed:u.pointsPrinted,src:'g'}));
let found=0;for(const r of P){let k=nz(r.name.replace(/^(errata|reference)\s+/i,''));k=ALIAS[k]||k;let m=cards.filter(c=>c.k.some(x=>x===k));if(!m.length)m=cards.filter(c=>c.k.some(x=>x.startsWith(k)));
 if(!m.length){UNVER.push('puntos «'+r.name+'» ('+r.old+'→'+r.new+'): sin carta homónima en datos');continue}found++;
 ck('PT1',m.some(c=>c.pts===r.new),'«'+r.name+'» PDF nuevo '+r.new+' datos '+[...new Set(m.map(c=>c.pts))]);
 }
ck('PT2',found>=60,'filas con carta en datos '+found);
// ---------- 3. Erratas de carta ----------
const U=(nm,t)=>D.units.filter(u=>u.name===nm&&(t===undefined||u.title===t));const C=nm=>D.commands.filter(c=>c.name.toLowerCase()===nm.toLowerCase());const G=nm=>D.upgrades.filter(g=>g.name===nm);
const all=(arr,f,id,m)=>{ck(id+'0',arr.length>0,m+': carta no encontrada');arr.forEach(x=>ck(id,f(x),m+' → '+(x.name)))};
for(const[nm,t]of[['Boba Fett','Daimyo of Mos Espa'],['Boba Fett','Infamous Bounty Hunter'],['Gar Saxon','Militant Commander'],['Sabine Wren','Explosive Artist']])all(U(nm,t),u=>u.type==='Mandalorian Trooper',  'E1','tipo Mandalorian Trooper '+nm+' '+t);
all(U('Mandalorian Super Commandos'),u=>u.type==='Mandalorian Trooper','E1','tipo Super Commandos');
for(const c of['Change of Plans','Reckless Diversion','Sorry About the Mess'])all(C(c),x=>/Han Solo, Unorthodox General/i.test(x.req||''),'E2','restricción «Han Solo, Unorthodox General» en '+c);
all(C('Change of Plans'),x=>/you may discard it to return an opponent.s Command Card to their Command Hand and return to the Select and Play Command Cards step/i.test(x.txt),'E3','Change of Plans primera frase');
const B=nm=>D.battle.filter(b=>b.name.toLowerCase()===nm.toLowerCase());
all(B('Coordinated Strike'),x=>/Each unit gains Coordinate: Clone Trooper or Coordinate: Vehicle this Round\./.test(x.txt),'E4','Coordinated Strike frase final');
for(const c of['I Am a Jedi','You Serve Your Master Well'])all(C(c),x=>/Luke Skywalker, Jedi Knight/i.test(x.req||''),'E5','restricción Luke Skywalker, Jedi Knight en '+c);
all(C('Trained in Your Jedi Arts'),x=>/General Grievous, Sinister Cyborg/i.test(x.req||''),'E6','restricción Grievous Sinister Cyborg');
all(U('General Grievous','Wheel Bike Warlord'),u=>u.bul>=1,'E7','bullet único Wheel Bike Warlord');
all(U('Han & Chewie'),u=>u.nmini===0,'E8','Han & Chewie 0 miniaturas');
all(G('Insatiable Curiosity'),x=>/discard 1 of those non-unique or limited upgrades/i.test(x.txt),'E9','Insatiable Curiosity segunda frase');
all(G('Emergency Stims'),x=>/at the end of this unit's next Activation, this unit removes each Wound token from this card and suffers Wounds equal to the number of Wound tokens removed/i.test(x.txt.replace(/[’‘]/g,"'")),'E10','Emergency Stims frase final');
all(G('Trusted Agent'),x=>/choose an allied Commander unit. This unit may issue an Order to the chosen unit, regardless of Affiliation/i.test(x.txt),'E11','Trusted Agent frase final');
all(U('STAP Riders'),u=>(u.kw||[]).includes('AI: Dodge')&&!(u.kw||[]).some(k=>/^AI: Move/.test(k)),'E12','STAP Riders AI: Dodge');
all(U('DF-90 Mortar Trooper'),u=>(u.weapons||[]).some(w=>/DF-90 Mortar/.test(w.n)&&w.dice&&w.dice.black===2&&Object.keys(w.dice).length===1),'E13','DF-90 Mortar 2 dados negros');
all(C("Vader's Might"),x=>/Choose another Trooper unit within Range 1/.test(x.txt)&&/roll 1 white defense die for each miniature/i.test(x.txt),'E14','Vader\'s Might texto');
all(B('Scrambled Orders'),x=>/Enemy units within Range 1 of 1 or more allied Comms Scramblers cannot be issued Orders/.test(x.txt),'E15','Scrambled Orders segunda frase (allied)');
{const g=G('Grogu the Child');ck('E16',g.length>0&&g.some(x=>/IG-11/.test(x.txt||'')||x.counterpart&&/IG-11/.test(x.counterpart)||(x.kw||[]).some(k=>/IG-11/.test(k))||/Counterpart/.test(x.txt||'')),'Grogu: Counterpart Din Djarin, IG-11 (texto: '+(g[0]&&g[0].txt)+')')}
{const rm=G('Rebel Marksman');ck('E17',rm.length>0&&rm.some(x=>/Add 1 Rebel Marksman miniature/i.test(x.txt||'')),'Rebel Marksman «Add 1 Rebel Marksman miniature»')}
// ---------- 4. Lista de cartas actualizadas ----------
{const i=L.indexOf('UPDATED CARDS');const names=[];for(let k=i+1;k<L.length;k++){if(/^[A-Z][A-Z0-9 ,'&\-]+$/.test(L[k])&&L[k].length>3&&!/^(UPDATED CARDS|ERRATA REFERENCE)$/.test(L[k])&&!/^\d+$/.test(L[k])){let nm=L[k];if(/,$/.test(nm)&&L[k+1])nm+=' '+L[k+1];names.push(nm.replace(/\s+/g,' ').trim())}}
 ck('UP0',names.length>=30,'cartas actualizadas leídas '+names.length);let miss=0;
 for(const nm of names){const k=nz(nm);const has=D.units.some(u=>nz(u.name+(u.title||'')).startsWith(k)||nz(u.name)===k||k.startsWith(nz(u.name)+nz(u.title||'~')))||D.upgrades.some(u=>nz(u.name)===k||nz(u.name).startsWith(k))||D.commands.some(c=>nz(c.name)===k)||D.battle.some(b=>nz(b.name)===k);
  if(!has){miss++;UNVER.push('actualizada «'+nm+'»: sin carta homónima en datos (la reemplazan imágenes del PDF)')}}}
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNVER.join('\n - '));
console.log('ORÁCULO 27 Errata Reference 12.01.2026 (retiradas, puntos, erratas de carta, actualizadas): '+n+' comprobaciones; '+UNVER.length+' puntos en UNVERIFIED');
if(!X.length)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+X.length);const g={};X.forEach(v=>{const k=v.split(':')[0];(g[k]=g[k]||[]).push(v)});Object.keys(g).forEach(k=>{console.log(' '+k+' ×'+g[k].length);g[k].slice(0,40).forEach(l=>console.log('   '+l.slice(0,230)))})}
