// ===== TE: Terror: «Mientras esta unidad no está Engaged, cuando una unidad enemiga a Range 2 y en LOS de esta unidad hace un ataque a distancia contra OTRA unidad aliada, la atacante gana 1 Supresión tras resolverlo» =====
for(const gap of [3,11.9,12.1])for(const mode of ['ranged','melee'])for(const eng of [false,true])for(const nh of [1,2])for(const self of [false,true]){
 let hids=[];const f=mode==='ranged'?rng:melS;
 const r=f({atk:['blank','blank'],def:BL(6),w:{dice:{red:2},kw:[]},pre:(T,X,EN)=>{const ow=T.units[EN].owner;
  if(self){T.units[EN].upgrades=[UP('Terror')];return}
  for(let k=0;k<nh;k++){const id=holder(T,ow,[X,EN].concat(hids),X,gap,'Terror');if(id)hids.push(id)}
  if(eng){const hid=hids[0];const W=ids(T,T.units[X].owner).find(i=>i!==X&&!T.units[i].defeated);const hm=T.units[hid].minis[0];const Wu=T.units[W];Wu.def=D.units.indexOf(bT);Wu.deployed=true;Wu.defeated=false;Wu.minis.forEach((m,j)=>{m.dead=j>0;m.x=hm.x+2*R_SMALL;m.y=hm.y})}}});
 if(!r||!r.sum){V('TERROR','sin resultado');continue}
 const inRange=gap<=12.001;const holders=self?0:(eng?0:nh);const want=mode==='ranged'&&inRange?holders:0;
 // con 2 portadores y uno Engaged: solo el primero está Engaged (el 2º, no) -> se resuelve en el caso eng aparte
 const wantE=want;
 const got=r.atkU.tokens.suppression||0;
 chk('TERROR',got===wantE,'Terror '+mode+' a '+gap+'" portadores '+nh+' Engaged='+eng+' objetivo propio='+self+': esperado '+wantE+' Supresión, motor '+got);
}
// ===== DE: Despair =====
// (a) «Las unidades enemigas Engaged con esta unidad empeoran 1 de sus dados de defensa al defender»
for(const mode of ['melee','thirdNear','ownSide'])for(const dcol of ['red','white'])for(const na of [2,3]){
 const o={atk:Array(na).fill('hit'),def:BL(10),dcol,w:{dice:{red:na},kw:[]},pre:(T,X,EN)=>{const ow=T.units[EN].owner;
  if(mode==='melee')T.units[X].upgrades=[UP('Despair')];
  else{const gap=mode==='thirdNear'?0.4:0;const id=holder(T,mode==='ownSide'?ow:T.units[X].owner,[X,EN],EN,gap,'Despair');if(mode==='ownSide'&&id){T.units[id].def=D.units.indexOf(bE)}}}};
 const r=mode==='melee'?melS(Object.assign(o,{w:{dice:{red:na},kw:[]}})):rng(o);if(!r||!r.sum){V('DESPAIR','sin resultado '+mode);continue}
 const dc=defCols();const nR=dc.filter(c=>c==='red').length,nW=dc.filter(c=>c==='white').length;const down=mode==='melee'&&dcol==='red';
 const wantR=dcol==='red'?(down?na-1:na):0,wantW=dcol==='red'?(down?1:0):na;
 chk('DESPAIR',dc.length===na&&nR===wantR&&nW===wantW,'Despair '+mode+' defensa '+dcol+' '+na+' dados: esperado '+wantR+' rojos/'+wantW+' blancos, motor '+nR+'/'+nW+' ('+dc.join(',')+')');
}
// (b) «Tras un ataque cuerpo a cuerpo de esta unidad, cada OTRA unidad enemiga a Half-Range del defensor gana 1 Supresión»
for(const gap of [2.9,3.1])for(const mode of ['melee','ranged'])for(const side of ['enemy','ally'])for(const tgt of [false,true]){
 let wid=null;const o={atk:['blank','blank'],def:BL(6),w:{dice:{red:2},kw:[]},pre:(T,X,EN)=>{T.units[X].upgrades=[UP('Despair')];const ow=side==='enemy'?T.units[EN].owner:T.units[X].owner;wid=holder(T,ow,[X,EN],EN,gap,'Hope',{above:true})}};
 const r=mode==='melee'?melS(o):rng(o);if(!r||!r.sum||!wid){V('DESPAIR','sin resultado (b)');continue}
 const wantS=mode==='melee'&&side==='enemy'&&gap<=3.001?1:0;const got=r.S.units[wid].tokens.suppression||0;
 chk('DESPAIR',got===wantS,'Despair (b) '+mode+' unidad '+side+' a '+gap+'" del defensor: esperado '+wantS+' Supresión, motor '+got);
 if(mode==='melee')chk('DESPAIR',(r.defU.tokens.suppression||0)===0,'Despair: el defensor no gana Supresión por el efecto (ataque melé)');
}
// ===== ST: Saber Throw: la reserva usa la mitad (redondeando arriba) de los dados del arma Melee elegida y gana sus palabras clave =====
function saber(melee,kw,atkN,defN,pickMel){D.units.length=BASEN;const mw={n:'Lightsaber',rng:'melee',dice:melee,kw:kw||[]};
 const r=shoot({aover:{weapons:[{n:'Unarmed',rng:'melee',dice:{black:1},kw:[]},{n:'W',rng:'1-3',dice:{red:1},kw:[]},mw,{n:'Lightsaber B',rng:'melee',dice:{white:5},kw:['Impact 3']}]},dx:6+2*R_SMALL,atk:Array(12).fill('hit'),def:defN||BL(12),dkw:[],choices:[{mini:0,weapon:4}],
  pre:(T,X)=>{T.units[X].upgrades=[UP('Saber Throw')];T.units[X].xw=[{n:'Thrown Lightsaber',rng:'1-2',dice:{red:1,white:1,black:1},kw:[],upName:'Saber Throw'}]},pick:q=>{if(/Saber Throw/.test((q.data&&q.data.txt)||''))return String(pickMel);return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])}});return r}
for(const melee of [{red:4},{red:3},{black:1},{white:6},{red:1},{black:2},{red:2,black:2}])for(const pm of [2,3]){
 const r=saber(melee,[],12,null,pm);if(!r||!r.roll||!r.roll[0]){V('SABER','sin resultado '+JSON.stringify(melee)+' '+(r&&r.err));continue}
 const src=pm===2?melee:{white:5};const single=Object.keys(src).length===1;const tot=Object.values(src).reduce((a,b)=>a+b,0);
 if(single){const want=Math.ceil(tot/2);chk('SABER','col'&&r.roll[0].col.length===want&&r.roll[0].col.every(c=>c===Object.keys(src)[0]),'Saber Throw arma '+JSON.stringify(src)+': esperado '+want+' dados '+Object.keys(src)[0]+', motor '+r.roll[0].col.join(','))}
 else chk('SABER',r.roll[0].col.length>=Math.ceil(tot/2),'Saber Throw arma mixta '+JSON.stringify(src)+': al menos '+Math.ceil(tot/2)+' dados, motor '+r.roll[0].col.length);
}
// palabras clave heredadas: Pierce 2 del arma Melee elegida cancela 2 bloqueos
for(const [kw,blocks,wantW] of [[['Pierce 2'],2,2],[[],2,0],[['Pierce 1'],2,1]]){const r=saber({red:4},kw,12,['block','block'].concat(BL(10)),2);chk('SABER',r&&wd(r)===wantW,'Saber Throw hereda '+(kw.join(',')||'(sin keywords)')+': esperado '+wantW+' Heridas, motor '+(r&&wd(r)))}
// Impact 3 del arma elegida actúa solo con Armor
{const r=saber({red:4},[],12,BL(12),3);chk('SABER',r&&r.roll[0].col.length===3&&r.roll[0].col.every(c=>c==='white'),'Saber Throw con la segunda arma Melee (5 blancos): 3 dados blancos (motor '+(r&&r.roll[0].col.join(','))+')')}
// ===== BM2: Battlemind se endereza al final de la Activación de SU unidad =====
for(const who of ['self','ally']){let hid=null;const r=rng({atk:['blank'],def:BL(6),w:{dice:{white:2},kw:[]},pre:(T,X,EN)=>{if(who==='self'){T.units[X].upgrades=[UP('Battlemind')];hid=X}else hid=holder(T,T.units[X].owner,[X,EN],X,3,'Battlemind')}});if(!r||!r.S){V('BATTLEMIND','sin resultado ready');continue}
 chk('BATTLEMIND',upxOf(r,hid,'Battlemind')==='x','Battlemind debe quedar agotada tras usarla ('+who+')');
 const e=ap(r.S,{t:'endActivation',p:r.f,uid:r.X});if(e.error){V('BATTLEMIND','endActivation '+e.error);continue}const S2=settle(e.state);
 const rd=!((S2.units[hid].upx||{})['Battlemind']);chk('BATTLEMIND',rd===(who==='self'),'Battlemind '+who+': tras acabar la Activación del ATACANTE, enderezada esperada '+(who==='self')+', motor '+rd)}
// ===== HO: mejoras que otorgan palabras clave: texto de la carta -> palabra clave en la unidad al equiparla =====
function equip(upName,unitName){const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui(unitName),upgrades:[UP(upName)]}],hand:GEN.slice()},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:GEN.slice()}],3);const id=Object.keys(S.units).find(k=>S.units[k].owner===0);return S.units[id]}
for(const [up,kw] of [['Hope','Inspire 1'],['Fear','Demoralize 1'],['Thirst for Power','Vicious 2'],['Force Enhanced Defense','Shielded 1']]){const u=equip(up,'Luke Skywalker');const has=(u.kwAdd||[]).includes(kw)||(D.units[u.def].kw||[]).includes(kw);chk('KWGAIN',has,up+' debe dar «'+kw+'» a la unidad (kwAdd='+JSON.stringify(u.kwAdd||[])+')')}
// Hope = Inspire 1: quita hasta 1 Supresión a una unidad aliada a Range 2 al terminar la Activación
for(const up of ['Hope',null])for(const gap of [5,11.9,12.5]){D.units.length=BASEN;const sc=scene(0,10,{token:0});if(!sc)continue;const {T,X:Xu,EN,f}=sc;T.units[Xu].def=synthA({},{kw:[]});if(up){T.units[Xu].upgrades=[UP(up)];T.units[Xu].kwAdd=(equip(up,'Luke Skywalker').kwAdd||[]).slice()}T.units[Xu].tokens.suppression=2;
 const al=ids(T,f).filter(id=>id!==Xu&&!T.units[id].defeated)[0];const U=T.units[al];U.deployed=true;U.tokens.suppression=2;const lead=T.units[Xu].minis[0];U.minis.forEach((m,j)=>{m.dead=j>0;m.x=lead.x+gap+2*R_SMALL;m.y=lead.y});
 let r=ap(T,{t:'endActivation',p:f,uid:Xu});if(r.error){V('HOPE',r.error);continue}let S=r.state,g=0;while(S.pend&&S.pend[0]&&S.pend[0].eff==='inspire'&&g++<10){const q=S.pend[0];const r2=ap(S,{t:'decide',p:q.p,choice:q.opts.find(o=>o!=='skip')||'skip'});if(r2.error)break;S=r2.state}
 const want=up&&gap<=12.001?1:0;const rem=2-(S.units[al].tokens.suppression||0);chk('HOPE',rem===want,'Hope='+up+' aliada a '+gap+'": esperado quitar '+want+' Supresión, motor '+rem)}
UNVERIFIED.push(
 'Force Absorb sobre la propia unidad portadora («una unidad aliada a Range 1 de esta unidad»): el motor excluye a la defensora que lleva la carta; el texto es ambiguo y no se asume',
 'Force Barrier: el texto permite cancelar «hasta 2 impactos»; el motor ofrece cancelar min(2,impactos) (cancelar menos nunca conviene), y no se prueba con Annul',
 'Annul: tirada de dados rojos de defensa con Supresión voluntaria; la cancelación de cada mejora de Fuerza y el efecto con Inquisitorius Training no se verifican aquí (la tirada usa el mismo guion de dados)',
 'Saber Throw: reparto de colores en armas mixtas (el texto dice «la mitad del total de dados»; el motor redondea por color); solo se verifica en armas de un color y un mínimo en las mixtas',
 'Despair: varias cartas Despair en contacto con el mismo defensor (¿empeora un dado por carta?), y dados que no sean rojos (solo se empeora el rojo, sin definición para otras combinaciones)',
 'Terror: varios portadores a la vez se comprueban con una sola unidad atacante; interacción con Standby y con ataques gratuitos no probada',
 'Despair con contacto de una tercera unidad (no puede atacar a distancia a un Engaged), Force Enhanced Defense (enderezar 1 escudo), Burst Of Speed, Force Agility (Disengage), Force Push/Lift/Choke/Drain/Guidance/Jedi Mind Trick, Tranquility y Clairvoyance quedan cubiertas solo por el oráculo 2 (upgrade_effects)'
);
