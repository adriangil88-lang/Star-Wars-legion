// ORÁCULO 925: toda palabra clave de UNIDAD con calificador («X: qualifier») pertenece a una familia conocida y el motor la referencia; las familias con calificador de tipo de unidad (Direct, Coordinate, Compel, Aid, Guidance, Detachment, Retinue, Entourage, Guardian, Teamwork, Associate) tienen calificador no vacío.
const R='/home/claude/star-wars-legion/',fs=require('fs');const D=require(R+'data/data.json');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const FAM=['Mercenary','Independent','Guidance','Coordinate','Immune','Equip','Aid','Weak Point','Hover','Entourage','Detachment','Teamwork','Retinue','Eyes on the Prize','Repair','Direct','Special Issue','Compel','Advanced Targeting','Associate','Pulling the Strings','Guardian','AI','This Is the Way'];
const QUAL=['Guidance','Coordinate','Aid','Entourage','Detachment','Teamwork','Retinue','Direct','Compel','Associate','Guardian'];
const src=['attack','state','cardfx','cardcmd','ai','army','mission','rules'].map(f=>{try{return fs.readFileSync(R+'js/'+f+'.js','utf8')}catch(e){return ''}}).join('\n');
const fams=new Map();
D.units.forEach(u=>{if(u.dup_of)return;(u.kw||[]).forEach(k=>{const m=/^([^:]+?)(?:\s+\d+|\s+N|\s+X)?:\s*(.*)$/.exec(k);if(!m)return;const f=m[1].trim(),q=m[2].trim();tick('kw');if(!fams.has(f))fams.set(f,u.name);if(QUAL.includes(f))chk(u.name+': «'+k+'» tiene calificador',q.length>0)})});
for(const [f,w] of fams){chk('familia «'+f+'» ('+w+') conocida',FAM.includes(f));chk('familia «'+f+'» referenciada en el motor',src.includes(f))}
console.log('ORÁCULO 925 (keywords de unidad con calificador) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
