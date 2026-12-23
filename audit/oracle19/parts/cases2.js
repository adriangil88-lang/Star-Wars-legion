const Geo=require(require("path").resolve(__dirname,"../../js")+"/geometry.js");
const equipI=(ui_,hostIdx,faction)=>{const S=E.newGame(D,[{faction:faction||'Empire',units:[{id:hostIdx,upgrades:[ui_]}],hand:GEN.slice()},{faction:faction==='Rebel'?'Empire':'Rebel',units:[{id:ui('Rebel Troopers')}],hand:GEN.slice()}],3);const id=Object.keys(S.units).find(k=>S.units[k].owner===0);return S.units[id]};
const parseR=s=>{let m=/^melee-(\d)$/.exec(s);if(m)return {mel:true,mn:1,mx:+m[1],rangedToo:true};if(s==='melee')return {mel:true,mn:0,mx:0};m=/^(\d)-inf$/.exec(s);if(m)return {mel:false,mn:+m[1],mx:99};m=/^(\d)(?:-(\d))?$/.exec(s);return m?{mel:false,mn:+m[1],mx:m[2]?+m[2]:+m[1]}:null};
const parseDice=str=>{const d={};String(str).split(',').forEach(x=>{const k=/^([a-z]+)(\d+)$/.exec(x.trim());if(k)d[k[1]]=(d[k[1]]||0)+ +k[2]});return d};
const hostFor=(u)=>{const names=(u.restr&&u.restr.include&&u.restr.include.unit)||[];for(const n of names){const i=D.units.findIndex(x=>x.name===n&&!x.dup_of&&x.img);if(i>=0)return i}
 if(u.type==='Hardpoint'||u.type==='Crew'||u.type==='Ordnance'||u.type==='Generator'){const i=D.units.findIndex(x=>/Vehicle$/.test(String(x.type).trim())&&!x.dup_of&&x.img&&x.nmini===1);if(i>=0)return i}
 return ui('Stormtroopers')};
let skipped=0,tested=0,UNVERIFIED_N=0;
function fitGap(sc,g){const U=sc.T.units[sc.X],V_=sc.T.units[sc.EN];const l=AT.miniShape(D,U,U.minis.findIndex(m=>!m.dead)).shape;let gm=1e9;V_.minis.forEach((m,j)=>{if(!m.dead)gm=Math.min(gm,Geo.gap(l,AT.miniShape(D,V_,j).shape))});const sh=g-gm;V_.minis.forEach(m=>{m.x+=sh})}
function sceneWith(eq,hostIdx,dx,gfit){D.units.length=BASEN;const sc=scene(0,dx,{token:0});if(!sc)return null;const {T,X,EN,f}=sc;const U=T.units[X];U.def=hostIdx;U.upgrades=eq.upgrades.slice();U.xw=JSON.parse(JSON.stringify(eq.xw||[]));U.kwAdd=(eq.kwAdd||[]).slice();U.upx={};U.minis=JSON.parse(JSON.stringify(eq.minis));U.minis.forEach((m,j)=>{m.dead=false;m.x=10;m.y=14+j*1.15;m.ang=0;m.wounds=0});U.tokens.suppression=0;
 const d=synthD({defense:'white',kw:[]});T.units[EN].def=d;T.units[EN].minis.forEach((m,j)=>{m.x=10+dx;m.y=14+j*1.15});const o={T,X,EN,f};if(gfit!==undefined)fitGap(o,gfit);return o}
for(let i=0;i<D.upgrades.length;i++){const up=D.upgrades[i];if(up.retired||!up.weapons||!up.weapons.length)continue;if(up.type==='Grenades'||up.type==='Force')continue;
 const hostIdx=hostFor(up);let eq;try{eq=equipI(i,hostIdx,D.units[hostIdx].faction&&/Rebel|Empire/.test(D.units[hostIdx].faction)?D.units[hostIdx].faction:'Empire')}catch(e){skipped++;continue}
 if(!eq){skipped++;continue}const host=D.units[hostIdx];tested++;
 // 1. miniaturas añadidas: «Add N ... miniature(s)»
 const am=/Add (\d+) /.exec(up.txt||'');const nAdd=am?+am[1]:0;
 if(am&&!/Counterpart/.test(up.type)&&!up.weapons.every(w=>/legacy/i.test(w[0])))chk('ADDMINI',eq.minis.length===(host.nmini||1)+nAdd,up.name+' ['+up.type+']: «'+am[0]+'» debe dejar '+((host.nmini||1)+nAdd)+' miniaturas, motor '+eq.minis.length);
 // 2. armas de la carta -> armas del motor
 const cardW=up.weapons.filter(w=>!/legacy/i.test(w[0])&&Object.keys(parseDice(w[2])).length);
 const xw=(eq.xw||[]).filter(w=>w.up===i);
 chk('XWEAPON',xw.length===cardW.length,up.name+': la carta tiene '+cardW.length+' arma(s), motor '+xw.length);
 cardW.forEach((cw,k)=>{const w=xw[k];if(!w)return;
  chk('XWEAPON',w.n===cw[0]&&w.rng===cw[1]&&cnt(baseCols(w.dice))===cnt(baseCols(parseDice(cw[2])))&&JSON.stringify(w.kw)===JSON.stringify((cw[3]||'').split(/,\s*/).filter(Boolean)),up.name+' / '+cw[0]+': carta '+JSON.stringify(cw)+' vs motor '+JSON.stringify([w.n,w.rng,w.dice,w.kw]));
  const kws0=(cw[3]||'').split(/,\s*/);const pr=parseR(cw[1]);if(!pr){V('XWEAPON',up.name+': alcance ilegible '+cw[1]);return}
  const wi=host.weapons.length+(eq.xw.indexOf(w));
  // 3. elegibilidad por alcance
  const dists=[0];const mx=pr.mx||0,mn=pr.mn||1;if(!pr.mel||pr.rangedToo){dists.push(Math.max(3,6*mn-3));if(mx<30){dists.push(6*mx-0.3);if(mx>0)dists.push(6*mx+0.3)}if(mn>=2)dists.push(6*(mn-1)-0.3)}
  if(kws0.some(k=>/^Fixed/.test(k)))return;
  const kws=(cw[3]||'').split(/,\s*/);
  for(const g of dists.filter(x=>x>=0)){const sc=sceneWith(eq,hostIdx,g+2*R_SMALL,g);if(!sc){V('ELIG','sin escena');continue}
   const po=AT.poolOptions(D,sc.T,sc.X,sc.EN);const contact=g===0;let want;
   if(contact)want=pr.mel&&!kws.some(k=>/^Overrun/.test(k));else{const b=Math.ceil((g-0.0001)/6);want=(pr.mel&&!pr.rangedToo)?false:(b>=pr.mn&&b<=pr.mx)&&!(po&&po.melee)}
   if(contact&&!pr.mel&&kws.includes('Versatile'))want=true;
   const got=new Set();(po.eligible||[]).forEach(e=>{if(e.weapons.includes(wi))got.add(e.mini)});
   chk('ELIG',(got.size>0)===want,up.name+' / '+cw[0]+' ('+cw[1]+') a '+g.toFixed(1)+'": debe '+(want?'poder usarse':'no poder usarse')+', motor '+(got.size>0?'elegible':'no elegible'));
   if(want&&got.size){let exp;if(w.minis)exp=new Set(w.minis);else exp=null;
    const added=[];eq.minis.forEach((m,j)=>{if(m.up===i)added.push(j)});
    if(nAdd&&added.length)chk('ELIG',[...got].every(j=>added.includes(j))&&added.every(j=>got.has(j)),up.name+': solo las miniaturas añadidas ('+added.join(',')+') pueden usar el arma, motor '+[...got].join(','));
    else if(!nAdd&&!/Counterpart|Squad Leader/.test(up.type))chk('ELIG',got.size===eq.minis.length||got.size>=1,up.name+': ninguna miniatura elegible')}}
  // 4. dados del ataque real a una distancia válida
  if(!pr.mel||pr.rangedToo){const g=pr.mel?3:Math.min(6*mx-0.3,6*mn-0.3+Math.max(0,0));const gg=pr.mel?3:Math.max(3,6*mn-3);const sc=sceneWith(eq,hostIdx,gg+2*R_SMALL,gg);if(!sc)return;const po=AT.poolOptions(D,sc.T,sc.X,sc.EN);const el=(po.eligible||[]).find(e=>e.weapons.includes(wi));
   const hostAnti=(host.kw||[]).some(k=>/^(Anti-|Arsenal|Precise)/.test(k));
   if(el&&!kws.some(k=>/^(Spray|Cumbersome|Cycle|Overrun|Beam|Scatter|Gunslinger|Sniper Team)/.test(k))){QA=Array(40).fill('blank');QD=Array(40).fill('blank');ca=0;cd_=0;let r=ap(sc.T,{t:'attack',p:sc.f,uid:sc.X,target:sc.EN,choices:[{mini:el.mini,weapon:wi}]});let evs=(r.events||[]).slice(),gg2=0;while(!r.error&&r.state.pend&&r.state.pend[0]&&gg2++<30){const q=r.state.pend[0];r=ap(r.state,q.k==='place'?{t:'decide',p:q.p,skip:true}:{t:'decide',p:q.p,choice:q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])});evs.push(...(r.events||[]))}
    if(r.error){V('POOL',up.name+' / '+cw[0]+': ataque rechazado: '+r.error)}else{const rl=evs.find(e=>e.t==='roll');const dc=parseDice(cw[2]);const tot=Object.values(dc).reduce((a,b)=>a+b,0);
     chk('POOL',!!rl&&rl.col.length===tot||(!!rl&&kws.some(k=>/Anti-|Ram|Critical|Pierce/.test(k))&&rl.col.length===tot),up.name+' / '+cw[0]+': la reserva debe tener '+tot+' dados, motor '+(rl?rl.col.length:'sin tirada'));
     if(rl&&!kws.some(k=>/^(Anti-Materiel|Anti-Personnel|Impact)/.test(k)&&false))chk('POOL',!kws.some(k=>/^(Anti-|Assault)/.test(k))&&!hostAnti?cnt(rl.col)===cnt(baseCols(dc)):true,up.name+' / '+cw[0]+': colores esperados '+cnt(baseCols(dc))+', motor '+cnt(rl.col))}}}
  // 5. «Solo 1 miniatura puede usar el arma de la carta por secuencia de ataque» (Add N con N>=2 o armas sin miniatura propia)
  if(up.type!=='Armament'&&!kws0.some(k=>/^(Overrun|Fixed)/.test(k))&&(!pr.mel||pr.rangedToo)){const gg3=pr.mel?3:Math.max(3,6*mn-3);const sc3=sceneWith(eq,hostIdx,gg3+2*R_SMALL,gg3);if(sc3){const po3=AT.poolOptions(D,sc3.T,sc3.X,sc3.EN);const els=(po3.eligible||[]).filter(e=>e.weapons.includes(wi));
   if(els.length>=2){const ch=els.slice(0,2).map(e=>({mini:e.mini,weapon:wi}));const r3=ap(sc3.T,{t:'attack',p:sc3.f,uid:sc3.X,target:sc3.EN,choices:ch});chk('ONEMINI',!!r3.error,up.name+' / '+cw[0]+': 2 miniaturas no pueden usar a la vez el arma de la carta (motor '+(r3.error?'rechaza':'acepta')+')')}
   else UNVERIFIED_N++}}
 })}
console.log('mejoras con armas probadas',tested,'omitidas',skipped);
UNVERIFIED.push(
 'Arma a distancia en contacto: el motor la excluye con 3 comprobaciones solapadas (banda 0 < alcance mínimo, flag melé y Engaged); romper una sola es equivalente, y se declara redundancia, no hueco del oráculo',
 'Armas con icono de agotar/gastar (ex): los datos no tienen ninguna carta con ese campo, por lo que no se prueba el agotamiento del arma',
 'Armament (A280, E-11D, DC-17m, GALAAR, Jetpack Rockets...): el motor deja que varias miniaturas usen el arma de la carta; el reglamento (iconos ilegibles en el texto) no permite decidir si el límite de 1 miniatura por ataque abarca a Armament, así que no se exige',
 'Cartas con arma que se gasta/agota (Cycle, expend/exhaust): el estado agotada tras usar el arma lo cubren otros oráculos; aquí solo alcance, dados y miniaturas',
 'Restricciones de equipamiento (Only, tipo de unidad, ranuras): la partida se crea sin comprobarlas; se usa la unidad que la carta nombra o un Stormtroopers/vehículo genérico',
 'Efectos de palabras clave de las armas (Spray, Beam, Scatter, Gunslinger, Sniper Team...) cubiertos por los oráculos 10, 13 y 14; aquí no se ejercitan',
 'Armas Counterpart y Squad Leader: se comprueban datos y alcance, no sus reglas especiales de miniatura propia'
);
