// Oráculo 361: Builder.gen (generador de ejércitos de la IA) en todas las Facciones × Formatos × Battleforces; legalidad recalculada de forma independiente
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const D=require(J+'/../data/data.json'),B=require(J+'/builder.js'),Ar=require(J+'/army.js');
const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%73===0)ok=!ok;if(!ok)V.push(m)}
let seed0=+process.env.SEED||361;const mkr=s=>{let x=s>>>0;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}};
const FAC={REBEL:'Alliance Rebelle',EMPIRE:'Empire',REPUBLIC:'Republique',SEPARATIST:'Séparatiste',MERCENARY:'Mercenaires'};
const FN={REBEL:'Alliance Rebelle',EMPIRE:'Empire',REPUBLIC:'Republique',SEPARATIST:'Séparatiste',MERCENARY:'Mercenaires'};
const EXCL=/^(Detachment|Heavy Weapon Team|Special Issue|Equip: (?!\d))/i;
const facs=['Rebel','Empire','Republic','Separatist','Mercenary'],fmts=['standard','skirmish','recon'];
const stats={gen:0,nulls:0};const nulls=[];
for(const fac of facs)for(const fmt of fmts){
 const bfs=(fac==='Mercenary'?[]:[null]).concat(D.battleforces.filter(b=>{const f=b.faction.split('/')[0];const m={Republique:'Republic',Empire:'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist',Mercenaires:'Mercenary'}[f];return m===fac}).map(b=>b.id));
 for(const bf of bfs)for(let k=0;k<(+process.env.REP||4);k++){
  const sd=(seed0*7919+facs.indexOf(fac)*1000+fmts.indexOf(fmt)*100+k*13+(bf?bf.length:0))>>>0;
  const a=B.gen(D,fac,fmt,0,mkr(sd),bf);const ctx=fac+'/'+fmt+'/'+(bf||'-')+'#'+k;
  if(!a){stats.nulls++;nulls.push(ctx);continue}stats.gen++;
  // determinismo
  const a2=B.gen(D,fac,fmt,0,mkr(sd),bf);chk('G0 '+ctx+' mismo RNG ⇒ mismo ejército',JSON.stringify(a)===JSON.stringify(a2));
  const F=Ar.FORMATS[fmt];
  chk('G1 '+ctx+' faction/format/limit/battleForce',a.faction===fac&&a.format===fmt&&a.limit===F.default&&(bf?a.battleForce===bf:a.battleForce===undefined));
  // puntos
  let pts=0,okU=true;const ups=[];const cnt={},mcnt={},extraMax={};const nk=q=>String(q||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  for(const e of a.units){const u=D.units[e.id];for(const kw of (u.kw||[])){const m=/^Entourage: (.+)$/i.exec(kw);if(m){const t=nk(m[1]);const h=a.units.map(x=>D.units[x.id]).find(x=>x!==u&&(nk(x.name)===t||nk(x.name).includes(t)||t.includes(nk(x.name))));if(h)extraMax[h.rank]=(extraMax[h.rank]||0)+1}const m2=/^Associate: (.+)$/i.exec(kw);if(m2){const t=nk(m2[1]);if(a.units.map(x=>D.units[x.id]).some(x=>x!==u&&(nk(x.name)===t||nk(x.name).includes(t)||t.includes(nk(x.name)))))extraMax[u.rank]=(extraMax[u.rank]||0)+1}}}
  for(const e of a.units){const u=D.units[e.id];if(!u||u.dup_of!=null||u.retired||u.old||!u.img){okU=false;continue}pts+=u.points;let rk=u.rank;if(u.rank==='Special Forces'){if(bf==='remnant'&&/^(Scout Troopers|Imperial Death Troopers)$/.test(u.name))rk='Corps';if(bf==='expdroids'&&u.name==='IG-100 MagnaGuard'&&u.title==='Prototype Assassin Droids')rk='Corps';if(bf==='rrf'&&u.name==='BX-Series Droid Commandos')rk='Corps'}cnt[rk]=(cnt[rk]||0)+1;const isM=(u.kw||[]).some(k=>/^Mercenary/i.test(k))||u.faction==='MERCENARY';if(isM)mcnt[rk]=(mcnt[rk]||0)+1;
   if(EXCL.test((u.kw||[]).join('|'))&&(u.kw||[]).some(x=>EXCL.test(x)))okU=false;
   const caps=Object.assign({},u.upgrades||{});const per={};
   for(const i of e.upgrades){const up=D.upgrades[i];if(!up||up.retired){okU=false;continue}pts+=(bf==='wookiee'&&up.name==='Tenacity'&&u.name==='Wookiee Warriors'&&u.title==='Treetop Defenders')?0:(up.points||0);ups.push(i);per[up.type]=(per[up.type]||0)+1}
   for(const t in per)if(!(caps[t]>=per[t])&&!(D.upgrades.some(x=>x.type===t&&/even if they do not have a/i.test(x.txt||''))))okU=false}
  chk('G2 '+ctx+' unidades válidas (no retiradas/old/duplicadas), sin Detachment/HWT/Special Issue y mejoras en ranura ('+a.units.map(e=>e.id)+')',okU);
  chk('G3 '+ctx+' puntos '+pts+' ≤ límite '+a.limit,pts<=a.limit);
  chk('G4 '+ctx+' ninguna mejora repetida en el ejército',new Set(ups).size===ups.length);
  // rangos
  let R=F.ranks,cmdop=null,cmdMin=0;if(bf){const bfd=D.battleforces.find(b=>b.id===bf);const rs=fmt==='standard'?bfd.ranks_std:bfd.ranks_skirmish;if(rs){R={};const nm={cmd:'Commander',op:'Operative',corps:'Corps',sf:'Special Forces',sup:'Support',hv:'Heavy'};for(const k in nm)R[nm[k]]=Array.isArray(rs[k])?rs[k]:[0,0];if(rs.cmdop){cmdop=rs.cmdop;cmdMin=rs.cmd_min||0;R.Commander=[cmdMin,rs.cmdop[1]];R.Operative=[0,rs.cmdop[1]]}}}
  let okR=true,why='';for(const rk of ['Commander','Operative','Corps','Special Forces','Support','Heavy']){const c=cnt[rk]||0,r=R[rk];if(!r)continue;const bfFacM=bf&&/Mercenaires/.test(D.battleforces.find(b=>b.id===bf).faction);const mFree=bf&&/Mercenaires|Bright/.test(D.battleforces.find(b=>b.id===bf).faction+D.battleforces.find(b=>b.id===bf).name);const cm=bfFacM?0:mFree?(c-(mcnt[rk]||0)):c; // mercenarios sin límite por rango en las BF que lo permiten (Bright Tree, Mando, Ohnaka, Shadow)
   if(c<r[0]||cm-(extraMax[rk]||0)>r[1]+(bf==='custclone'&&(rk==='Special Forces'||rk==='Operative')?1:0)){okR=false;why+=rk+':'+c+' fuera de '+r+'; '}}
  if(cmdop){const t=(cnt.Commander||0)+(cnt.Operative||0);if(t<cmdop[0]||t>cmdop[1]){okR=false;why+='Cmd+Op '+t+' fuera de '+cmdop+'; '}}
  chk('G5 '+ctx+' nº de unidades por rango dentro de [mín,máx] ('+why+')',okR);
  if(bf){const bfd=D.battleforces.find(b=>b.id===bf);let okE=true,whyE='';for(const rk0 in bfd.units_en)for(const en of bfd.units_en[rk0]){const c=a.units.filter(e=>{const u=D.units[e.id];return u.name===en.name&&(!en.title||u.title===en.title)}).length;if(en.min&&c<en.min){okE=false;whyE+=en.name+' '+c+'<'+en.min+'; '}if(en.max&&c>en.max){okE=false;whyE+=en.name+' '+c+'>'+en.max+'; '}}
   chk('G8 '+ctx+' entradas con mín/máx de la Battle Force ('+whyE+')',okE);
   const allowed=new Set();for(const rk0 in bfd.units_en)for(const en of bfd.units_en[rk0])allowed.add(en.name);const merc=/Mercenar|Bright/.test(bfd.faction+bfd.name);
   chk('G9 '+ctx+' solo unidades de la lista de la Battle Force (o mercenarias en las BF que lo permiten)',a.units.every(e=>{const u=D.units[e.id];return allowed.has(u.name)||(merc&&((u.kw||[]).some(k=>/^Mercenary/i.test(k))||u.faction==='MERCENARY'))||(bf==='custclone'||bf==='mando')}))}
  chk('G6 '+ctx+' Ar.validate.ok y Builder.playable',Ar.validate(D,a).ok&&B.playable(D,a));
  // pertenencia a facción
  const fo=new Set([fac]);let okF=true;for(const e of a.units){const u=D.units[e.id];if(bf==='mando'||bf==='ohnaka'||bf==='shadow')continue;if(!(u.faction===fac.toUpperCase()||(u.facs&&u.facs.length)))okF=false}
  chk('G7 '+ctx+' todas las unidades son de la facción (o multi-facción)',okF);
 }}
U.push('generados: '+stats.gen+'; sin ejército (null tras 60 intentos): '+stats.nulls+(nulls.length?' → '+nulls.slice(0,12).join(', '):''));
U.push('Mercenary sin Battle Force no se genera (el reglamento exige Ohnaka Gang, Shadow Collective o Mandalorian Clans)');U.push('precios especiales modelados: Tenacity gratis en Wookiee Warriors Treetop Defenders (Wookiee War Grove); sin modelar: Mandalorian Creedless y Jyn\'s SE-14 (el generador no los elige)');U.push('no cubierto: las 18 Battleforces con reglas de facción mixta (Mercenarios: mando/ohnaka/shadow) solo se comprueban con validate (G6), no con pertenencia de facción (G7)');
console.log('ORÁCULO 361 (Builder.gen: ejércitos legales de la IA): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,12).forEach(x=>console.log(' ',x.slice(0,260)));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  -',u));
