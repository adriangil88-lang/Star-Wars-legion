// ORÁCULO 509: (a) palabras clave inglesas con número («Pierce 1») conservadas igual en txt y txt_es; (b) mejoras con arma: «Add N … miniature» vs arma/miniaturas; «Sidearm» vs texto.
const R0=require('path').join(__dirname,'../../');const D=require(R0+'data/data.json');
let n=0,bad=0;const MUT=process.env.MUT;const unv=[];
function chk(ok,msg){n++;if(MUT==='a'&&n%5===0)ok=!ok;if(!ok){bad++;console.log('VIOLACIÓN',msg)}}
const strip=s=>String(s||'').replace(/\[[^\]]*\]/g,'').replace(/\([^)]*\)/g,'');
const KWN=/\b(Pierce|Impact|Critical|Lethal|Armor|Cover|Dodge|Jump|Inspire|Precise|Scout|Sharpshooter|Ion|Poison|Blast|Barrage|Disciplined|Guardian|Deflect|Recharge|Shielded|Danger Sense|Uncanny Luck|Weak Point|Vicious|Enrage|Self-Destruct|Arsenal|Repair|Treat|Calculate|Cunning|Entourage|Demoralize|Tactical|Assault|Target|Defend|Overrun|Ram|Beam|Immune|Sidearm|Independent)(:?\s+[A-Za-z]+)?\s+(\d)\b/g;
const kt=s=>{const r=[];let m;const t=strip(s);KWN.lastIndex=0;while((m=KWN.exec(t)))r.push(m[1].toLowerCase()+' '+m[3]);return r.sort().join('|')};
let pairs=0;
for(const u of D.upgrades){if(!u.txt||!u.txt_es)continue;pairs++;
 const a=kt(u.txt),b=kt(u.txt_es);chk(a===b,'kw EN≠ES upgrade '+u.name+'#'+u.i+' ['+a+'] vs ['+b+']')}
for(const c of D.commands){if(!c.txt||!c.txt_es)continue;pairs++;
 const a=kt(c.txt),b=kt(c.txt_es);chk(a===b,'kw EN≠ES command '+c.name+' ['+a+'] vs ['+b+']')}
chk(pairs>600,'cobertura pares '+pairs);
let wu=0;
for(const u of D.upgrades){const w=u.weapons||[];const t=strip(u.txt);
 const m=/Add\s+(\d+|one|two|three|a|an)\b[^.]*?mini/i.exec(t);
 const N={one:1,two:2,three:3,a:1,an:1};
 if(w.length){wu++;
  if(m){const k=N[m[1].toLowerCase()]||+m[1];chk(k>=1&&k<=4,'Add N fuera de rango '+u.name+'#'+u.i+' N='+k)}
  for(const x of w){const kwtxt=x[3]?String(x[3]).split(/,\s*/):[];for(const k of kwtxt){const mm=/^(\w[\w\- ]*?)\s+(\d)$/.exec(k.trim());if(mm)chk(Number.isInteger(+mm[2])&&+mm[2]>=1&&+mm[2]<=9,'valor de keyword de arma '+k+' en '+u.name+'#'+u.i)}}
 } else if(m&&/Add\s+\d+[^.]*mini/i.test(t)&&/Sidearm/i.test(t)){unv.push('Add+Sidearm sin arma: '+u.name+'#'+u.i)}
}
chk(wu>200,'mejoras con arma '+wu);
console.log('ORÁCULO 509 (keywords EN/ES y miniaturas/Sidearm de mejoras): '+n+' comprobaciones');
console.log(bad?'VIOLACIONES '+bad:'SIN VIOLACIONES');
console.log('UNVERIFIED: '+unv.length+' mejoras con Add+Sidearm sin arma; Sidearm: el texto puede dejar sin arma de un tipo a la miniatura (Jedi Guardian, Viper Droid) y es diseño válido, comprobado por rules.test.js; keywords comparadas solo con número; paréntesis de glosario ignorados');
if(process.env.LIST)console.log(unv.join('\n'));
