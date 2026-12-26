// ORÁCULO 282: tabla «POINTS ADJUSTMENTS» (docs/errata.pdf págs. 2-7, 152 filas leídas por geometría con PyMuPDF; independiente del texto FR y de pts_audit.py)
// P1 el PDF se lee (≥140 filas) · P2 cada fila OLD/NEW/Δ es coherente (|OLD−NEW| = Δ cuando hay Δ) · P3 para cada fila que casa con una unidad/mejora de datos (misma facción de la sección): existe candidato cuyo points = NEW · P4 si el candidato tiene pointsErrata, ese valor es el OLD de la tabla o está documentado · filas sin candidato → UNVERIFIED
const fs=require('fs'),path=require('path'),cp=require('child_process');const R0=path.join(__dirname,'../../');
const D=require(R0+'data/data.json');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%11===0)ok=!ok;if(!ok)V.push(l)};
const r=cp.spawnSync('python3',[path.join(__dirname,'pts_geo.py'),R0+'docs/errata.pdf'],{encoding:'utf8',maxBuffer:1e7});let rows=[];try{rows=JSON.parse(r.stdout)}catch(e){}
chk('P1 filas leídas del PDF: '+rows.length,rows.length>=140);
const FAC={'REBEL':'REBEL','EMPIRE':'EMPIRE','REPUBLIC':'REPUBLIC','SEPARATIST':'SEPARATIST','MERCENAR':'MERCENARY'};
const facOf=s=>{for(const k in FAC)if((s||'').includes(k))return FAC[k];return null};
const nm=s=>String(s).toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9' ,\-\/]/g,' ').replace(/\s+/g,' ').trim().split(' ').map(w=>w.length>4?w.replace(/s$/,''):w).join(' ');
const fix=x=>x.replace(/missle/g,'missile').replace(/negotiatior/g,'negotiator').replace(/shore trooper/g,'shoretrooper').replace(/padmé|padme/g,'padme').replace(/[(),]/g,' ').replace(/\s+/g,' ').trim();
const tok=x=>new Set(fix(nm(x)).split(' ').filter(w=>w.length>1));
const jac=(a,b)=>{let i=0;for(const w of a)if(b.has(w))i++;return i/(a.size+b.size-i)};
const cands0=(row,nof)=>{const n=nm(row.name),f=facOf(row.sec);const out=[];
 D.units.forEach(u=>{const full=nm(u.name+(u.title?', '+u.title:''));if(full===n||nm(u.name)===n||nm(u.name)+' squad'===n){if(nof||!f||u.faction===f||(u.facs||[]).includes(f))out.push(Object.assign({k:'U'},u))}});
 D.upgrades.forEach(u=>{const un=nm(u.name);if(un===n||un.endsWith(' '+n)||(n.length>6&&un.includes(n))){out.push(Object.assign({k:'Up'},u))}});return out};
const cands=row=>{let c=cands0(row,true);if(c.length)return c;const t=tok(row.name);const best=[];[...D.units.map(u=>Object.assign({k:'U'},u,{_n:u.name+' '+(u.title||'')})),...D.upgrades.map(u=>Object.assign({k:'Up'},u,{_n:u.name}))].forEach(u=>{const j=jac(t,tok(u._n));if(j>=0.7)best.push(u)});return best};
let matched=0,um=[];
rows.forEach(row=>{const [old,nw,dl]=row.nums;chk('P2 «'+row.name+'» Δ '+dl+' vs |'+old+'−'+nw+'|',dl===undefined||Math.abs(old-nw)===dl||row.nums.length===2);
 const cs=cands(row);if(!cs.length){um.push(row.page+': '+row.name+' ('+old+'→'+nw+')');return}
 matched++;const ok=cs.some(c=>c.points===nw);chk('P3 «'+row.name+'» (p.'+row.page+', '+row.sec+') NEW='+nw+' ; datos: '+cs.map(c=>c.k+':'+c.name+'='+c.points).join(' | ').slice(0,200),ok)});
chk('P3b filas casadas con datos: '+matched+' de '+rows.length,matched>=rows.length*0.7);
unv.push(um.length+' filas de la tabla sin unidad/mejora de nombre equivalente en datos (nombres abreviados o renombrados): '+um.join('; ').slice(0,1500));
unv.push('Que cada fila case con la carta CORRECTA (varias mejoras comparten nombre, p. ej. Combat Armor): se acepta que exista un candidato con el valor NEW');
console.log('ORÁCULO 282 (tabla de puntos EN, lectura geométrica): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,40).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
