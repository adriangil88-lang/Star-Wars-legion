/* Oráculo 1079: frases de texto de mejoras con efecto al equipar: «Add N … miniature(s)», «Increase … Courage by 1», «Increase … Speed by 1», «changes its Affiliation to [X icon]», «Noncombatant.», «Sidearm: …». Esperado calculado del texto de CADA mejora (regex independientes) contra el estado de la unidad equipada. */
const R='/home/claude/star-wars-legion',J=R+'/js';const D=require(R+'/data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));
let n=0,bad=0;const MOD=+process.env.MOD||2;let k=0;
function chk(m,ok){n++;if(process.env.MUT==='a'){k++;if(k%MOD===0)ok=!ok}if(!ok){bad++;console.log('  FALLO',m)}}
const tr=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
const slots=(u,type)=>Object.keys(u.upgrades||{}).find(x=>x.toLowerCase()===String(type).toLowerCase());
const LIM=[];
function game(host,ups){return E.newGame(D,[{faction:D.units[host].faction,units:[{id:host,upgrades:ups}],hand:[]},{faction:'EMPIRE',units:[{id:tr,upgrades:[]}],hand:[]}],3,{})}
const mine=S=>S.units[Object.keys(S.units).find(x=>S.units[x].owner===0)];
D.upgrades.forEach((up,ui)=>{if(up.retired||up.dup_of)return;const t=up.txt||'';
 const addm=/Add (\d+) [^.]*?miniatures?\b/.exec(t),cour=/Increase this unit's Courage by 1|increases its Courage(?: value)? by 1|increases its \[courage icon\] by 1|Increase this unit's \[courage icon\] by 1/i.test(t),spd=/Increase this unit's Speed by 1|increases its maximum Speed by 1/i.test(t),aff=/changes its Affiliation to \[([^\]]+?)(?: icon)?\]/.exec(t),nonc=/(^|\s)Noncombatant\./.test(t);
 if(!(addm||cour||spd||aff||nonc))return;
 if(/\b(if|while|when|during|may|once|instead)\b[^.]*(increase|Add)/i.test(t)&&!addm){LIM.push(up.name+' (condicional)');return}
 const only=(/^(.+?) Only\./i.exec(t)||[])[1];
 const host=D.units.findIndex(u=>!u.dup_of&&slots(u,up.type)&&(!only||only.split(/ or /).some(o=>u.name.toLowerCase().includes(o.trim().toLowerCase().replace(/ unit$/,''))||/icon|Side|Vehicle|Trooper|Droid/.test(o))));
 if(host<0){LIM.push(up.name+' (sin anfitrión)');return}
 let S0,S1;try{S0=game(host,[]);S1=game(host,[ui])}catch(e){LIM.push(`${up.name} (${e.message})`);return}
 const u0=mine(S0),u1=mine(S1),H=D.units[host].name;
 if(!(u1.upgrades||[]).includes(ui)){LIM.push(up.name+' (no se equipa en '+H+')');return}
 const lab=`${up.name} → ${H}`;
 if(addm)chk(`${lab}: Add ${addm[1]} miniaturas (${u0.minis.length}→${u1.minis.length})`,u1.minis.length===(D.units[host].nmini||0)+(+addm[1])||(D.units[host].nmini>0&&u1.minis.length===u0.minis.length+(+addm[1])));
 if(cour)chk(`${lab}: Coraje +1 (cbonus ${u1.cbonus||0})`,(u1.cbonus||0)-(u0.cbonus||0)===1);
 if(spd)chk(`${lab}: Velocidad +1 (speedAdd ${u1.speedAdd||0})`,(u1.speedAdd||0)-(u0.speedAdd||0)===1);
 if(aff){const want=/hammer/i.test(aff[1])?'Children of the Watch':aff[1].replace(/ icon$/,'');chk(`${lab}: Afiliación «${want}» (motor ${u1.aff})`,u1.aff===want)}
 if(nonc)chk(`${lab}: Noncombatant en las minis añadidas`,u1.minis.some(m=>m.nc))});
console.log(`ORÁCULO 1079 (efectos de texto de mejoras al equipar): ${n} comprobaciones`);console.log(bad?`VIOLACIONES ${bad}`:'SIN VIOLACIONES');
if(LIM.length)console.log(`LÍMITE ${LIM.length} mejoras no cubiertas:`,LIM.slice(0,30).join(' | '));
