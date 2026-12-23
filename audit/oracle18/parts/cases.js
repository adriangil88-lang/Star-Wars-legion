const BL=n=>Array(n).fill("blank");
const UP=n=>{const i=D.upgrades.findIndex(u=>u.name===n);if(i<0)throw new Error('sin mejora '+n);return i};
const BASE_I=D.units.indexOf(bE);
// coloca una unidad (de la lista 'owner') con la mejora 'upName' con su miniatura 0 a 'gap' pulgadas (borde a borde) de la última miniatura de 'ref'
function holder(T,owner,not,ref,gap,upName,o){o=o||{};const id=ids(T,owner).find(i=>!not.includes(i)&&!T.units[i].defeated&&!T.units[i].order)||ids(T,owner).find(i=>!not.includes(i)&&!T.units[i].defeated);if(!id)return null;const U=T.units[id];U.def=BASE_I;U.deployed=true;U.defeated=false;U.upgrades=[UP(upName)];U.upx={};U.tokens=Object.assign({},U.tokens,{suppression:0});
 const rm=T.units[ref].minis.filter(m=>!m.dead);const last=rm[rm.length-1];U.minis.forEach((m,j)=>{m.dead=j>0;m.old=j>0;m.x=last.x+(o.dxx||0);m.y=o.above?rm[0].y-2*R_SMALL-gap:last.y+2*R_SMALL+gap;if(o.above)m.x=rm[0].x;m.ang=0});if(o.exh)U.upx[upName]='x';return id}
const upxOf=(r,id,n)=>(r.S.units[id].upx||{})[n];
const pickTxt=(re,val)=>q=>{if(re.test((q.data&&q.data.txt)||''))return typeof val==='function'?val(q):val;return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])};
const UPG={white:'black',black:'red',red:'red'};
function expectUp(cols,n){const c=cols.slice();let k=n;for(const from of ['black','white']){for(let i=0;i<c.length&&k>0;i++)if(c[i]===from){c[i]=UPG[from];k--}}return c}
const cnt=(a)=>{const m={};a.forEach(x=>m[x]=(m[x]||0)+1);return JSON.stringify(Object.keys(m).sort().map(k=>k+m[k]))};
function equip(upName,unitName){const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui(unitName||'Luke Skywalker'),upgrades:[UP(upName)]}],hand:GEN.slice()},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:GEN.slice()}],3);const id=Object.keys(S.units).find(k=>S.units[k].owner===0);return S.units[id]}
const baseCols=pool=>{const b=[];['red','black','white'].forEach(k=>{for(let i=0;i<(pool[k]||0);i++)b.push(k)});return b};
// ===== UCP Up Close and Personal: «Al hacer un ataque a distancia contra una unidad enemiga a Range 2, tras resolverlo, gana 1 Dodge» =====
for(const up of [true,false])for(const gap of [5,11.9,12.1])for(const mode of ['ranged','melee']){
 const o={atk:['hit'],def:BL(6),w:{dice:{red:1},kw:[],rng:mode==='ranged'?'1-4':'melee'},pre:(T,X)=>{if(up)T.units[X].upgrades=[UP('Up Close and Personal')]}};
 const r=mode==='ranged'?rng(Object.assign(o,{dx:gap+2*R_SMALL})):melS(o);if(!r||!r.sum){V('UCP','sin resultado '+mode+' '+gap);continue}
 const want=up&&mode==='ranged'&&gap<=12.001?1:0;chk('UCP',(r.atkU.tokens.dodge||0)===want,'Up Close and Personal='+up+' '+mode+' a '+gap+'": esperado '+want+' Dodge, motor '+(r.atkU.tokens.dodge||0))}
// ===== TEN Tenacity: ataque melé con Herida/miniatura derrotada: puede añadir 1 dado rojo =====
for(const up of [true,false])for(const st of ['none','wounded','dead'])for(const mode of ['melee','ranged'])for(const ch of ['add','no']){
 const f=mode==='melee'?melS:rng;const r=f({atk:BL(8),def:BL(6),keep:true,w:{dice:{white:2},kw:[]},pick:pickTxt(/Tenacity/,ch),pre:(T,X)=>{if(up)T.units[X].upgrades=[UP('Tenacity')];const ms=T.units[X].minis;if(st==='wounded')ms[0].wounds=1;if(st==='dead')ms[ms.length-1].dead=true}});
 if(!r||!r.roll||!r.roll[0]){V('TENACITY','sin resultado');continue}
 const can=up&&mode==='melee'&&st!=='none';const nm_=mode==='ranged'?r.atkU.minis.filter(m=>!m.dead).length:1;const want=(mode==='ranged'?baseCols({white:2*nm_}):baseCols({white:2})).concat(can&&ch==='add'?['red']:[]);
 // el arma melé usa 'melS' con red:3 por defecto; el pool se fija con w.dice
 chk('TENACITY',cnt(r.roll[0].col)===cnt(want),'Tenacity='+up+' '+mode+' estado '+st+' elección '+ch+': esperado '+cnt(want)+', motor '+cnt(r.roll[0].col))}
// ===== DUCK Duck And Cover: defendiendo contra un ataque a distancia puede ganar 1 Supresión =====
for(const mode of ['ranged','melee'])for(const up of [true,false]){const out={};for(const ch of ['sup','no']){const f=mode==='ranged'?rng:melS;const r=f({atk:['hit','hit'],def:BL(6),w:{dice:{red:2},kw:[]},pick:pickTxt(/Duck And Cover/,ch),pre:(T,X,EN)=>{if(up)T.units[EN].upgrades=[UP('Duck And Cover')]}});out[ch]=r&&r.defU?(r.defU.tokens.suppression||0):-9}
 const diff=out.sup-out.no;const want=up&&mode==='ranged'?1:0;chk('DUCK',diff===want,'Duck And Cover='+up+' '+mode+': diferencia de Supresión esperada '+want+', motor '+diff)}
// ===== SUP Superior Equipment: al defender contra un ataque a distancia mejora 2 dados de defensa (blanco->rojo) =====
for(const mode of ['ranged','melee'])for(const dcol of ['white','red'])for(const na of [1,2,3])for(const up of [true,false]){
 const o={atk:Array(na).fill('hit'),def:BL(10),dcol,w:{dice:{red:na},kw:[]},pre:(T,X,EN)=>{if(up)T.units[EN].upgrades=[UP('Superior Equipment')]}};const r=mode==='ranged'?rng(o):melS(o);if(!r||!r.sum){V('SUPEQ','sin resultado');continue}
 const dc=defCols();const nR=dc.filter(c=>c==='red').length;let wantR=dcol==='red'?na:0;if(up&&mode==='ranged'&&dcol==='white')wantR=Math.min(2,na);
 chk('SUPEQ',dc.length===na&&nR===wantR,'Superior Equipment='+up+' '+mode+' defensa '+dcol+' '+na+' dados: esperado '+wantR+' rojos, motor '+nR+' ('+dc.join(',')+')')}
// ===== CA Combat Armor: la Defensa pasa a roja y pierde Surge: block =====
for(const nm of ['Combat Armor (Empire)','Combat Armor (Rebel)']){const u=equip(nm);chk('ARMOR',u.defCol==='red'&&!!u.noSurgeDef,nm+': defCol='+u.defCol+' noSurgeDef='+u.noSurgeDef+' (esperado red/true)')}
for(const up of [true,false]){const r=rng({atk:['hit','hit'],def:['surge','surge'].concat(BL(8)),dcol:'white',dover:{surge_def:'block'},w:{dice:{red:2},kw:[]},pre:(T,X,EN)=>{if(up){const e=equip('Combat Armor (Empire)');Object.assign(T.units[EN],{upgrades:e.upgrades.slice(),defCol:e.defCol,noSurgeDef:e.noSurgeDef})}}});if(!r||!r.sum){V('ARMOR','sin resultado');continue}
 const dc=defCols();chk('ARMOR',dc.every(c=>c===(up?'red':'white')),'Combat Armor='+up+': dados de defensa '+dc.join(',')+' (esperado todos '+(up?'rojos':'blancos')+')');chk('ARMOR',wd(r)===(up?2:0),'Combat Armor='+up+': con Surge: block de la unidad, esperado '+(up?2:0)+' Heridas (sin Surge: block la armadura), motor '+wd(r))}
// ===== FC Fire Control: otra unidad aliada a Range 1 que ataca a distancia a un enemigo en LOS de esta unidad mejora 2 dados de ataque =====
for(const pool of [{white:3},{black:2},{red:3},{white:1,black:1}])for(const gap of [5.9,6.1])for(const mode of ['ranged','melee'])for(const side of ['ally','foe']){
 const n=Object.values(pool).reduce((a,b)=>a+b,0);const o={atk:BL(n),def:BL(10),w:{dice:pool,kw:[]},pre:(T,X,EN)=>{holder(T,side==='ally'?T.units[X].owner:T.units[EN].owner,[X,EN],X,gap,'Fire Control')}};
 const r=mode==='ranged'?rng(o):melS(o);if(!r||!r.roll||!r.roll[0]){V('FIRECTL','sin resultado');continue}
 const base=baseCols(pool);const up=side==='ally'&&mode==='ranged'&&gap<=6.001;const want=up?expectUp(base,2):base;
 chk('FIRECTL',cnt(r.roll[0].col)===cnt(want),'Fire Control '+side+' '+mode+' a '+gap+'" pool '+JSON.stringify(pool)+': esperado '+cnt(want)+', motor '+cnt(r.roll[0].col))}
// ===== RH Reluctant Hero: 1 de sus reservas gana Critical X por cada Supresión =====
for(const s of [0,1,2])for(const up of [true,false])for(const ns of [1,3]){
 const r=rng({atk:Array(3).fill('surge'),def:BL(10),w:{dice:{red:3},kw:[]},pre:(T,X)=>{if(up)T.units[X].upgrades=[UP('Reluctant Hero')];T.units[X].tokens.suppression=s}});if(!r||!r.sum){V('HERO','sin resultado s='+s+(r&&r.err?' '+r.err:''));continue}
 const want=up?Math.min(s,3):0;chk('HERO',wd(r)===want,'Reluctant Hero='+up+' con '+s+' Supresión y 3 Surge: esperado '+want+' críticos, motor '+wd(r));break}
// ===== ST Offensive/Defensive Stance =====
for(const nm of ['Offensive Stance','Defensive Stance',null]){const sc=scene(0,10,{token:0,pre:(T,X)=>{if(nm)T.units[X].upgrades=[UP(nm)]}});if(!sc){V('STANCE','sin escena');continue}
 const ra=ap(sc.T,{t:'aim',p:sc.f,uid:sc.X});const rd=ap(sc.T,{t:'dodge',p:sc.f,uid:sc.X});if(ra.error||rd.error){V('STANCE','acción '+(ra.error||rd.error));continue}
 const wA=nm==='Offensive Stance'?2:1,wD=nm==='Defensive Stance'?2:1;
 chk('STANCE',ra.state.units[sc.X].tokens.aim===wA,(nm||'sin carta')+': Aim esperado '+wA+', motor '+ra.state.units[sc.X].tokens.aim);chk('STANCE',rd.state.units[sc.X].tokens.dodge===wD,(nm||'sin carta')+': Dodge esperado '+wD+', motor '+rd.state.units[sc.X].tokens.dodge)}
for(const nm of ['Offensive Stance',null]){const r=rng({atk:['hit','hit'],def:BL(6),w:{dice:{red:2},kw:[]},pick:q=>q.opts&&/^\d+$/.test(q.opts[0])?String(Math.max(...q.opts.map(Number))):(q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])),pre:(T,X,EN)=>{T.units[EN].tokens.dodge=2;if(nm)T.units[EN].upgrades=[UP(nm)]}});if(!r||!r.sum){V('STANCE','sin resultado');continue}
 chk('STANCE',wd(r)===(nm?2:0),'Offensive Stance no puede gastar Dodge al defender: esperado '+(nm?2:0)+' Heridas, motor '+wd(r))}
for(const nm of ['Defensive Stance',null]){const r=rng({atk:BL(6),aim:2,spend:2,def:BL(6),w:{dice:{red:6},kw:[]},pre:(T,X)=>{if(nm)T.units[X].upgrades=[UP(nm)]}});if(!r||r.err||!r.sum){V('STANCE','sin resultado aim '+(r&&r.err));continue}
 chk('STANCE',(r.atkU.tokens.aim||0)===(nm?2:0),'Defensive Stance no puede gastar Aim al atacar: Aim restante esperado '+(nm?2:0)+', motor '+(r.atkU.tokens.aim||0))}
// ===== ITF Into The Fray: cuando una unidad enemiga empieza su Activación a Range 1 de esta unidad, esta puede ganar 1 Surge =====
for(const gap of [5.9,6.1])for(const side of ['foe','friend']){let hid=null;const sc=scene(0,10,{token:0,pre:(T,X,EN)=>{hid=holder(T,side==='foe'?T.units[EN].owner:T.units[X].owner,[X,EN],X,gap,'Into The Fray',{above:true})}});if(!sc||!hid){V('FRAY','sin escena');continue}
 const got=sc.T.units[hid].tokens.surge||0;const want=side==='foe'&&gap<=6.001?1:0;chk('FRAY',got===want,'Into The Fray '+side+' a '+gap+'": esperado '+want+' Surge, motor '+got)}
// ===== SO Strict Orders: al empezar el Rally de una unidad aliada con Orden boca arriba puede quitar 1 Supresión en lugar de tirar dados =====
for(const side of ['ally','foe'])for(const s of [0,2]){let hid=null;const sc=scene(0,10,{token:0,noAct:true,pre:(T,X,EN)=>{T.units[X].tokens.suppression=s;hid=holder(T,side==='ally'?T.units[X].owner:T.units[EN].owner,[X,EN],X,20,'Strict Orders')}});if(!sc||!hid){V('STRICT','sin escena');continue}
 const r=ap(sc.T,{t:'activate',p:sc.f,uid:sc.X});if(r.error){V('STRICT',r.error);continue}const q=(r.state.pend||[]).find(x=>x.data&&x.data.up==='Strict Orders');const want=side==='ally'&&s>0;
 chk('STRICT',!!q===want,'Strict Orders '+side+' con '+s+' Supresión: '+(want?'debe ofrecerse':'no debe ofrecerse')+', motor '+(q?'la ofrece':'no la ofrece'));
 if(q&&want){const r2=ap(r.state,{t:'decide',p:q.p,choice:'strict'});if(!r2.error){const S2=settle(r2.state);chk('STRICT',(S2.units[sc.X].tokens.suppression||0)===s-1,'Strict Orders: tras elegirla esperado '+(s-1)+' Supresión, motor '+(S2.units[sc.X].tokens.suppression||0))}}}
// ===== KW: mejoras que otorgan palabras clave al equiparlas =====
for(const [up,kws] of [['Situational Awareness',['Outmaneuver']],['Overwatch',['Sentinel']],['Underworld Connections',['Allies of Convenience']],['Lead by Example',['Inspire 2']],['Environmental Gear',['Unhindered']],['Targeting Scopes',['Precise 1']],['Grappling Hooks',['Expert Climber']],['Recon Intel',['Scout 1']],['Forest Dwellers',['Scout 1']],['Deadeye',['Target 1','Sharpshooter 1']],['Seek and Destroy',['Demoralize 1','Marksman','Target 1']],['Jedi Consular',['Steady']],['Strong in the Force',['Independent: Aim or Dodge']],['Jedi Training, Peacekeeping Mission',['Prepared Position','Reliable 2','Sentinel']],['Academy Trained',['Exemplar','Inspire 1']],['Proven Tactician',['Exemplar']],['War Party Leader',['Inspire 1']],['Platoon Commander',['Sharpshooter 1']],['Jedi Guardian (Doctrine)',['Charge']],['Tip of the Spear',['Tactical 1']],['Frontline Commander',['Indomitable','Spur','Tactical 1']],['General of the Republic',['Inspire 1']]]){
 const u=equip(up);const has=k=>(u.kwAdd||[]).some(x=>x===k||x.startsWith(k))||(D.units[u.def].kw||[]).some(x=>x===k);for(const k of kws)chk('KWGAIN',has(k),up+' debe dar «'+k+'» (kwAdd='+JSON.stringify(u.kwAdd||[])+')')}
// ===== GR Granadas: arma de la carta (dados y keywords del texto), alcance, solo 1 miniatura por ataque y se gasta al usarla =====
const GREN=['Sonic Imploders','Impact Grenades','Concussion Grenades','EMP "Droid Poppers"','Fragmentation Grenades','Thermal Detonator','Jetpack Rockets','Gas Grenades'];
function gren(upName,dist,o){o=o||{};D.units.length=BASEN;const e=equip(upName,'Rebel Troopers');const card=D.upgrades[UP(upName)];
 const r=shoot(Object.assign({keep:true,dx:dist+2*R_SMALL,atk:o.atk||BL(8),def:BL(12),choices:o.choices||[{mini:0,weapon:2}],w:{dice:{red:1},kw:[]},pre:(T,X)=>{T.units[X].upgrades=e.upgrades.slice();T.units[X].xw=JSON.parse(JSON.stringify(e.xw||[]));T.units[X].kwAdd=(e.kwAdd||[]).slice();if(o.pre)o.pre(T,X)}},o.extra||{}));return {r,card,e}}
for(const nm of GREN){const base=gren(nm,3);const w0=base.card.weapons&&base.card.weapons[0];if(!w0){V('GRENADE',nm+' sin arma en la carta');continue}
 const m=/^(melee-)?(\d)(?:-(\d))?$/.exec(w0[1]);const mel=!!m[1],mn=mel?0:+m[2],mx=mel?+m[2]:(m[3]?+m[3]:+m[2]);const dice={};w0[2].split(',').forEach(x=>{const k=/^([a-z]+)(\d+)$/.exec(x);if(k)dice[k[1]]=+k[2]});
 const eligible=(g)=>{const b=g<=0.2?0:Math.ceil((g-0.0001)/6);return b>=mn&&b<=mx&&(b>=1||mel)};
 for(const g of [3,mn>=2?6*(mn-1)-0.3:null,6*mx-0.3,6*mx+0.3].filter(x=>x!==null&&x>0)){const {r}=gren(nm,g);const ok=!!(r&&r.roll&&r.roll[0]);const want=eligible(g);
  chk('GRENADE',ok===want,nm+' ('+w0[1]+') a '+g+'": debe '+(want?'poder usarse':'no poder usarse')+', motor '+(ok?'la usa':'la rechaza ('+(r&&r.err)+')'));
  if(ok&&want){chk('GRENADE',cnt(r.roll[0].col)===cnt(baseCols(dice)),nm+': dados esperados '+cnt(baseCols(dice))+', motor '+cnt(r.roll[0].col))}}
 const two=gren(nm,3,{choices:[{mini:0,weapon:2},{mini:1,weapon:2}]});chk('GRENADE',!!(two.r&&two.r.err),nm+': solo 1 miniatura puede usar el arma de la carta por ataque (motor '+(two.r&&two.r.err?'rechaza':'acepta')+')')}
// Fragmentation Grenades: mientras el arma está en la reserva la unidad gana Surge: crit
{const a=gren('Fragmentation Grenades',3,{atk:['surge']});chk('GRENADE',a.r&&wd(a.r)===1&&a.r.sum.crits===1,'Frag Grenade: un Surge se convierte en crítico (Heridas '+(a.r&&wd(a.r))+', críticos '+(a.r&&a.r.sum.crits)+')');
 const b=gren('Fragmentation Grenades',3,{atk:['surge'],choices:[{mini:0,weapon:1}]});chk('GRENADE',b.r&&wd(b.r)===0,'Frag Grenade fuera de la reserva: el Surge no convierte (Heridas '+(b.r&&wd(b.r))+')')}
// Sonic Imploder (Suppressive): el defensor gana Supresión aunque no haya impactos
{const a=gren('Sonic Imploders',3,{atk:['hit']}),b=gren('Concussion Grenades',3,{atk:['hit']});chk('GRENADE',a.r&&(a.r.defU.tokens.suppression||0)===2,'Sonic Imploder (Suppressive): el defensor gana 1 Supresión adicional: esperado 2, motor '+(a.r&&a.r.defU.tokens.suppression));chk('GRENADE',b.r&&(b.r.defU.tokens.suppression||0)===1,'Concussion (sin Suppressive): esperado 1 Supresión, motor '+(b.r&&b.r.defU.tokens.suppression))}
UNVERIFIED.push(
 'Offensive Stance: la mutación de maxD (tope de Dodge gastable) es equivalente porque maxAll ya bloquea el gasto; se declara redundancia del motor, no hueco del oráculo',
 'Hit the Dirt, Dug In: la Cobertura roja requiere terreno y misión (oráculos 5 y 7 cubren la Cobertura base); aquí no se prueba el gasto de la carta',
 'Endurance, Vigilance, Go for Broke, Defend in Depth: se resuelven en la Fase Final (Quitar fichas); el flujo de la Fase Final lo cubre el oráculo 3, pero estas cartas no se ejercitan',
 'Stuck In, Mission Objective, Strike Team Leader, Logistical Prowess, Secret Ingredients y el resto de Training de personaje: dependen de misión o de fichas sobre la carta',
 'Offensive/Defensive Stance: no se prueba voltear la carta al inicio de la Activación ni la restricción de «Force upgrade icons» al equipar',
 'Superior Equipment: la restricción Non-Commander, Non-Operative se aplica al equipar y no se prueba aquí',
 'Granadas: la carta no indica que se gasten (los datos no registran icono de agotar/gastar), por lo que no se exige gastarlas; si el reglamento oficial las gasta, falta implementarlo',
 'Cargas de Grenades y Gear de armadura de personaje (Beskar, Saxon, Sabine...): armas de un solo uso y escudos; solo se prueban Combat Armor y las mejoras por palabra clave'
);
