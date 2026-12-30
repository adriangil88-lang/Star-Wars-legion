/* Oráculo 1074: TODA palabra clave de unidad con «(action)» / «(free action)» debe aparecer como acción de carta de keyword (ucardActions) con nombre, X y gratuidad correctos; y NO debe aparecer en unidades sin ella. */
const R='/home/claude/star-wars-legion',J=R+'/js';const D=require(R+'/data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));const St=require(J+'/state.js');
let n=0,bad=0;const MOD=+process.env.MOD||2;let k=0;
function chk(m,ok){n++;if(process.env.MUT==='a'){k++;if(k%MOD===0)ok=!ok}if(!ok){bad++;console.log('  FALLO',m)}}
const tr=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);const LIM=new Set();
function setup(i){const S=E.newGame(D,[{faction:D.units[i].faction==='MERCENARY'?'MERCENARY':D.units[i].faction,units:[{id:i,upgrades:[]}],hand:[]},{faction:'EMPIRE',units:[{id:tr,upgrades:[]}],hand:[]}],9,{});
 const id=Object.keys(S.units).find(x=>S.units[x].def===i&&S.units[x].owner===0);const u=S.units[id];u.deployed=true;u.minis.forEach((m,j)=>{m.x=20+j*1.5;m.y=20;m.ang=0;m.dead=false});
 const e=Object.keys(S.units).find(x=>S.units[x].owner===1);S.units[e].deployed=true;S.units[e].minis.forEach((m,j)=>{m.x=24+j*1.5;m.y=20;m.ang=3.14;m.dead=false});S.pend=[];return{S,id,u}}
const HANDLED={'Observe':'Observe','Spotter':'Spotter','Bolster':'Bolster','Strategize':'Strategize','Calculate Odds':'Calculate Odds','Quick Thinking':'Quick Thinking','Take Cover':'Take Cover','Master Storyteller':'Master Storyteller','Distract':'Distract','Pulling the Strings':'Pulling the Strings','Guidance':'Guidance'};
D.units.forEach((d,i)=>{if(d.dup_of)return;for(const kw of d.kw||[]){if(!/\((free )?action\)/i.test(kw))continue;
 const m=/^(Jump|Repair|Self-Destruct)\b/.exec(kw);if(m){continue}
 const m2=/^([A-Za-z' ]+?)(?: (\d+))?(?:: [^(]+)? \((free )?action\)$/i.exec(kw)||/^([A-Za-z' ]+?)(?: (\d+))?(?:: [^(]+)?\s*\((free )?action\)$/i.exec(kw);
 const nm0=(/^([A-Za-z' ]+?)(?: \d+)?(?::|\s*\()/.exec(kw)||[])[1];const base=nm0&&nm0.trim();const free=/free action/i.test(kw);const x=+((/ (\d+)\b/.exec(kw.split(':')[0])||[])[1]||1);
 const lab=`${d.name} (${d.faction}) «${kw}»`;if(!HANDLED[base]){LIM.add(lab);continue}
 const c=setup(i);const acts=St.ucardActions(D,c.S,c.id).filter(a=>a.name===HANDLED[base]);
 chk(`${lab}: aparece como acción de carta`,acts.length===1);if(acts.length)chk(`${lab}: gratuita=${free} X=${x} (motor free=${acts[0].free} x=${acts[0].x})`,acts[0].free===free&&acts[0].x===x)}});
/* negativo: una unidad sin esos keywords no ofrece acciones de keyword */
for(const nm of ['Stormtroopers','Rebel Troopers']){const i=D.units.findIndex(u=>u.name===nm&&!u.dup_of);if(i<0)continue;const c=setup(i);const a=St.ucardActions(D,c.S,c.id).filter(x=>/^ucard:(Observe|Spotter|Bolster|Strategize|Calculate Odds|Quick Thinking|Take Cover|Master Storyteller|Distract|Pulling the Strings|Guidance)$/.test(x.key));chk(`${nm}: sin acciones de keyword`,a.length===0)}
console.log(`ORÁCULO 1074 (acciones de keyword por unidad): ${n} comprobaciones`);console.log(bad?`VIOLACIONES ${bad}`:'SIN VIOLACIONES');
if(LIM.size)console.log('LÍMITE keywords de acción sin oráculo aquí:',[...LIM].join(' | '));
