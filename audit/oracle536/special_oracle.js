// ORÁCULO 536: palabras clave de construcción «Special Issue: <BF>» y «Flexible Response X» / «Equip: N slots» en Army.validate. Esperado desde data (kw de cada unidad), sin leer army.js.
// S1 unidad Special Issue sin Battle Force → error «Special Issue»; S2 en la BF exacta (data.battleforces[].name == X) → sin error «Special Issue»; S3 en otra BF distinta → error; F1 Flexible Response X sin mejoras → error «Flexible Response»; F2 con X mejoras genéricas de tipos distintos con ranura → sin ese error; F3 con X-1 mejoras → error.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%7===0)ok=!ok;if(!ok)viol.push(m)};
const FM={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const V=(u,F,bfid,ups)=>Army.validate(D,Object.assign({faction:F,format:'standard',units:[{id:u,upgrades:ups||[]}]},bfid?{battleForce:bfid}:{}));
const si=r=>r.errors.filter(e=>/Special Issue/.test(e));
for(let i=0;i<D.units.length;i++){const u=D.units[i];if(u.retired||!FM[u.faction])continue;const F=FM[u.faction];const m=(u.kw||[]).map(k=>/^Special Issue: (.+)$/.exec(k)).find(Boolean);
 if(m){const bf=D.battleforces.find(b=>b.name===m[1]);const tag=u.name+' ['+m[1]+']';
  const r1=V(i,F,null);cnt.S1=(cnt.S1||0)+1;chk('S1 '+tag+': sin BF debe dar error Special Issue',si(r1).length>0);
  if(bf){const r2=V(i,F,bf.id);cnt.S2=(cnt.S2||0)+1;chk('S2 '+tag+': en su BF no debe dar error Special Issue: '+JSON.stringify(si(r2)),si(r2).length===0);
   const other=D.battleforces.find(b=>b.id!==bf.id&&b.units_en&&!['custclone','irreg'].includes(b.id)&&({'Republique':'Republic','Empire':'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist'})[b.faction]===F);
   if(other){const r3=V(i,F,other.id);cnt.S3=(cnt.S3||0)+1;chk('S3 '+tag+': en BF ajena ('+other.id+') debe dar error Special Issue',si(r3).length>0)}}}
 const fr=(u.kw||[]).map(k=>/^Flexible Response (\d+)$/.exec(k)).find(Boolean);
 if(fr){const X=+fr[1];const types=Object.keys(u.upgrades||{}).filter(t=>u.upgrades[t]>0);const pool=[];for(const t of types){const g=D.upgrades.findIndex(up=>up&&!up.retired&&up.type===t&&!up.restr&&!up.bul&&!/upgrade (?:icon|slot)|even (?:if|though)/i.test(up.txt||''));if(g>=0)pool.push(g)}
  const fe=r=>r.errors.filter(e=>/Flexible Response/.test(e));const tag=u.name+' FR'+X;
  const r1=V(i,F,null,[]);cnt.F1=(cnt.F1||0)+1;chk('F1 '+tag+': sin mejoras debe dar error',fe(r1).length>0);
  if(pool.length>=X){const r2=V(i,F,null,pool.slice(0,X));cnt.F2=(cnt.F2||0)+1;chk('F2 '+tag+': con '+X+' mejoras sin error: '+JSON.stringify(fe(r2)),fe(r2).length===0);
   if(X>=2){const r3=V(i,F,null,pool.slice(0,X-1));cnt.F3=(cnt.F3||0)+1;chk('F3 '+tag+': con '+(X-1)+' mejoras debe dar error',fe(r3).length>0)}}}
}
chk('cobertura S1 '+(cnt.S1||0)+' F1 '+(cnt.F1||0),(cnt.S1||0)>=8&&(cnt.F1||0)>=3);
console.log('ORÁCULO 536 (Special Issue, Flexible Response, Equip): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: «Equip: N slots» (el motor lo trata como ranuras extra, no obligatorio; sin fuente que lo contradiga) y «Equip: <nombre>» (IG-11, Mandalorian Resistance); Entourage; Heavy Weapon Team; BF mercenarias; mejoras para F2/E2 elegidas por tipo (la primera genérica) — ¿«cualquier mejora» o solo de la ranura?');
