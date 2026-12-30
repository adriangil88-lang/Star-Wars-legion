// ORÁCULO 1042: `restr.include.faction` (+ type / rank / unit / slot): legal en una unidad no mercenaria sii su facción es la indicada y cumple tipo, rango, unidad y ranura de mejora (la unidad tiene esa ranura en su dato `upgrades`). Cubre Empire/Rebel Corps Trooper, Repulsor/Ground Vehicle por facción, Pilot por facción, Republic LAAT (Hound & Grizzer).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const MAFF=/^(Pyke Syndicate|Raiders|Black Sun|Clan Wren|Clan Kryze|Clan Saxon|Children of the Watch|Maul Loyalists)$/;/* Reglamento: un Mercenary no se considera de la Facción del ejército (kw «Mercenary…»); unidades con afiliación mercenaria (Raiders, Black Sun, clanes…) no son de la facción de su Alliance: fuera */
const good=D.units.map((x,h)=>[x,h]).filter(([x])=>x&&!x.dup_of&&x.img&&!x.old&&!x.retired&&x.faction!=='MERCENARY'&&!MAFF.test(x.aff||'')&&!(x.kw||[]).some(k=>/^Mercenary/i.test(k)));
const facN={REBEL:'Rebel',EMPIRE:'Galactic Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};const FM={Rebel:'REBEL',Empire:'EMPIRE',Republic:'REPUBLIC',Separatist:'SEPARATIST'};
const bad=(h,f,i)=>(A.validate(D,{format:'standard',limit:3000,faction:f,units:[{id:h,upgrades:[i]}]}).errors||[]).some(z=>/no permitida/i.test(z));
const mercs=D.units.map((x,h)=>[x,h]).filter(([x])=>x&&!x.dup_of&&x.img&&!x.old&&!x.retired&&x.faction!=='MERCENARY'&&(x.kw||[]).some(k=>/^Mercenary/i.test(k)));
let n=0,skip=0;
D.upgrades.forEach((u,i)=>{if(!u||u.retired||!u.restr||!u.restr.include||u.restr.aff||u.restr.or)return;const inc=u.restr.include;if(!inc.faction)return;if(Object.keys(inc).some(k=>!/^(faction|type|rank|unit|slot)$/.test(k)))return;
 if(inc.slot&&!good.some(([x])=>((x.upgrades||{})[inc.slot[0]]>0))){skip++;return}n++;
 good.forEach(([x,h])=>{const ty=(x.type||'').trim();const exp=inc.faction.some(f=>FM[f]===x.faction)&&(!inc.type||inc.type.some(t=>t===ty||(t==='Trooper'&&/Trooper$/.test(ty))))&&(!inc.rank||inc.rank.includes(x.rank))&&(!inc.unit||inc.unit.some(z=>z.toLowerCase()===x.name.toLowerCase()))&&(!inc.slot||inc.slot.every(s=>((x.upgrades||{})[s]>0)));
  chk('«'+u.name+'» en '+x.name+' ['+x.faction+' '+ty+' '+x.rank+']',bad(h,facN[x.faction],i)===!exp)});
 mercs.forEach(([x,h])=>chk('«'+u.name+'» (Mercenary no es de la facción) NO permitida en '+x.name,bad(h,facN[x.faction],i)))});
console.log('ORÁCULO 1042 (restr faction): '+nchk+' comprobaciones ('+n+' mejoras, '+skip+' sin unidad con ranura)');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
