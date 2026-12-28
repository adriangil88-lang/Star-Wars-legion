// ORÁCULO 547: Casualty Check y Contratiempos/Rasgos de Tours of Duty (Tours.casualtyCheck / gainSetback / applyTrait / tickTraits). Fuente: D.tours.post_battle_rolls.casualty_check («1 dado negro +1 por cada Setback tras el primero (mín 1). Orden: 1) algún SURGE => baja (Paragon: Defining Trait en vez) 2) si SOLO hay CRIT (y blancos) => +2 Exp y 1 Setback 3) algún HIT => 1 Setback 4) nada => +1 Exp»), setback_chart_black_die (hit=Battle-Fatigue acumulable, blank=Battle-Shaken, surge=Downtrodden acumulable, crit=+1 Exp y Setback del arco), defining_trait_chart_black_die (hit=Captious Command, blank=Unsure, surge=Tunnel Vision, crit=+1 Exp y Rasgo del arco; se resuelve tras 2 partidas) y rulebook_delta («si no puede ganar el Setback, se vuelve a tirar»).
// Dado negro: 1 crit, 3 hit, 1 surge, 3 blank → valores de rnd: crit 0.05, hit 0.2, surge 0.55, blank 0.8. Enumeración exhaustiva de 1-3 dados × Paragon/no Paragon; acumulación de Battle-Fatigue/Downtrodden hasta 5; reroll de Battle-Shaken; los 4 Rasgos; tickTraits.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs'),vm=require('vm');
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const ctx=vm.createContext({Army,console});ctx.root=ctx;vm.runInContext(fs.readFileSync(J+'tours.js','utf8'),ctx);const T=ctx.Tours;
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||101)===0)ok=!ok;if(!ok)viol.push(m)};const tick=k=>cnt[k]=(cnt[k]||0)+1;
const V={crit:0.05,hit:0.2,surge:0.55,blank:0.8};const FA=['crit','hit','surge','blank'];
const seq=a=>{let i=0;return()=>i<a.length?V[a[i++]]:V.hit};
const uid=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Corps'&&!u.retired&&!u.old&&u.dup_of==null&&!(u.bul>=1)&&u.img);
const cmd=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&!u.retired&&!u.old&&u.dup_of==null&&!(u.bul>=1)&&u.img);
const mk=(nsb)=>{const Rg=T.newRegister('t','REBEL');Rg.cp=99999;Rg.arc={name:'',agendas:[]};const p=T.addUnit(D,Rg,cmd,'P',{}).dossier;const c=T.addUnit(D,Rg,uid,'',{}).dossier;c.setbacks=Array.from({length:nsb},(_,i)=>'Estado'+i);p.setbacks=c.setbacks.slice();return{Rg,p,c}};
// C: casualty check exhaustivo
for(let s=0;s<=3;s++){const n=Math.max(1,s);const comb=[[]];for(let k=0;k<n;k++){const nx=[];for(const c of comb)for(const f of FA)nx.push(c.concat(f));comb.splice(0,comb.length,...nx)}
 for(const dice of comb){for(const par of [false,true]){const {Rg,p,c}=mk(s);const d=par?p:c;const xp0=d.xp;const o=T.casualtyCheck(D,Rg,d.id,seq(dice.concat(['hit','hit'])),{});tick('C');
  const has=f=>dice.includes(f);let er,xpEx=0,gone=false;
  if(has('surge')){if(par)er='trait';else{er='casualty';gone=true}}else if(has('crit')&&!has('hit')){er='setback+2xp';xpEx=2}else if(has('hit'))er='setback';else{er='escaped';xpEx=1}
  const nm=s+'sb '+(par?'Paragon':'no Paragon')+' '+dice.join('/');
  chk('C '+nm+': dados usados '+n+' (motor '+(o&&o.dice.length)+')',o&&o.dice.length===n&&o.dice.join()===dice.join());
  chk('C '+nm+': resultado '+er+' (motor '+(o&&o.result)+')',o&&o.result===er);
  chk('C '+nm+': '+(gone?'Dossier eliminado':'Dossier presente'),gone===!Rg.dossiers.includes(d));
  if(!gone&&er!=='trait')chk('C '+nm+': XP +'+xpEx+' (motor +'+(d.xp-xp0)+')',d.xp-xp0===xpEx);
  if(er==='setback'||er==='setback+2xp')chk('C '+nm+': Setback ganado (Battle-Fatigue por el hit siguiente)',d.setbacks.some(x=>/^Battle-Fatigue/.test(x)));
  if(er==='trait')chk('C '+nm+': Paragon recibe Rasgo (Captious por hit siguiente) y no desaparece',d.trait==='Captious Command'&&Rg.dossiers[0]===d)}}}
// G: acumulación de Battle-Fatigue / Downtrodden y Battle-Shaken
for(const [face,nm] of [['hit','Battle-Fatigue'],['surge','Downtrodden']]){const {Rg,c}=mk(0);for(let k=1;k<=5;k++){T.gainSetback(Rg,c,seq([face]));tick('G');const ent=c.setbacks.filter(x=>x.startsWith(nm));chk('G '+nm+' tras '+k+' (motor '+JSON.stringify(ent)+')',ent.length===1&&ent[0]===nm+' '+k)}
 // mezclado con el otro
 const other=face==='hit'?'surge':'hit';T.gainSetback(Rg,c,seq([other]));chk('G '+nm+' no se pierde al ganar el otro',c.setbacks.some(x=>x===nm+' 5'))}
{const {Rg,c}=mk(0);T.gainSetback(Rg,c,seq(['blank']));chk('G Battle-Shaken ganado',c.setbacks.filter(x=>x==='Battle-Shaken').length===1);tick('G');
 T.gainSetback(Rg,c,seq(['blank','hit']));chk('G Battle-Shaken no se repite: 2.º blank se vuelve a tirar → Fatigue 1 y un solo Shaken',c.setbacks.filter(x=>x==='Battle-Shaken').length===1&&c.setbacks.includes('Battle-Fatigue 1'));
 const xp0=c.xp;T.gainSetback(Rg,c,seq(['crit']));chk('G crit: +1 XP y Setback de arco',c.xp===xp0+1&&c.setbacks.some(x=>/^Story Arc Setback/.test(x)))}
// T: tabla de Rasgos y tickTraits
for(const [f,exp,xp] of [['hit','Captious Command',0],['blank','Unsure',0],['surge','Tunnel Vision',0],['crit','Story Arc Defining Trait',1]]){const {Rg,p}=mk(0);const x0=p.xp;T.applyTrait(Rg,p,seq([f]),{});tick('T');chk('T '+f+' → '+exp+' (motor '+p.trait+')',(p.trait||'').startsWith(exp)&&p.xp===x0+xp&&p.traitGames===0);
 if(f!=='crit'){const g1=T.tickTraits(Rg);chk('T '+exp+' tras 1 partida sigue',g1.length===0&&p.trait===exp&&p.traitGames===1);const g2=T.tickTraits(Rg);chk('T '+exp+' tras 2 partidas desaparece',g2.length===1&&p.trait===null&&p.traitGames===0)}}
{const {Rg,p}=mk(0);T.applyTrait(Rg,p,seq(['hit']),{});T.applyTrait(Rg,p,seq(['blank']),{});tick('T');chk('T nuevo Rasgo sustituye al anterior',p.trait==='Unsure')}
for(const k of ['C','G','T'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=(k==='T'?5:10));
console.log('ORÁCULO 547 (Tours of Duty: Casualty Check exhaustivo, Contratiempos acumulables, Rasgos y tickTraits): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: War Weary/Resilient/Dedicated/medevac/noCas (opciones de cartas); Contratiempos de arco repetidos (SB_TWICE) y reroll de crit; mapeo icono→cara del dado negro «DEDUCIDO» en data; efectos en partida de Rasgos');
