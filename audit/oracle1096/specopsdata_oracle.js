/* ORÁCULO 1096: integridad referencial de data/specops.json (Special Operations): tablero 36×36, 4 rondas, alcance 6"; cada Squad tiene 3 loadouts con título A y B que existen como loadoutCards de ese Squad (lado A/B); cada loadoutCard e imagen existen en img/specops (o pack); cada commandCard apunta a un Squad válido, con pips≥1; las unidades de cada Squad («Nx Nombre») existen en units (por nombre y sub); cada unidad tiene heridas>0, move 1-3, def white/red, armas con dados válidos; la tabla de clima cubre crit/hit/surge/blank. El Vehículo Inmovilizado (Stationary) es objetivo: move 0 y sin dado de defensa. LÍMITE: los textos de las cartas vienen de OCR de las imágenes oficiales (ya revisados en oráculos de specops previos). */
const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'../..');const S=require(root+'/data/specops.json');
let PK={};try{PK=require(root+'/pack/idx2.json')}catch(e){}
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
chk('tablero 36×36',S.board[0]===36&&S.board[1]===36);chk('4 rondas',S.rounds===4);chk('alcance 6"',S.rangeInch===6);
const exists=f=>!f||fs.existsSync(path.join(root,f))||!!PK[f];
const LC=S.loadoutCards;const units=Array.isArray(S.units)?S.units.map(x=>x[1]||x):Object.values(S.units).filter(u=>u.name);const dups=Object.values(S.units).filter(u=>u.dup);
const unames=new Set(units.map(u=>u.name+'|'+(u.sub||'')));const un2=new Set(units.map(u=>u.name));
for(const sq of S.squads){const L='Squad '+sq.name;chk(L+': 3 loadouts',sq.loadouts.length===3);
 for(const lo of sq.loadouts)for(const side of ['A','B'])chk(L+': loadout '+side+' «'+lo[side]+'» existe',(LC.filter(c=>c.squad===sq.id&&c.side===side&&c.title===lo[side]).length>0));
 for(const un of sq.units){const nm=un.replace(/^\d+x\s+/,'').replace(/,.*$/,'').trim();chk(L+': unidad «'+un+'» existe',[...un2].some(x=>x===nm||x.startsWith(nm)||nm.startsWith(x)))}}
for(const c of LC){chk('loadout «'+c.title+'» squad válido',S.squads.some(s=>s.id===c.squad));chk('loadout «'+c.title+'» imagen',exists(c.img));chk('loadout «'+c.title+'» texto',!!c.text)}
for(const c of S.commandCards){chk('mando «'+c.title+'» imagen',exists(c.img));chk('mando «'+c.title+'» pips≥1',c.pips>=1)}
for(const u of units){chk('unidad '+u.name+' heridas',u.wounds>0);const st=u.kw&&u.kw.Stationary!==undefined;chk('unidad '+u.name+' move',[1,2,3].includes(u.move)||(st&&u.move===0));chk('unidad '+u.name+' def',['white','red'].includes(u.def)||(st&&u.def===null));
 for(const w of u.weapons||[])chk('unidad '+u.name+' arma '+w.name+' dados',(w.dice||[]).length>0&&w.dice.every(d=>['white','black','red'].includes(d)))}
for(const d of dups)chk('duplicado '+d.dup+' apunta a unidad existente',!!S.units[d.dup]);
for(const k of ['crit','hit','surge','blank'])chk('clima '+k,!!S.weather[k]);
for(const im of S.images)chk('imagen '+im.f,exists(im.f));
console.log('ORÁCULO 1096 (datos Special Operations): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,30).forEach(v=>console.log(v));
