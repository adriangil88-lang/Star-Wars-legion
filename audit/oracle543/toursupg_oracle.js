// ORÁCULO 543: mejoras de Dossier en Tours of Duty (Tours.canAddUpgrade/addUpgrade) exhaustivo. Reglas (TOD Rulebook p.5; D.tours.register_start y rules): un Register no puede incluir mejoras ÚNICAS (•) de tipo Leader/Personnel/Heavy Weapon/Crew/Pilot/Armament; mejoras iniciales: Commander/Operative 2 cualesquiera, Trooper 1 Heavy Weapon + 1 Personnel, Vehicle 1 Comms; Request Reinforcements solo Heavy Weapon/Personnel; Supplies and Provisions ni Heavy Weapon ni Personnel; no repetir la misma mejora; ranura impresa en la unidad; CP suficiente; Army.upgradeAllowed (restricciones de la carta, solo en navegador: se carga tours.js en un contexto con Army).
// Esperado calculado aquí desde data (u.upgrades, up.type, up.bul, up.points, up.retired), sin reutilizar tours.js. Para cada unidad de muestra (por rango/tipo/facción) × TODAS las mejoras × modos init/reinf/supply: ok esperado ⇔ todas las condiciones; más cuotas iniciales en secuencia, CP justo y duplicados.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs'),vm=require('vm');
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const ctx=vm.createContext({Army:Army,console});ctx.root=ctx;vm.runInContext(fs.readFileSync(J+'tours.js','utf8'),ctx);const T=ctx.Tours;
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||97)===0)ok=!ok;if(!ok)viol.push(m)};
const BAN=['Leader','Personnel','Heavy Weapon','Crew','Pilot','Armament'];
const isVeh=u=>/Vehicle/i.test(u.type||'');
const regFor=(uid,cp,nf)=>{const Rg=T.newRegister('x',D.units[uid].faction);Rg.cp=nf?99999:(cp||99999);const o=T.addUnit(D,Rg,uid,'N',{free:!nf});if(nf)Rg.cp=cp;return o.ok?{Rg,d:o.dossier}:null};
const ups=D.upgrades.map((u,i)=>({u,i})).filter(x=>x.u&&x.u.type);
// muestra de unidades: por (rango, vehículo?, facción) hasta 2
const seen={};const sample=[];D.units.forEach((u,i)=>{if(u.retired||u.old||u.dup_of!=null||u.bul>=1||!u.img)return;const k=u.rank+'|'+isVeh(u)+'|'+u.faction;if((seen[k]=(seen[k]||0)+1)<=1&&Object.keys(u.upgrades||{}).length)sample.push(i)});
for(const t of BAN){let n=0;D.units.forEach((u,i)=>{if(n<2&&!u.retired&&!u.old&&u.dup_of==null&&!(u.bul>=1)&&u.img&&(u.upgrades||{})[t]&&!sample.includes(i)){sample.push(i);n++}})} // una muestra por cada tipo de mejora prohibida-si-única
const expect=(u,up,mode,initUsed,has)=>{ // devuelve true si debe permitirse
 if(up.retired)return false;if(BAN.includes(up.type)&&up.bul===1)return false;if(!(up.type in (u.upgrades||{})))return false;
 let ua=true;try{ua=Army.upgradeAllowed(up,u)}catch(e){};if(!ua)return false;if(has)return false;
 const hp=up.type==='Heavy Weapon'||up.type==='Personnel';if(mode==='reinf'&&!hp)return false;if(mode==='supply'&&hp)return false;
 if(mode==='init'){if(u.rank==='Commander'||u.rank==='Operative'){if(initUsed.length>=2)return false}else{const q=isVeh(u)?{Comms:1}:{'Heavy Weapon':1,Personnel:1};if(!(up.type in q))return false;if(initUsed.filter(t=>t===up.type).length>=q[up.type])return false}}
 return true};
for(const uid of sample){const u=D.units[uid];
 for(const mode of ['init','reinf','supply'])for(const {u:up,i} of ups){const s=regFor(uid);if(!s)continue;const e=T.canAddUpgrade(D,s.Rg,s.d,i,mode);const ex=expect(u,up,mode,[],false);cnt[mode]=(cnt[mode]||0)+1;
  chk(mode+' '+u.name+' ← '+up.name+' ('+up.type+(up.bul?'•'.repeat(up.bul):'')+') esperado '+ex+' motor '+(e||'ok'),(e===null)===ex)}}
// cuotas iniciales en secuencia: por cada unidad, añadir todas las permitidas con addUpgrade('init') y comprobar nº final
for(const uid of sample){const u=D.units[uid];const s=regFor(uid);if(!s)continue;const init=[];let added=0;
 for(const {u:up,i} of ups){const ex=expect(u,up,'init',init,s.d.upgrades.includes(i));const o=T.addUpgrade(D,s.Rg,s.d.id,i,'init');cnt.seq=(cnt.seq||0)+1;chk('secuencia init '+u.name+' ← '+up.name+' esperado '+ex+' motor '+o.ok+(o.err?' ('+o.err+')':''),o.ok===ex);if(o.ok){init.push(up.type);added++}}
 const maxExp=(u.rank==='Commander'||u.rank==='Operative')?2:3;chk('secuencia init '+u.name+': total añadidas '+added+' ≤ '+maxExp,added<=maxExp)}
// CP justo: una mejora de coste c se acepta con cp = gasto+ c y se rechaza con cp = gasto+c-1
{let n=0;for(const uid of sample){const u=D.units[uid];for(const {u:up,i} of ups){if(n>=60)break;if(!expect(u,up,'supply',[],false)&&!expect(u,up,'reinf',[],false))continue;if(!(up.points>0))continue;const mode=expect(u,up,'reinf',[],false)?'reinf':'supply';
   const sp=u.points||0;const s1=regFor(uid,sp+up.points,1);const s2=regFor(uid,sp+up.points-1,1);if(!s1||!s2)continue;
   n++;cnt.cp=(cnt.cp||0)+1;chk('CP justo '+u.name+' ← '+up.name+' ('+up.points+') cp='+(sp+up.points)+' debe aceptarse',T.canAddUpgrade(D,s1.Rg,s1.d,i,mode)===null);chk('CP justo '+u.name+' ← '+up.name+' cp='+(sp+up.points-1)+' debe rechazarse',T.canAddUpgrade(D,s2.Rg,s2.d,i,mode)!==null)}}}
// duplicado: segunda copia rechazada
{let n=0;for(const uid of sample){const u=D.units[uid];const x=ups.find(x=>expect(u,x.u,'reinf',[],false)||expect(u,x.u,'supply',[],false));if(!x||n>=20)continue;const mode=expect(u,x.u,'reinf',[],false)?'reinf':'supply';const s=regFor(uid);const o1=T.addUpgrade(D,s.Rg,s.d.id,x.i,mode);const o2=T.addUpgrade(D,s.Rg,s.d.id,x.i,mode);n++;cnt.dup=(cnt.dup||0)+1;chk('dup '+u.name+' ← '+x.u.name+': 1ª '+o1.ok+' 2ª '+o2.ok,o1.ok&&!o2.ok)}}
for(const k of ['init','reinf','supply','seq','cp','dup'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=10);
// Register.validate: mejora única prohibida y unidad única
{const s=regFor(sample[0]);const ban=ups.find(x=>BAN.includes(x.u.type)&&x.u.bul===1&&!x.u.retired);s.d.upgrades.push(ban.i);const v=T.validate(D,s.Rg);cnt.val=1;chk('validate: mejora única «'+ban.u.name+'» prohibida',v.errors.some(e=>/Mejora única/.test(e)));
 const uu=D.units.findIndex(x=>x.bul>=1&&!x.retired&&x.img);const o=T.addUnit(D,T.newRegister('x',D.units[uu].faction),uu,'N',{});chk('addUnit rechaza unidad única '+D.units[uu].name,!o.ok)}
console.log('ORÁCULO 543 (Tours of Duty: mejoras de Dossier — canAddUpgrade/addUpgrade en modos init/reinf/supply, cuotas, CP, duplicados): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: coste de Dossier con Setbacks; muestra de 1 unidad por (rango, vehículo, facción); upgradeAllowed se usa de referencia (auditado en 530–533); mejoras de Strategic Assets');
