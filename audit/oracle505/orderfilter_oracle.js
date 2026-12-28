// ORÁCULO 505: filtro de unidades a las que da Orden cada carta de Mando (campo `units`) frente al texto impreso, evaluado por un clasificador independiente sobre TODAS las unidades.
global.window=global;const R0=require('path').join(__dirname,'../../');
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
let n=0,bad=0;const MUT=process.env.MUT==='a';
const chk=(ok,msg)=>{n++;if(MUT&&n%5===0)ok=!ok;if(!ok){bad++;console.log('VIOLACIÓN',msg)}};
const TY=u=>(u.type||'').trim();
function expectAlt(alt,u){alt=alt.replace(/\bUNITS?\b/g,'').replace(/^\d+\s*/,'').trim().replace(/\s+/g,' ');
 const rank={COMMANDER:'Commander',OPERATIVE:'Operative',CORPS:'Corps','SPECIAL FORCES':'Special Forces',SUPPORT:'Support',HEAVY:'Heavy'};
 if(rank[alt])return u.rank===rank[alt];
 if(alt==='TROOPER'||alt==='TROOPERS')return /Trooper$/.test(TY(u));
 if(alt==='VEHICLE'||alt==='VEHICLES')return /Vehicle$/.test(TY(u));
 if(alt==='EWOK TROOPER')return /Trooper$/.test(TY(u))&&u.aff==='Bright Tree';
 if(alt==='MANDALORIAN TROOPER')return /Mandalorian/.test(TY(u))||(/Trooper$/.test(TY(u))&&/Mandalorian/.test(u.name));
 if(alt==='DROID TROOPER')return /Droid/.test(TY(u))&&/Trooper$/.test(TY(u));
 if(alt==='CLONE TROOPER')return /Clone/.test(TY(u))&&/Trooper$/.test(TY(u));
 if(alt==='WOOKIEE TROOPER')return /Wookiee/.test(TY(u));
 if(alt==='GALACTIC EMPIRE')return u.faction==='EMPIRE';
 if(alt==='AI')return (u.kw||[]).some(k=>/^AI(:|$)/.test(k));
 const clan={'CLAN KRYZE':'Clan Kryze','CLAN WREN':'Clan Wren','CLAN SAXON':'Clan Saxon','CHILDREN OF THE WATCH':'Children of the Watch'};
 if(clan[alt])return u.aff===clan[alt];
 if(alt==='MANDALORIAN HUNTER')return u.name==='Mandalorian Hunter';
 return null}
function expect(filter,u){const alts=filter.split(/,\s*(?:OR\s+)?|\s+OR\s+/).filter(x=>x.trim());let any=false,unk=false;for(const a of alts){const r=expectAlt(a,u);if(r===null)unk=true;else if(r)any=true}return unk&&!any?null:any}
const seen=new Set();let covered=0;
for(const c of D.commands){if(seen.has(c.units))continue;seen.add(c.units);const o=E.parseOrders(c.units);
 const groups=o.groups?o.groups.map(g=>g.f):(o.filter&&!(o.named&&o.named.length)?[o.filter]:[]);
 for(const f of groups){if(!f)continue;let ok=true,cnt=0;for(const u of D.units){if(u.dup_of||!u.img)continue;const ex=expect(f,u);if(ex===null){ok=null;break}const en=E.matchesFilter(u,f);cnt++;if(ex!==en){chk(false,c.name+' «'+c.units+'» filtro «'+f+'»: '+u.name+' ('+u.faction+', '+TY(u)+', '+u.rank+') esperado '+ex+' motor '+en);ok=false;break}}
  if(ok===true){chk(true,'');covered++}else if(ok===null)console.log('UNVERIFIED-filtro: «'+f+'» (carta '+c.name+')')}}
chk(covered>=40,'filtros evaluados: '+covered);
console.log('ORÁCULO 505 (filtros de Órdenes de cartas de Mando): '+n+' comprobaciones, '+seen.size+' textos de «units», '+covered+' filtros distintos');console.log(bad?'VIOLACIONES '+bad:'SIN VIOLACIONES');
