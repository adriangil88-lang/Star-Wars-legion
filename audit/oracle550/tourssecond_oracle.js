// ORÁCULO 550: Contratiempos de Story Arc (Tours.gainSetback / casualtyCheck / secondSb). Fuente: data.tours.arc_effects (texto de cada Contratiempo de arco: «If a unit gains this Setback a second time before it is removed, the unit becomes a casualty and is removed from your Register» en Flat Footed, Compromised y Scrambled) y rulebook_delta («si la unidad no puede ganar el Setback sacado, se vuelve a tirar»; el Paragon no puede ser baja: gana en su lugar un Defining Trait).
// Para cada arco (10): primer CRIT → +1 Exp y Contratiempo «Story Arc Setback: X»; segundo CRIT: si X es «segunda vez = baja» (por el texto de data) → no Paragon: baja (Dossier retirado, resultado casualty); Paragon: Rasgo (setback>trait) y no desaparece; si no lo es → se vuelve a tirar (no duplica). Vía gainSetback directa y vía casualtyCheck (HIT / CRIT solo / noCas).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs'),vm=require('vm');
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const ctx=vm.createContext({Army,console});ctx.root=ctx;vm.runInContext(fs.readFileSync(J+'tours.js','utf8'),ctx);const T=ctx.Tours;
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};const tick=k=>cnt[k]=(cnt[k]||0)+1;
const V={crit:0.05,hit:0.2,surge:0.55,blank:0.8};const seq=a=>{let i=0;return()=>i<a.length?V[a[i++]]:V.hit};
const FX=T.ARC_FX;const AE=D.tours.arc_effects;
const twice=n=>/second time[^.]*casualty/i.test(AE[n]||'');
const uid=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Corps'&&!u.retired&&!u.old&&u.dup_of==null&&!(u.bul>=1)&&u.img);
const cmd=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&!u.retired&&!u.old&&u.dup_of==null&&!(u.bul>=1)&&u.img);
const mk=(arc)=>{const Rg=T.newRegister('t','REBEL');Rg.cp=99999;Rg.arc={name:arc,agendas:[]};const p=T.addUnit(D,Rg,cmd,'P',{}).dossier;const c=T.addUnit(D,Rg,uid,'',{}).dossier;return{Rg,p,c}};
chk('datos: 10 arcos con Contratiempo',Object.keys(FX).length===10&&Object.values(FX).every(f=>f.setback in AE));
chk('datos: solo Flat Footed, Compromised y Scrambled son «segunda vez = baja»',Object.values(FX).map(f=>f.setback).filter(twice).sort().join()==='Compromised,Flat Footed,Scrambled');
for(const [arc,fx] of Object.entries(FX)){const sb=fx.setback,key='Story Arc Setback: '+sb,tw=twice(sb);
 for(const par of [false,true]){const {Rg,p,c}=mk(arc);const d=par?p:c;const x0=d.xp;tick('S');
  // 1.ª vez
  const o={};T.gainSetback(Rg,d,seq(['crit']));chk(arc+' '+(par?'Paragon':'Corps')+': 1.er CRIT → '+sb+' y +1 XP',d.setbacks.includes(key)&&d.xp===x0+1);
  // 2.ª vez directa (gainSetback + secondSb como hace casualtyCheck)
  const out={};T.gainSetback(Rg,d,seq(['crit','hit']));
  if(tw){chk(arc+' '+(par?'Paragon':'Corps')+': 2.º CRIT marca segunda vez',d._second===sb);T.secondSb(Rg,d,out,seq(['hit']));
   if(par){chk(arc+' Paragon: 2.ª vez → Rasgo, no es baja',out.result==='setback>trait'&&Rg.dossiers[0]===d&&/Captious/.test(d.trait||''))}else{chk(arc+' Corps: 2.ª vez → baja (Dossier retirado)',out.result==='casualty'&&!Rg.dossiers.includes(d))}}
  else{chk(arc+' '+(par?'Paragon':'Corps')+': 2.º CRIT no duplica (se vuelve a tirar → Battle-Fatigue)',d.setbacks.filter(x=>x===key).length===1&&d.setbacks.some(x=>/^Battle-Fatigue/.test(x)))}}
 // vía casualtyCheck: un HIT que da CRIT del Contratiempo
 for(const [lbl,dice,opts] of [['HIT',['hit'],{}],['CRIT solo',['crit'],{}],['noCas',['surge'],{noCas:true}]]){const {Rg,c}=mk(arc);c.setbacks=[key];c.setbacks.length=1;
  const o=T.casualtyCheck(D,Rg,c.id,seq(dice.concat(['crit','hit'])),opts);tick('V');
  if(tw)chk(arc+' vía casualtyCheck '+lbl+' con '+sb+' ya presente → baja del Corps',o.result==='casualty'&&!Rg.dossiers.includes(c));
  else chk(arc+' vía casualtyCheck '+lbl+' con '+sb+' ya presente → Dossier presente y 1 solo '+sb,Rg.dossiers.includes(c)&&c.setbacks.filter(x=>x===key).length===1)}
 {const {Rg,p}=mk(arc);p.setbacks=[key];const o=T.casualtyCheck(D,Rg,p.id,seq(['hit','crit','hit']),{});tick('V');chk(arc+' vía casualtyCheck Paragon con '+sb+' ya presente: nunca baja'+(tw?', gana Rasgo (setback>trait)':''),Rg.dossiers[0]===p&&(!tw||o.result==='setback>trait'))}}
for(const k of ['S','V'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=20);
console.log('ORÁCULO 550 (Tours of Duty: Contratiempos de Story Arc — segunda vez = baja / Rasgo del Paragon, no duplicar): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,16).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: efecto en partida de los Contratiempos de arco; «antes de retirarlo» (retirada del Contratiempo por Ayudas/Agendas no probada junto a la 2.ª vez); mapeo arco→Contratiempo en ARC_FX tomado del motor (datos de las cartas DOC61)');
