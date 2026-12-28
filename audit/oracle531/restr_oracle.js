// ORÁCULO 531: mejoras con restricción «include.unit» (lista de nombres de unidad) y con bullets (única/limitada) en Army.validate. Esperado desde data: la restricción es solo include.unit (sin otras claves); el texto no tiene excepciones («even if», «may equip»). Ejércitos de 1-3 unidades; solo se miran errores de «no permitida», «única» y «limitada».
// A1 unidad cuyo nombre ∈ lista + ranura del tipo → sin error «no permitida»; A2 unidad con nombre ∉ lista y con ranura del tipo → «no permitida»; B1 bul=1: dos copias de la misma mejora en 2 unidades distintas → «única»; B2 bul=2: 3 copias → «limitada»; B3 bul=2: 2 copias → sin error; B4 bul=1 una copia → sin error.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%50===0)ok=!ok;if(!ok)viol.push(m)};
const FM={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const CAP=+process.env.CAP||80;
const simple=up=>up&&!up.retired&&up.restr&&Object.keys(up.restr).length===1&&up.restr.include&&Object.keys(up.restr.include).length===1&&Array.isArray(up.restr.include.unit)&&!/even (?:if|though)|may equip|can equip|upgrade (?:icon|slot)|instead/i.test(up.txt||'');
const ups=D.upgrades.map((up,i)=>({up,i})).filter(x=>simple(x.up));
const units=D.units.map((u,i)=>({u,i})).filter(x=>FM[x.u.faction]&&!x.u.retired&&x.u.img);
const V=(F,list)=>Army.validate(D,{faction:F,format:'standard',units:list});
const np=r=>r.errors.filter(e=>/no permitida/.test(e));
let a1=0,a2=0;
for(const {up,i} of ups){const names=up.restr.include.unit;const T=up.type;
 const okU=units.filter(x=>names.includes(x.u.name)&&x.u.upgrades&&x.u.upgrades[T]>0);
 const badU=units.filter(x=>!names.includes(x.u.name)&&x.u.upgrades&&x.u.upgrades[T]>0);
 if(okU.length&&a1<CAP){a1++;const x=okU[0];const r=V(FM[x.u.faction],[{id:x.i,upgrades:[i]}]);cnt.A1=(cnt.A1||0)+1;chk('A1 «'+up.name+'» en '+x.u.name+' (lista '+names.join('/')+'): no debe dar «no permitida»: '+JSON.stringify(np(r)).slice(0,100),np(r).length===0)}
 if(badU.length&&a2<CAP){a2++;const x=badU[(i*7)%badU.length];const r=V(FM[x.u.faction],[{id:x.i,upgrades:[i]}]);cnt.A2=(cnt.A2||0)+1;chk('A2 «'+up.name+'» en '+x.u.name+' ∉ ['+names.join('/')+'] debe dar «no permitida»',np(r).length>0)}}
// bullets: mejoras genéricas (sin restr) con bul
const gen=D.upgrades.map((up,i)=>({up,i})).filter(x=>x.up&&!x.up.retired&&!x.up.restr&&x.up.bul&&!/even (?:if|though)|upgrade (?:icon|slot)/i.test(x.up.txt||''));
let nb=0;for(const {up,i} of gen){const T=up.type;const us=units.filter(x=>x.u.upgrades&&x.u.upgrades[T]>0);if(us.length<3)continue;if(nb++>=CAP)break;const F=FM[us[0].u.faction];const same=us.filter(x=>FM[x.u.faction]===F);if(same.length<3)continue;
 const mk=n=>V(F,same.slice(0,n).map(x=>({id:x.i,upgrades:[i]})));const uq=r=>r.errors.filter(e=>/es única|es limitada/.test(e));
 // las unidades se toman distintas; el nombre de unidad no interfiere (cartas con mismo nombre que la mejora son raras)
 if(up.bul===1){cnt.B1=(cnt.B1||0)+1;chk('B1 «'+up.name+'» (•) en 2 unidades debe dar «única»',uq(mk(2)).length>0);cnt.B4=(cnt.B4||0)+1;chk('B4 «'+up.name+'» (•) una copia sin error de única',uq(mk(1)).length===0)}
 else{cnt.B2=(cnt.B2||0)+1;chk('B2 «'+up.name+'» (••) en 3 unidades debe dar «limitada»',uq(mk(3)).length>0);cnt.B3=(cnt.B3||0)+1;chk('B3 «'+up.name+'» (••) 2 copias sin error: '+JSON.stringify(uq(mk(2))).slice(0,100),uq(mk(2)).length===0)}}
// B5/B6: mejoras con restr include.unit y bullet, copias en unidades del mismo nombre
let nb2=0;for(const {up,i} of D.upgrades.map((up,i)=>({up,i})).filter(x=>simple(x.up)&&x.up.bul)){const names=up.restr.include.unit;const okU=units.filter(x=>names.includes(x.u.name)&&x.u.upgrades&&x.u.upgrades[up.type]>0);if(!okU.length)continue;const x=okU[0];const F=FM[x.u.faction];const uq=r=>r.errors.filter(e=>/es única|es limitada/.test(e));
 const mk=n=>V(F,Array.from({length:n},()=>({id:x.i,upgrades:[i]})));if(nb2++>=CAP)break;
 if(up.bul===1){cnt.B5=(cnt.B5||0)+1;chk('B5 «'+up.name+'» (•) en 2 copias de '+x.u.name+' debe dar «única»',uq(mk(2)).length>0)}else{cnt.B6=(cnt.B6||0)+1;chk('B6 «'+up.name+'» (••) en 3 copias debe dar «limitada»',uq(mk(3)).length>0)}}
chk('cobertura A1 '+(cnt.A1||0)+' A2 '+(cnt.A2||0)+' B1 '+(cnt.B1||0),(cnt.A1||0)>=20&&(cnt.A2||0)>=20&&(cnt.B1||0)>=2&&(cnt.B5||0)>=10);
console.log('ORÁCULO 531 (mejoras con restr include.unit y bullets): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,12).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: restr include faction/type/rank/alignment/kw/slot/title/or/aff/override y exclude no mutadas; coincidencia unidad por nombre exacto (data); mejoras con bul y restr (únicas de unidad) no ejercidas; Battle Forces y A224/irreg (excepciones de bullets)');
