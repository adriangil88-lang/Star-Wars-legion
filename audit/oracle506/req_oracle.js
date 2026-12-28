// ORÁCULO 506: restricción impresa (`req`) de cada carta de Mando frente a Engine.cmdReqOk: toda restricción debe resolverse a facción / Battle Force / regla Mercenary / unidades reales del juego, y una vez resuelta, un ejército sin esas unidades/Battle Force la rechaza y uno con ellas la acepta.
global.window=global;const R0=require('path').join(__dirname,'../../');
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
let n=0,bad=0;const MUT=process.env.MUT==='a';
const chk=(ok,msg)=>{n++;if(MUT&&n%5===0)ok=!ok;if(!ok){bad++;console.log('VIOLACIÓN',msg)}};
const nk=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const FACTIONS=new Set(['galactic republic','republic','galactic empire','empire','generic','rebel alliance','separatist alliance','separatist','mercenary']);
const bfNames=D.battleforces.map(b=>nk(b.name)).concat(['the ohnaka gang','ohnaka gang']);
const unitNames=new Set(),titles=new Set();D.units.forEach(u=>{unitNames.add(nk(u.name));if(u.title)titles.add(nk(u.title))});
const allIdx=D.units.map((u,i)=>i);
const seen=new Set();let resolved=0;
for(const c of D.commands){const r=c.req||'';if(!r||seen.has(r))continue;seen.add(r);const q=nk(r);
 if(c.reqU&&c.reqU.length){const sets=c.reqU.map(e=>D.units.map((u,i)=>[u,i]).filter(([u])=>nk(u.name)===nk(e[0])&&(!e[1]||nk(u.title||'')===nk(e[1]))).map(x=>x[1]));chk(sets.every(x=>x.length),'reqU de '+c.name+' no resuelve a unidades reales: '+JSON.stringify(c.reqU));if(sets.every(x=>x.length)){chk(E.cmdReqOk(D,c,[],null)===false,'reqU «'+r+'»: ejército vacío no puede incluir '+c.name);chk(E.cmdReqOk(D,c,c.reqMode==='all'?sets.map(x=>x[0]):[sets[0][0]],null)===true,'reqU «'+r+'»: ejército con la unidad sí puede '+c.name)}resolved++;continue}
 let kind=null;
 if(FACTIONS.has(q))kind='faction';
 else if(bfNames.includes(q))kind='bf';
 else if(/^mercenary /.test(q))kind='merc';
 else{const parts=r.split(/\s+OR\s+|\s*&\s*|\s+AND\s+/i).map(nk);
  const ok=p=>unitNames.has(p)||titles.has(p)||[...unitNames].some(nm=>p.startsWith(nm+' '))&&true;
  if(parts.every(ok))kind='units'}
 chk(kind!==null,'req «'+r+'» (carta '+c.name+') no se resuelve a facción, Battle Force, regla Mercenary ni unidades reales del juego (¿errata OCR?)');
 if(!kind)continue;resolved++;
 if(kind==='units'){const none=E.cmdReqOk(D,c,[],null);chk(none===false,'req «'+r+'»: un ejército sin esas unidades NO debe poder incluir '+c.name);
  const parts=r.split(/\s+OR\s+|\s*&\s*|\s+AND\s+/i);const mode=/\s+OR\s+/i.test(r)?'any':(/&|\sAND\s/i.test(r)?'all':'any');
  const idxFor=p=>{const k=nk(p);const byName=D.units.map((u,i)=>[u,i]).filter(([u])=>nk(u.name)===k).map(x=>x[1]);if(byName.length)return byName;const w=D.units.map((u,i)=>[u,i]).filter(([u])=>nk(u.name)===k||(u.title&&nk(u.title)===k)||nk(u.name+' '+(u.title||''))===k||nk(u.name+' '+(u.title||'')).startsWith(k+' ')||k===nk(u.name)).map(x=>x[1]);return w};
  const sets=parts.map(idxFor);
  if(sets.every(s=>s.length)){const army=mode==='all'?sets.map(s=>s[0]):[sets[0][0]];chk(E.cmdReqOk(D,c,army,null)===true,'req «'+r+'»: el ejército con '+army.map(i=>D.units[i].name)+' debe poder incluir '+c.name)}}
 if(kind==='bf'){chk(E.cmdReqOk(D,c,allIdx,null)===false,'req «'+r+'»: sin Battle Force no se puede incluir '+c.name);const id=D.battleforces.find(b=>nk(b.name)===q||(q.includes('ohnaka')&&/ohnaka/.test(nk(b.name))));if(id)chk(E.cmdReqOk(D,c,allIdx,id.id)===true,'req «'+r+'»: con la Battle Force '+id.id+' sí')}}

// Unidades nombradas en `units` (a quién da Orden la carta): cada nombre debe ser una unidad real y namedUnits debe encontrarla en un ejército que la contenga
{const nk2=x=>String(x).toLowerCase().replace(/[^a-z0-9]+/g,'');const names=new Set(D.units.map(u=>nk2(u.name)));let cnt=0;
 for(const c of D.commands){const o=E.parseOrders(c.units);for(const k of (o.named||[])){if(nk2(k)==='paragon')continue;cnt++;chk(names.has(nk2(k)),'«units» de '+c.name+' nombra «'+k+'» que no es ninguna unidad del juego (¿errata OCR?)')}}
 chk(cnt>=100,'nombres de «units» evaluados '+cnt)}
chk(resolved>=50,'restricciones resueltas '+resolved);
console.log('ORÁCULO 506 (req de cartas de Mando): '+n+' comprobaciones, '+seen.size+' restricciones distintas');console.log(bad?'VIOLACIONES '+bad:'SIN VIOLACIONES');
