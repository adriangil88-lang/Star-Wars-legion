// ORÁCULO 382: tablas «Rank Requirements» y «Recon Rank Requirements» de CADA Battle Force (DOC61, texto extraído del PDF a bf_ranks_pdf.json) contra data.battleforces (ranks_std = estándar, ranks_skirmish = Recon) y contra el comportamiento real de Army.validate (mín/máx por rango, Commander+Operative combinados).
global.window=global;const D=require('../../data/data.json'),A=require('../../js/army.js');const P=require('./bf_ranks_pdf.json');
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%17===0))c=!c;if(!c){viol++;if(viol<=25)console.log('VIOL',m)}};
const KEY={Commander:'cmd',Operative:'op',Corps:'corps','Special Forces':'sf',Support:'sup',Heavy:'hv',Flier:'fl'};
let unv=0;
for(const [bid,pg] of Object.entries(P)){const bf=D.battleforces.find(b=>b.id===bid);if(!bf){ok(false,'BF sin datos '+bid);continue}
 for(const [fmt,fld] of [['std','ranks_std'],['recon','ranks_skirmish']]){const pr=pg[fmt];const dr=bf[fld]||{};
  if(!Object.keys(pr).length){unv++;continue}
  for(const [lab,o] of Object.entries(pr)){
   if(lab==='Commander/Operative'){const co=dr.cmdop;ok(!!co&&co[0]===o.rng[0]&&co[1]===o.rng[1],`${bid} ${fmt} Commander/Operative pdf ${o.rng} datos ${JSON.stringify(co)}`);continue}
   const v=dr[KEY[lab]];ok(!!v&&v[0]===o.rng[0]&&v[1]===o.rng[1],`${bid} ${fmt} ${lab} pdf ${o.rng} datos ${JSON.stringify(v)} :: ${o.txt}`)}
  // rangos que el PDF no lista no pueden usarse (máximo 0)
  for(const lab of Object.keys(KEY)){if(pr[lab]||(pr['Commander/Operative']&&(lab==='Commander'||lab==='Operative')))continue;const v=dr[KEY[lab]];ok(!v||v[1]===0,`${bid} ${fmt} ${lab} no figura en el PDF pero datos ${JSON.stringify(v)}`)}}}
// comportamiento real de Army.validate para Commander+Operative combinados
const idx=(nm,rk)=>D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===nm&&(!rk||u.rank===rk)&&u.dup_of==null&&!u.retired&&u.img).map(([,i])=>i)[0];
let beh=0;
for(const bf of D.battleforces){for(const [fmt,fld] of [['standard','ranks_std'],['skirmish','ranks_skirmish']]){const r=bf[fld];if(!r||!r.cmdop)continue;
  const cm=(bf.units_en.cmd||[]).map(x=>idx(x.name,'Commander')).filter(x=>x!=null),op=(bf.units_en.op||[]).map(x=>idx(x.name,'Operative')).filter(x=>x!=null);if(!cm.length)continue;
  const fac={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};const fct=Object.keys(fac).find(f=>new RegExp(f,'i').test(bf.faction))||'Rebel';
  for(let nc=0;nc<=4;nc++)for(let no=0;no<=(op.length?4:0);no++){const ids=[];for(let i=0;i<nc;i++)ids.push(cm[0]);for(let i=0;i<no;i++)ids.push(op[0]);if(!ids.length)continue;
   const errs=(A.validate(D,{faction:fac[fct]||'Rebel',battleForce:bf.id,format:fmt,limit:5000,units:ids.map(id=>({id,upgrades:[]}))}).errors||[]).join('|');
   const tot=nc+no,bad=tot<r.cmdop[0]||tot>r.cmdop[1];const has=/Comandante\+Agente/.test(errs);beh++;
   ok(has===bad,`${bf.id} ${fmt} ${nc} Cmd + ${no} Op: total ${tot} rango ${r.cmdop} err=${has} :: ${errs.slice(0,120)}`);
   const needCmd=nc<(r.cmd_min||0);ok(/Rango Commander: \d+<\d+/.test(errs)===needCmd||needCmd===false&&/Rango Commander: \d+<\d+/.test(errs)===false,`${bf.id} ${fmt} mínimo de Commander ${nc}<${r.cmd_min} :: ${errs.slice(0,120)}`)}}}
console.log(`ORÁCULO 382 (tablas de rangos de las ${Object.keys(P).length} Battle Forces) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: '+(unv+1));
