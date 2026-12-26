// Constructor de ejército (formatos Estándar/Escaramuza/Recon) + generador automático para la IA
(function(root){
const AR=()=>root.Army||(typeof require!=='undefined'?require('./army.js'):null);
const FACNAME={Empire:'EMPIRE',Rebel:'REBEL',Republic:'REPUBLIC',Separatist:'SEPARATIST',Mercenary:'MERCENARY'};
const RANKS=['Commander','Operative','Corps','Special Forces','Support','Heavy'];
const RN={Commander:'Comandante',Operative:'Agente',Corps:'Cuerpo','Special Forces':'Fuerzas Especiales',Support:'Apoyo',Heavy:'Pesada'};
const pool=(D,fac)=>D.units.map((u,i)=>({u,i})).filter(({u})=>u.dup_of==null&&!u.retired&&!u.old&&u.img&&(u.faction===(FACNAME[fac]||fac)||(u.facs&&u.facs.some(f=>FACNAME[f]===(FACNAME[fac]||fac)))));
function check(D,army){return AR().validate(D,army)}
// jugable: ejército 100 % legal, sin superar el límite de puntos del formato elegido (Estándar 1000 / Escaramuza 500 / Recon 600 como máximo; el límite elegido nunca excede ese tope)
function playable(D,army){const F=AR().FORMATS[(army&&army.format)||'standard'];if(!F)return false;if((army.limit||F.default)>F.max)return false;return AR().validate(D,army).ok}
// Generador: rellena mínimos y luego añade al azar mientras sea válido
const BFR={cmd:'Commander',op:'Operative',corps:'Corps',sf:'Special Forces',sup:'Support',hv:'Heavy'};
function bfRanks(D,bfid,format){const bf=D.battleforces.find(b=>b.id===bfid);if(!bf)return null;const b=format==='standard'?bf.ranks_std:bf.ranks_skirmish;const rr={};for(const k in BFR)rr[BFR[k]]=b[k]||[0,0];if(b.cmdop){rr.Commander=[b.cmd_min||0,b.cmdop[1]];rr.Operative=[0,b.cmdop[1]]}return rr}
/* Bright Tree Village: cualquier número de mercenarios y al menos 2 unidades que no sean Ewok ni Rebel ⇒ el generador elige también entre unidades Mercenary */
function gen(D,fac,format,limit,r,bfid,ai){const F=Object.assign({},AR().FORMATS[format||'standard']);limit=limit||F.default;const bfX=bfid?(D.battleforces||[]).find(b=>b.id===bfid):null;const bfM=!!(bfX&&/Mercenaires/.test(bfX.faction));const bfB=!!(bfX&&bfX.id==='brighttree');const P0=bfB?pool(D,fac).concat(D.units.map((u,i)=>({u,i})).filter(({u})=>u.dup_of==null&&!u.old&&!u.retired&&u.img&&AR().isMerc(u)&&u.faction!==(FACNAME[fac]||fac)&&AR().mercAllows(u,fac))):bfM?D.units.map((u,i)=>({u,i})).filter(({u})=>u.dup_of==null&&!u.old&&!u.retired&&u.img):pool(D,fac);let P=P0;if(bfid){P=P0.filter(({u})=>AR().bfAllows(D,bfid,u));const rr=bfRanks(D,bfid,format||'standard');if(rr)F.ranks=rr}
 const F0=F.ranks;const rkOf=u=>bfX?AR().bfRankOf(bfX,u):u.rank;
 for(let t=0;t<60;t++){const army={faction:fac,format:format||'standard',limit,units:[]};if(bfid)army.battleForce=bfid;
  if(bfid==='custclone'){const CT=AR().CLONE_TRAITS,pk=a=>a[Math.floor(r()*a.length)];if(ai&&ai.level&&root.AI2&&root.AI2.traitPick){army.traits={};army.traitRec=[];for(const k of ['bat','jedi','vet']){const t=root.AI2.traitPick(ai.level,r,'cttrait|'+k,CT[k]);army.traits[k]=t.ch;army.traitRec.push(...t.keys)}}else army.traits={bat:pk(CT.bat),jedi:pk(CT.jedi),vet:pk(CT.vet)};P=P0.filter(({u})=>AR().bfAllows(D,bfid,u,army.traits));F.ranks=Object.assign({},F0);if(army.traits.vet==='Reinforced'){F.ranks['Special Forces']=[F0['Special Forces'][0],F0['Special Forces'][1]+1];F.ranks.Operative=[F0.Operative[0],F0.Operative[1]+1]}}
  const add=rk=>{const c=P.filter(x=>rkOf(x.u)===rk&&!(x.u.kw||[]).some(k=>/^(Detachment|Heavy Weapon Team|Special Issue|Equip: (?!\d))/i.test(k))); // el generador aleatorio evita unidades con requisitos de construcción
   if(!c.length)return false;const HARD=/máximo|única|limitada/;const o=c.slice();for(let q=o.length-1;q>0;q--){const z=Math.floor(r()*(q+1));[o[q],o[z]]=[o[z],o[q]]}
   for(const x of o){army.units.push({id:x.i,upgrades:[]});if(!check(D,army).errors.some(e=>HARD.test(e)))return true;army.units.pop()}return false};
  if(bfX&&bfX.units_en)for(const rk0 in bfX.units_en)for(const ent of bfX.units_en[rk0]){if(!ent.min)continue;const cs=P.filter(x=>x.u.name===ent.name&&(!ent.title||x.u.title===ent.title));for(let k=0;k<ent.min&&cs.length;k++)army.units.push({id:cs[Math.floor(r()*cs.length)].i,upgrades:[]})}
  for(const rk of RANKS){const mn=F.ranks[rk][0];for(let k=0;k<mn;k++)add(rk)}
  if(!check(D,army).errors.filter(e=>!/^Rango|Puntos/.test(e)).length||true){
   for(let k=0;k<40;k++){const rk=RANKS[Math.floor(r()*RANKS.length)];if(rk==='Commander'||rk==='Operative'&&r()<.5||F.ranks[rk][1]===0)continue;const before=army.units.length;if(!add(rk))continue;const v=check(D,army);if(!v.ok&&v.errors.some(e=>/Puntos|^Rango/.test(e)))army.units.pop()}
   // reparación: si quedan errores que no son de puntos (p. ej. «al menos 2 unidades que no sean…», mínimos), prueba a añadir/cambiar unidades mientras mejore
   {const nerr=()=>check(D,army).errors.filter(e=>!/^Puntos/.test(e)).length;let cur=nerr();
    for(let k=0;k<60&&cur>0;k++){const rk=RANKS[Math.floor(r()*RANKS.length)];if(rk==='Commander'&&r()<.7||F.ranks[rk][1]===0)continue;const n0=army.units.length;if(!add(rk))continue;const n1=nerr(),pts=check(D,army).errors.some(e=>/^Puntos/.test(e));if(n1<=cur&&!pts)cur=n1;else army.units.pop()}}
   // mejoras baratas al azar mientras quepa
   for(const e of army.units){const u=D.units[e.id];for(const [type,cap] of Object.entries(u.upgrades||{})){if(r()<.5)continue;const c=D.upgrades.map((x,i)=>({x,i})).filter(({x})=>x.type===type&&!x.retired&&AR().upgradeAllowed(x,u)&&AR().bfUpAllowed(D,army.battleForce,x)&&!army.units.some(o=>o.upgrades.includes(x.i)));
     if(!c.length)continue;const pk=c[Math.floor(r()*c.length)];e.upgrades.push(pk.i);if(!check(D,army).ok)e.upgrades.pop()}}
   const vf=check(D,army);if(vf.ok)return army;gen.lastErr=vf.errors}}
 return null}
// Interfaz: devuelve un contenedor con el constructor; onChange(army)
function ui(D,fac,format,army,onChange,bfid){const box=document.createElement('div');box.style.cssText='border:1px solid #456;border-radius:8px;padding:8px;margin:8px 0';
 army=army&&army.faction===fac&&(army.battleForce||'')===(bfid||'')?army:{faction:fac,format:format,limit:AR().FORMATS[format].default,units:[]};army.format=format;if(bfid)army.battleForce=bfid;else delete army.battleForce;
 const $=(t,h,c)=>{const e=document.createElement(t);if(h!==undefined)e.innerHTML=h;if(c)e.className=c;return e};
 function draw(){box.innerHTML='';const v=check(D,army);box.append($('b','Constructor de ejército — '+AR().FORMATS[format].label));
  const lim=$('input');lim.type='number';lim.value=army.limit;lim.style.width='70px';lim.onchange=()=>{army.limit=Math.min(+lim.value||0,AR().FORMATS[format].max);draw();onChange(army)};
  const hd=$('div','');hd.append('Puntos: '+v.points+' / ',lim);box.append(hd);
  if(bfid==='mando'){const cw=$('div','');cw.append('Creedless (elige 2): ');for(const o of AR().CREEDLESS){const l=$('label','');const c=$('input');c.type='checkbox';c.checked=(army.creedless||[]).includes(o);c.onchange=()=>{const L=(army.creedless||[]).filter(x=>x!==o);if(c.checked)L.push(o);army.creedless=L.length?L:undefined;draw();onChange(army)};l.append(c,' '+o+'  ');cw.append(l)}box.append(cw)}
  if(bfid==='custclone'){const tw=$('div','');army.traits=army.traits||{};for(const [k,lab] of [['bat','Battalion'],['jedi','Jedi Knight'],['vet','Veteran']]){const s=$('select');s.append(new Option('Rasgo '+lab+': —',''));for(const o of AR().CLONE_TRAITS[k])s.append(new Option(o,o));s.value=army.traits[k]||'';s.onchange=()=>{if(s.value)army.traits[k]=s.value;else delete army.traits[k];draw();onChange(army)};tw.append(s,' ')}box.append(tw)}
  if(v.errors.length)box.append($('div','⚠ '+v.errors.join(' · ')));else box.append($('div','✔ Ejército legal'));if(v.warnings&&v.warnings.length)box.append($('div','ℹ '+v.warnings.join(' · ')));
  army.units.forEach((e,idx)=>{const u=D.units[e.id];const row=$('div','');row.style.cssText='border-top:1px solid #345;padding:4px 0';
   const rm=$('button','−');rm.onclick=()=>{army.units.splice(idx,1);draw();onChange(army)};row.append(rm,' '+u.name+' ('+(RN[u.rank]||u.rank)+', '+u.points+')');
   const slots_=Object.assign({},u.upgrades||{});D.upgrades.forEach(x=>{if(!x.retired&&/even if they do not have a/i.test(x.txt||'')&&!(slots_[x.type]>0)&&AR().upgradeAllowed(x,u))slots_[x.type]=1});if(e.tours&&e.tours.slots)for(const k_ in e.tours.slots)slots_[k_]=(slots_[k_]||0)+e.tours.slots[k_];if(bfid==='custclone'&&army.traits&&army.traits.vet==='Reinforced'&&u.rank==='Corps'&&/Trooper$/.test(String(u.type).trim()))slots_.Personnel=(slots_.Personnel||0)+1; // Tours: ranuras extra por Condecoración
   for(const [type,cap] of Object.entries(slots_)){for(let k=0;k<cap;k++){const cur=e.upgrades.filter(i=>D.upgrades[i].type===type)[k];const s=$('select');s.style.cssText='display:block;max-width:100%;margin:2px 0';s.append(new Option(type+': —',''));
     D.upgrades.forEach((x,i)=>{if(x.type===type&&!x.retired&&AR().upgradeAllowed(x,u)&&(slots_[type]>0||/even if they do not have a/i.test(x.txt||''))&&(i===cur||!army.units.some(o=>o.upgrades.includes(i))))s.append(new Option(x.name+' ('+x.points+')',i))});
     s.value=cur===undefined?'':cur;s.onchange=()=>{if(cur!==undefined)e.upgrades.splice(e.upgrades.indexOf(cur),1);if(s.value!=='')e.upgrades.push(+s.value);draw();onChange(army)};row.append(s)}}
   box.append(row)});
  const add=$('select');add.append(new Option('+ Añadir unidad…',''));
  RANKS.forEach(rk=>{const g=document.createElement('optgroup');g.label=RN[rk];pool(D,fac).filter(x=>x.u.rank===rk).forEach(x=>g.append(new Option(x.u.name+(x.u.title?' · '+x.u.title:'')+(AR().isMerc(x.u)?' [Mercenario]':'')+' ('+x.u.points+')',x.i)));if(g.children.length)add.append(g)});
  add.onchange=()=>{if(add.value!==''){army.units.push({id:+add.value,upgrades:[]});draw();onChange(army)}};box.append(add);
  const clr=$('button','Vaciar');clr.onclick=()=>{army.units=[];draw();onChange(army)};box.append(' ',clr)}
 draw();onChange(army);return box}
const API={gen,ui,pool,check,playable,RANKS,bfRanks};
if(typeof module!=='undefined')module.exports=API;else root.Builder=API;
})(typeof window!=='undefined'?window:this);
