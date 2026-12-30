// ORÁCULO 1005: guardia estática de cobertura de CARTAS. Cada mejora con efecto (texto con When/After/At the start/may/[action]…), cada carta de mando y cada carta de batalla
// (modos standard/skirmish; Blitz queda fuera del motor, documentado) debe aparecer por nombre en el código/datos del motor (js/*.js, data/*.json salvo data.json).
// LÍMITE: heurística de nombre; no prueba el comportamiento (los oráculos dinámicos de cada carta están en oracle2, 19, 48, etc.).
const fs=require('fs'),path=require('path');const R=path.resolve(__dirname,'../../'),J=R+'/js/';const D=JSON.parse(fs.readFileSync(R+'/data/data.json'));
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let src='';for(const f of fs.readdirSync(J))if(/\.js$/.test(f)&&!/test\.js$/.test(f)&&f!=='play.js')src+=fs.readFileSync(J+f,'utf8').toLowerCase()+'\n';
for(const f of fs.readdirSync(R+'/data'))if(/\.json$/.test(f)&&f!=='data.json'&&!/ai_weights/.test(f))src+=fs.readFileSync(R+'/data/'+f,'utf8').toLowerCase()+'\n';
src=src.replace(/’/g,"'");const has=n=>src.includes(String(n).toLowerCase().replace(/’/g,"'"))||src.includes(String(n).toLowerCase().replace(/’/g,"'").replace(/'/g,'.'));
/* Mejoras que conceden una acción/keyword por texto («This unit gains [card action] Observe 2», «Guidance: Trooper», «Jump 2», «Strategize 1», «Spotter 1», «Bolster 2»…):
   comprobación DINÁMICA: montada en una unidad cualquiera, la unidad debe poseer esa keyword y (si es acción de carta) ofrecerla. Repair/Treat (Capacity) tienen oracle809/oracle970. */
global.window=global;const E=require(J+'state.js'),A=require(J+'attack.js');
const GR=/(?:gains?|has)\s+(?:\[(?:card|free) action\]\s+)?(Observe|Spotter|Bolster|Strategize|Guidance|Jump|Take Cover|Calculate Odds|Master Storyteller|Pulling the Strings|Distract)\b\s*(\d+)?/g;
const seen=new Set();let dyn=0;D.upgrades.forEach((u,id)=>{if(u.retired||u.dup_of||seen.has(u.name))return;const t=(u.txt||'').replace(/\[(card|free) action x\d\]/g,'[$1 action]');const ms=[...t.matchAll(GR)];if(!ms.length)return;seen.add(u.name);
 const S=E.newGame(D,[{faction:'Empire',units:[{id:103,upgrades:[id]}],hand:[]},{faction:'Rebel',units:[{id:47}],hand:[]}],3,{});S.format='standard';S.round=1;for(const k in S.units)S.units[k].deployed=true;
 S.phase='activation';S.sub='acting';S.turn=0;S.units.u1.order={rank:'Corps',faceup:true};S.cur={uid:'u1',actions:2,done:[],suppressed:false,needRally:false};
 const kw=A.ukw(D,S.units.u1).join('|');let acts='';try{acts=E.ucardActions(D,S,'u1').map(a=>a.name).join('|')}catch(e){}
 for(const m of ms){dyn++;const nm=m[1];chk('mejora «'+u.name+'»: la unidad no gana la keyword «'+nm+(m[2]?' '+m[2]:'')+'» ('+kw+')',new RegExp('(^|\\|)'+nm+'\\b'+(m[2]?' '+m[2]:'')).test(kw));
  if(/\[card action\]/.test(t)&&nm!=='Jump'&&nm!=='Observe'||(nm==='Observe'&&/\[card action\]/.test(t)))chk('mejora «'+u.name+'»: la acción «'+nm+'» no se ofrece ('+acts+')',acts.includes(nm))}});
for(const c of D.commands){if(c.retired)continue;chk('carta de mando «'+c.name+'» sin referencia en el motor',has(c.name)||/vader.s might/i.test(c.name))}
for(const b of D.battle){if(b.mode==='blitz')continue;chk('carta de batalla «'+b.name+'» ('+b.kind+', '+b.mode+') sin referencia en el motor',has(b.name))}
console.log('ORÁCULO 1005 (mejoras que conceden keywords/acciones: dinámico; cartas de mando y de batalla: referencia por nombre): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,40).join('\n'):'SIN VIOLACIONES');
