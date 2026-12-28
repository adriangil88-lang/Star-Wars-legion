// ORÁCULO 548: opciones del Casualty Check y traducción Register→ejército (Tours.casualtyCheck opts / Tours.armyEntries) de Tours of Duty.
// A) casualtyCheck: medevac (sin Casualty Check), noCas (SURGE no baja: +2 Exp y Setback), Resilient (con 2+ dados puede relanzar 1 dado negro: se relanza un SURGE), Dedicated to the Cause (hasta 2), War Weary (D.tours.arc_effects: «puedes añadir 1 dado negro; si no, debes relanzar los resultados en blanco»). Esperado: dados finales calculados aquí con una secuencia de valores conocida.
// B) armyEntries: cada Commendation «Gana X [y Y].» de data.tours.commendations/high_commendations produce exactamente esas palabras clave en tours.kw; Battle-Fatigue N → tours.fatigue=N; Battle-Shaken → shaken; ranuras de Advanced Drill/Forward Patrol/Extra Equipment/Flexible Response; Flexible Response X = ranuras Personnel impresas + 1; Self-Sufficient: Independent X+1 si ya lo tenía.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs'),vm=require('vm');
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const ctx=vm.createContext({Army,console});ctx.root=ctx;vm.runInContext(fs.readFileSync(J+'tours.js','utf8'),ctx);const T=ctx.Tours;
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||17)===0)ok=!ok;if(!ok)viol.push(m)};const tick=k=>cnt[k]=(cnt[k]||0)+1;
const V={crit:0.05,hit:0.2,surge:0.55,blank:0.8};const FA=['crit','hit','surge','blank'];
const seq=a=>{let i=0;return()=>i<a.length?V[a[i++]]:V.hit};
const uid=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Corps'&&!u.retired&&!u.old&&u.dup_of==null&&!(u.bul>=1)&&u.img&&/Trooper$/.test(String(u.type).trim()));
const cmd=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&!u.retired&&!u.old&&u.dup_of==null&&!(u.bul>=1)&&u.img);
const mk=(nsb,comm,high,sbs)=>{const Rg=T.newRegister('t','REBEL');Rg.cp=99999;Rg.arc={name:'',agendas:[]};const p=T.addUnit(D,Rg,cmd,'P',{}).dossier;const c=T.addUnit(D,Rg,uid,'',{}).dossier;c.setbacks=sbs?sbs.slice():Array.from({length:nsb},(_,i)=>'Estado'+i);c.comm=comm||[];c.highComm=high||null;return{Rg,p,c}};
const combos=n=>{let c=[[]];for(let k=0;k<n;k++){const nx=[];for(const x of c)for(const f of FA)nx.push(x.concat(f));c=nx}return c};
// A) opciones
for(const dice of combos(2)){const extras=['blank','hit','surge'];
 // Resilient (hi=1) y Dedicated (hi=2) con 2 dados (2 Setbacks)
 for(const [lbl,comm,high,k0] of [['Resilient',['Resilient'],null,1],['Dedicated',[],'Dedicated to the Cause',2]]){const {Rg,c}=mk(2,comm,high);const seqv=dice.concat(extras);const o=T.casualtyCheck(D,Rg,c.id,seq(seqv),{});tick('A');
  const exp=dice.slice();const ex=extras.slice();let k=k0;for(let i=0;i<exp.length&&k>0;i++)if(exp[i]==='surge'){exp[i]=ex.shift();k--}
  chk('A '+lbl+' '+dice.join('/')+': dados finales '+exp.join('/')+' (motor '+(o&&o.dice.join('/'))+')',o&&o.dice.join()===exp.join())}
 // con 1 solo dado (1 Setback): Resilient/Dedicated no actúan
 {const d1=[dice[0]];const {Rg,c}=mk(1,['Resilient'],null);const o=T.casualtyCheck(D,Rg,c.id,seq(d1.concat(extras)),{});tick('A');chk('A Resilient con 1 dado ('+d1[0]+') no relanza',o.dice.join()===d1.join())}
 // War Weary: reroll de blancos
 {const {Rg,c}=mk(0,[],null,['Story Arc Setback: War Weary','Estado']);const o=T.casualtyCheck(D,Rg,c.id,seq(dice.concat(extras)),{});tick('A');const exp=dice.slice();const ex=extras.slice();for(let i=0;i<exp.length;i++)if(exp[i]==='blank')exp[i]=ex.shift();
  chk('A War Weary reroll '+dice.join('/')+': '+exp.join('/')+' (motor '+(o&&o.dice.join('/'))+')',o&&o.dice.join()===exp.join())}
 // War Weary: añadir 1 dado
 {const {Rg,c}=mk(0,[],null,['Story Arc Setback: War Weary','Estado']);const o=T.casualtyCheck(D,Rg,c.id,seq(dice.concat(['crit'])),{ww:'add'});tick('A');chk('A War Weary add '+dice.join('/')+': +1 dado (crit)',o&&o.dice.length===3&&o.dice[2]==='crit'&&o.dice.slice(0,2).join()===dice.join())}}
// medevac / noCas
for(const dice of combos(1)){{const {Rg,c}=mk(0);const o=T.casualtyCheck(D,Rg,c.id,seq(dice),{medevac:true});tick('A');chk('A medevac '+dice[0]+': sin cambios, resultado medevac, Dossier intacto',o.result==='medevac'&&Rg.dossiers.includes(c)&&c.xp===0&&c.setbacks.length===0)}
 {const {Rg,c}=mk(0);const o=T.casualtyCheck(D,Rg,c.id,seq(dice.concat(['hit'])),{noCas:true});tick('A');const sur=dice[0]==='surge';chk('A noCas '+dice[0]+': '+(sur?'SURGE no baja: +2 Exp y Setback':'resultado normal'),sur?(o.result==='setback+2xp'&&Rg.dossiers.includes(c)&&c.xp===2):Rg.dossiers.includes(c))}}
// B) comendaciones → palabras clave
const split=s=>s.split(/\s+y\s+/).map(x=>x.trim());
for(const [list,high] of [[D.tours.commendations,false],[D.tours.high_commendations,true]])for(const c of list){const m=/^Gana ([^.]+)\./.exec(c.effect);if(!m||/ranura|Independent/i.test(c.effect))continue;const exp=split(m[1]);
 const {Rg,c:dd}=mk(0,high?[]:[c.name],high?c.name:null);const e=T.armyEntries(D,Rg,[dd.id])[0];tick('B');
 chk('B '+c.name+': kw '+exp.join('+')+' (motor '+JSON.stringify(e.tours.kw)+')',exp.every(k=>e.tours.kw.includes(k))&&e.tours.kw.length===exp.length)}
// B2 ranuras
for(const [nm,sl] of [['Advanced Drill',{Training:1}],['Forward Patrol',{Grenades:1}],['Extra Equipment',{Gear:1,Comms:1}],['Flexible Response',{Personnel:1}]]){const {Rg,c}=mk(0,[nm]);const e=T.armyEntries(D,Rg,[c.id])[0];tick('B');chk('B ranuras '+nm+' '+JSON.stringify(sl)+' (motor '+JSON.stringify(e.tours.slots)+')',JSON.stringify(e.tours.slots)===JSON.stringify(sl))}
{const {Rg,c}=mk(0,['Flexible Response']);const e=T.armyEntries(D,Rg,[c.id])[0];const X=((D.units[uid].upgrades||{}).Personnel||0)+1;chk('B Flexible Response X='+X,e.tours.kw.includes('Flexible Response '+X))}
// B3 Contratiempos → armyEntries
{for(const [sbs,fat,shk] of [[['Battle-Fatigue 3'],3,0],[['Battle-Shaken','Battle-Fatigue 1'],1,1],[['Downtrodden 2'],0,0],[[],0,0]]){const {Rg,c}=mk(0,[],null,sbs);const e=T.armyEntries(D,Rg,[c.id])[0];tick('B');chk('B Contratiempos '+JSON.stringify(sbs)+': fatigue '+fat+' shaken '+shk+' (motor '+e.tours.fatigue+'/'+e.tours.shaken+')',e.tours.fatigue===fat&&e.tours.shaken===shk)}}
for(const k of ['A','B'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=20);
console.log('ORÁCULO 548 (Tours of Duty: opciones del Casualty Check y armyEntries — Resilient/Dedicated/War Weary/medevac/noCas, comendaciones→palabras clave, ranuras, Contratiempos): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: Resilient/Dedicated con dados añadidos por War Weary (¿cuenta n antes o después?); la elección de qué dado relanzar (el motor relanza SURGE); Self-Sufficient/Go Where the Money Is/Hopeful/Feats of Valor/Field Modifications (stats); Contratiempos de arco (SB_TWICE)');
