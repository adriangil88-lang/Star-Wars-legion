// ORÁCULO 384: toda restricción textual «X Only.» de las mejoras se hace cumplir (upgradeAllowed) igual que la lee un parser independiente del TEXTO.
const J='../../js/';global.window=global;const fs=require('fs');
const D=JSON.parse(fs.readFileSync('../../data/data.json','utf8'));const AR=require(J+'army.js');
const MUT=process.env.MUT==='a';let n=0,viol=0,unv=0,k=0,unvK=0;const V=[],UN={};
const FAC={'Rebel Alliance':'REBEL','Galactic Empire':'EMPIRE','Galactic Republic':'REPUBLIC','Separatist Alliance':'SEPARATIST'};
const DARK=['EMPIRE','SEPARATIST'],LIGHT=['REBEL','REPUBLIC'];
const low=s=>String(s||'').toLowerCase().replace(/[’']/g,"'").trim();
const RANKS={'Corps':'Corps','Special Forces':'Special Forces','Support':'Support','Heavy':'Heavy','Commander':'Commander','Operative':'Operative'};
// devuelve null si el token no es interpretable
function tokMatch(tok,u){tok=tok.trim().replace(/\.$/,'');if(!tok)return null;
 let neg=false;let m=/^Non-(.+)$/.exec(tok);if(m){neg=true;tok=m[1]}
 const r=tokCore(tok,u);if(r===null)return null;return neg?!r:r}
function tokCore(tok,u){const T=low(tok),nm=low(u.name),nb=nm.replace(/\s*\([^)]*\)$/,''),ty=low(u.type);
 if(T==='unit')return true;
 if(/^(commander|operative|corps|special forces|support|heavy)$/.test(T))return low(u.rank)===T;
 const q1=/^(commander|operative|corps|special forces|support|heavy) (.+)$/.exec(T);if(q1){const r2=tokCore(q1[2],u);return r2===null?null:(r2&&low(u.rank)===q1[1])}
 const q2=/^(.+) unit$/.exec(T);if(q2&&q2[1]!=='trooper')return tokCore(q2[1],u);
 if(T==='dark side')return DARK.includes(u.faction)?true:(u.faction==='MERCENARY'?undefined:false);
 if(T==='light side')return LIGHT.includes(u.faction)?true:(u.faction==='MERCENARY'?undefined:false);
 if(T===nm||T===nb)return true;
 if(u.title&&(T===low(u.name+' '+u.title)||T===low(u.name+' ('+u.title+')')))return true;
 if(/ \(strike team\)$/.test(T)){const b0=T.replace(/ \(strike team\)$/,'');return NAMES.has(b0)?(low(u.title)==='strike team'&&(nm===b0||nb===b0)):null}
 if(T===ty)return true;
 if(T==='vehicle')return /vehicle$/.test(ty);
 if(T==='trooper')return /trooper$/.test(ty);
 if(T==='droid trooper')return ty==='droid trooper'||ty==='heavy droid trooper';
 if(T==='ground vehicle'||T==='repulsor vehicle')return ty===T;
 // «<Facción> <Rango> <Tipo>» p. ej. Rebel Alliance Corps Trooper
 for(const f in FAC){if(T.startsWith(low(f)+' ')){if(MERC(u))return undefined;const rest=T.slice(f.length+1);const ok=u.faction===FAC[f];
   for(const rk in RANKS){if(rest.startsWith(low(rk)+' ')){const t2=rest.slice(rk.length+1);const tm=t2==='trooper'?/trooper$/.test(ty):t2==='vehicle'?/vehicle$/.test(ty):t2===ty;return ok&&u.rank===RANKS[rk]&&tm}}
   const tm=rest==='trooper'?/trooper$/.test(ty):rest==='vehicle'?/vehicle$/.test(ty):rest==='ground vehicle'?ty==='ground vehicle':rest==='repulsor vehicle'?ty==='repulsor vehicle':rest===ty;if(tm||rest==='ground vehicle'||rest==='repulsor vehicle')return ok&&tm;}}
 // nombre de unidad reconocido en el dataset (otra unidad) → falso para esta
 if(NAMES.has(T)||TYPES.has(T))return false;
 return null}
const MERC=u=>(u.kw||[]).some(k=>/^Mercenary/i.test(k))||u.faction==='MERCENARY';
const NAMES=new Set(D.units.map(u=>low(u.name))),TYPES=new Set(D.units.map(u=>low(u.type)));
const KNOWN=[ // diferencias documentadas texto↔datos sin cambio de motor (variantes de nombre de la misma unidad)
 ['Stormtroopers','Stormtroopers Heavy Response Unit'],['Phase I Clone Troopers','Clone Trooper Infantry'],['Phase I Clone Troopers','Phase I Clone Troopers'],['Clone Commandos','Clone Commandos Delta Squad'],['Clone Trooper Infantry','*','Yoda']]; // Yoda: el texto DevUpdate dice «Clone Trooper Infantry or Wookiee Trooper», el motor usa tipo Clone Trooper (ya documentado en el oráculo 181)
let tot=0;let m_;
for(const up of D.upgrades){if(up.retired)continue;const t=up.txt||'';
 const m=/^((?:[^.]|\.(?=\d))*?) Only\./.exec(t);if(!m)continue;const ph=m[1];if(/\bOnly\b/.test(t.slice(m[0].length,m[0].length+130))){UN[up.name]=ph+' (+2.ª restricción)';continue}
 if(/Non-.*,.*Non-/.test(ph)||/Wheel Bike Warlord/.test(ph)||/[\[\]]|\bwith\b|\(|\bnon-?\b.*\band\b|Battle Force|Creed/i.test(ph.replace(/Non-[A-Za-z ]+/g,'Non'))||/Only\b/.test(ph)){unv++;(UN[up.name]=ph);continue}
 const ph2=ph.replace(/,\s*Strike Team\b/g,' (Strike Team)');
 const toks=ph2.split(/\s*(?:,\s*(?:or\s+)?|\s+or\s+|\s+and\s+)\s*/).filter(Boolean);
 // «Non-Droid Trooper» suma una exclusión; los tokens restantes son alternativas
 const toks2=[];for(const x of toks){const mm=x.split(/\s+(?=Non-)/);for(const y of mm)toks2.push(y)};toks.length=0;toks2.forEach(y=>toks.push(y));
 const pos=toks.filter(x=>!/^Non-/.test(x)),neg=toks.filter(x=>/^Non-/.test(x));
 for(const u of D.units){if(u.retired)continue;
  let exp=null,bad=false;let any=false,unk=false;
  for(const tk of (pos.length?pos:['Unit'])){const r=tokMatch(tk,u);if(r===null){unk=true;continue}if(r===undefined){bad=true;continue}if(r)any=true}
  if(bad){continue}
  let negHit=false;for(const tk of neg){const r=tokMatch(tk.replace(/^Non-/,''),u);if(r===null){unk=true}else if(r)negHit=true}
  if(unk&&!any){UN[up.name]=UN[up.name]||ph;continue}
  exp=(pos.length?any:true)&&!negHit;
  let got=AR.upgradeAllowed(up,u,false,[],null,null);
  // mutación: invierte cada 7.ª comprobación
  n++;if(MUT&&(++k%7===0))got=!got;
  if(got!==exp&&KNOWN.some(([ph0,un,nm])=>ph.includes(ph0)&&(un==='*'||u.name===un)&&(!nm||up.name===nm))){unvK++;continue}
  if(got!==exp){viol++;V.push(`${up.name} [${ph}] vs ${u.name}${u.title?' «'+u.title+'»':''} (${u.type}/${u.faction}/${u.rank}): texto→${exp} motor→${got}`)}}
}
console.log('ORÁCULO 384 (restricciones «X Only» de mejoras vs parser independiente del texto) : '+n+' comprobaciones');
console.log(viol?'VIOLACIONES '+viol:'SIN VIOLACIONES');if(V.length)console.log(V.slice(0,400).join('\n'));
console.log('UNVERIFIED: '+(Object.keys(UN).length)+' (frases con corchetes/with/ paréntesis/ Battle Force/ creed no interpretables)');
if(process.env.SHOWUN)console.log(JSON.stringify(UN,null,0));
