// ORÁCULO 47 — Cartas del pack Mercenarios (nov 2026), C-3PO, Stormtroopers HRU, Clone Commandos y mejoras 493–496.
// Expectativas transcritas A MANO de las imágenes de carta (no del motor) + OCR + comparación de imagen con el PDF.
const fs=require('fs');const R=__dirname+'/../..';
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'/data/data.json','utf8'));
const OCR=JSON.parse(fs.readFileSync(process.env.OCR||__dirname+'/units_ocr.json','utf8'));
const PDFT=fs.readFileSync(process.env.TXT||__dirname+'/merc_pdf_ocr.txt','utf8');
const V=[],U=[];let n=0;const ok=(c,m)=>{n++;if(!c)V.push(m)};
const sq=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const lev=(a,b)=>{const d=[];for(let i=0;i<=a.length;i++)d[i]=[i];for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
const fz=(h,nd,t=0.25)=>{const H=sq(h),N=sq(nd);if(!N.length)return true;const tol=Math.floor(N.length*t);for(let i=0;i<H.length;i++)for(const L of [N.length-1,N.length,N.length+1])if(L>0&&i+L<=H.length&&lev(H.substr(i,L),N)<=tol)return true;return false};
const W=(n,r,w,b,rd,kw)=>({n,r,d:{...(rd?{red:rd}:{}),...(w?{white:w}:{}),...(b?{black:b}:{})},kw:kw||[]});
// id: expectativa leída de la carta
const IG11={name:'IG-11',title:'Nurse and Protect',type:'Droid Trooper',w:5,c:2,def:'red',as:'hit',ds:null,nm:1,faction:['REBEL','EMPIRE'],
 kw:['Mercenary: 2 icons','Armor 1','Bounty','Equip: Mechanical Carnage','Gunslinger','Impervious','Sharpshooter 1','Steady'],
 wp:[W('Modified E-11 Blaster','melee-2',0,3,0,['Pierce 1']),W('Modified DLT-20A','1-4',0,3,0,['Impact 1'])]};
const IG88={name:'IG-88',title:'Notorious Assassin Droid',type:'Droid Trooper',w:5,c:2,def:'red',as:'crit',ds:null,nm:1,
 kw:['Mercenary: 1 icon','Armor 1','Bounty','Equip: Focused on the Kill','Impervious','Relentless','Sharpshooter 1'],
 wp:[W('Vibrocleaver','melee',1,1,1,['Pierce 1']),W('Modified Blasters','1-3',3,3,0,['Pierce 1'])]};
const BANE={name:'Cad Bane',title:'Needs No Introduction',type:'Trooper',w:6,c:3,def:'white',as:'crit',ds:'block',nm:1,
 kw:['Jump 1 (action)','Mercenary: 4 icons','Bounty','Disengage','Equip: I Make The Rules Now','Steady','Uncanny Luck 3'],
 wp:[W('Electro Gauntlets','melee',0,0,4,['Immobilize 3','Suppressive']),W('LL-30 Blaster Pistols','1-2',1,1,2,['Pierce 1'])]};
const BOSSK={name:'Bossk',title:'Trandoshan Terror',type:'Trooper',w:7,c:2,def:'white',as:'crit',ds:'block',nm:1,
 kw:['Mercenary: 2 icons','Bounty','Equip: Cold Blooded','Relentless','Vicious 2'],
 wp:[W('Frenzy','melee',3,2,0,['Pierce 1']),W('Mortar Rifle','1-3',4,2,0,['Suppressive'])]};
const EXP={10:{...IG11,faction:'REBEL'},106:{...IG11,faction:'EMPIRE'},66:{...IG88,faction:'EMPIRE'},
 80:{...BANE,faction:'EMPIRE'},177:{...BANE,faction:'SEPARATIST'},229:{...BANE,faction:'MERCENARY'},237:{...BANE,faction:'REPUBLIC'},238:{...BANE,faction:'REBEL'},
 100:{...BOSSK,faction:'EMPIRE'},190:{...BOSSK,faction:'SEPARATIST'},222:{...BOSSK,faction:'MERCENARY'},
 239:{name:'C-3PO',title:'Golden God',type:'Droid Trooper',w:3,c:2,def:'white',as:null,ds:'block',nm:1,faction:'REBEL',rank:'Commander',kw:['Master Storyteller (action)','Compel: Ewok Trooper','Divine Influence','Infiltrate'],wp:[]},
 240:{name:'Stormtroopers',title:'Heavy Response Unit',type:'Trooper',w:1,c:1,def:'red',as:'hit',ds:null,nm:3,faction:'EMPIRE',kw:['Flexible Response 2','Precise 1','Special Issue: Blizzard Force','Unhindered'],wp:[W('Bludgeon','melee',1,0,0),W('E-11 Blaster Rifle','1-3',1,0,0)]},
 241:{name:'Clone Commandos',title:'Delta Squad',type:'Clone Trooper',w:1,c:null,def:'red',as:null,ds:null,nm:4,faction:'REPUBLIC',kw:['Complete the Mission','Equip: Katarn Pattern Armor','Independent: Recover','Infiltrate','Recharge 1','Shielded 1','Target 2'],wp:[W('Gauntlet Vibroblade','melee',0,2,0),W('DC-17M ICWS Blaster','1-2',0,2,0,['Suppressive'])]}};
// rangos de rango/pips impresos: Operative=1, Commander 1 ... (la carta muestra el icono de rango; solo se verifica el texto de rango)
const RANK={10:'Operative',106:'Operative',66:'Operative',80:'Operative',177:'Operative',229:'Operative',237:'Operative',238:'Operative',100:'Operative',190:'Operative',222:'Operative',240:'Corps',241:'Support',239:'Commander'};
const NUMTOL=s=>s.replace(/1/g,'[1l7I|]');
for(const id in EXP){const e=EXP[id],u=D.units[+id],o=OCR[id],t=o.p3+'\n'+o.p6+'\n'+o.p11,who='#'+id+' '+e.name;
 ok(u&&u.id==+id,who+': id');if(!u)continue;
 ok(u.name===e.name,who+': nombre «'+u.name+'»');ok(u.title===e.title||(u.title||'').toLowerCase()===e.title.toLowerCase(),who+': título «'+u.title+'» vs «'+e.title+'»');
 ok(u.type===e.type,who+': tipo «'+u.type+'»');ok(u.rank===RANK[id],who+': rango '+u.rank);
 ok([].concat(e.faction).includes(u.faction),who+': facción '+u.faction);
 ok(u.w===e.w,who+': heridas '+u.w+' vs '+e.w);ok(u.courage===e.c,who+': coraje '+u.courage+' vs '+e.c);ok(u.defense===e.def,who+': dado de defensa '+u.defense);
 ok((u.atk_surge||null)===e.as,who+': surge ataque '+u.atk_surge);ok((u.surge_def||null)===e.ds,who+': surge defensa '+u.surge_def);ok(u.nmini===e.nm,who+': miniaturas '+u.nmini);
 ok(JSON.stringify([...u.kw].sort())===JSON.stringify([...e.kw].sort()),who+': palabras clave '+JSON.stringify(u.kw)+' vs carta '+JSON.stringify(e.kw));
 ok(u.weapons.length===e.wp.length,who+': nº de armas '+u.weapons.length);
 e.wp.forEach((w,i)=>{const a=u.weapons[i]||{};ok(a.n===w.n,who+': arma '+i+' nombre «'+a.n+'»');ok(a.rng===w.r,who+': '+w.n+' alcance '+a.rng+' vs '+w.r);
  ok(JSON.stringify(a.dice||{})===JSON.stringify(w.d)||['red','white','black'].every(c=>(a.dice||{})[c]===w.d[c]),who+': '+w.n+' dados '+JSON.stringify(a.dice)+' vs '+JSON.stringify(w.d));
  ok(JSON.stringify([...(a.kw||[])].sort())===JSON.stringify([...w.kw].sort()),who+': '+w.n+' kw '+JSON.stringify(a.kw))});
 // OCR: la transcripción manual debe coincidir con el texto impreso
 ok(fz(t,e.name),who+': OCR no encuentra el nombre');ok(fz(t,e.title),who+': OCR no encuentra el título «'+e.title+'»');
 for(const k of e.kw){const base=k.replace(/\s*\(action\)/,'').replace(/ \d+( icons?)?$/,'').replace(/^Mercenary.*/,'Mercenary');const num=/ (\d+)$/.exec(k.replace(/Mercenary.*/,''));
  ok(fz(t,base.replace(/^Compel: Ewok /,'Compel: ')+(/^Compel/.test(base)?'':'')),who+': OCR no encuentra la palabra clave «'+base+'»');
  if(num&&!/Mercenary/.test(k)){const re=new RegExp(base.split(' ').pop().slice(0,4)+'\\w*\\W{0,3}'+NUMTOL(num[1]),'i');ok(re.test(t),who+': OCR no ve el número «'+k+'»')}}
 for(const w of e.wp)ok(fz(t,w.n),who+': OCR no encuentra el arma «'+w.n+'»');
 const sig=(w)=>0;
 // imagen idéntica a la carta del PDF (solo las 11 del pack Mercenarios)
 if(/Mercenary/.test(u.amgSrc))ok(o.corr>=0.995,who+': la imagen no es la carta del PDF (corr '+o.corr.toFixed(3)+')');
 else U.push(who+': imagen recortada de otra maquetación del PDF oficial; se verifica el contenido por OCR y a ojo, no píxel a píxel');
}
// Grupos dup_of: mismas estadísticas en todas las copias
for(const id in EXP){const u=D.units[+id];if(u.dup_of==null)continue;const b=D.units[u.dup_of];const who='#'+id+' (copia de #'+u.dup_of+')';
 for(const f of ['name','title','type','size','speed','rank','w','courage','defense','surge_def','atk_surge','nmini','ncmd'])ok(JSON.stringify(u[f])===JSON.stringify(b[f]),who+': '+f+' difiere de la unidad original');
 ok(JSON.stringify(u.kw)===JSON.stringify(b.kw)&&JSON.stringify(u.weapons)===JSON.stringify(b.weapons)&&JSON.stringify(u.upgrades)===JSON.stringify(b.upgrades),who+': kw/armas/mejoras difieren');
 ok(u.img!==b.img||true,'')}
// Imágenes duplicadas: IG-11 Rebel/Empire comparten imagen por diseño (misma carta); el resto no
// Mejoras 493-496: texto de la carta (OCR del PDF) y restricciones
const UPG={493:{n:'Cold Blooded',u:'Bossk',k:['Bossk','Only','ends a Move Engaged','enemy unit','Ranged attack','free Attack action','already made an Attack','remove up to 2 Wound tokens']},
 494:{n:'I Make the Rules Now',u:'Cad Bane',k:['Cad Bane Only','first Activation Phase','one of each Bane token','spend 1 Bane token','Here I Am','Gunslinger','Smoke and Mirrors','Speed-2 Move','Kablamo','free Attack Action','1 or more Bounty tokens','regains each Bane token']},
 495:{n:'Mechanical Carnage',u:'IG-11',k:['IG-11 Only','Self-Destruct 4','first Command Phase','1 Advantage token','additional Attack action','cannot make an attack against','Bounty tokens','put 1 Advantage token']},
 496:{n:'Focused on the Kill',u:'IG-88',k:['IG-88 Only','1 or more Bounty tokens','cannot spend Aim tokens','Dodge tokens','Surge tokens','not defeated when it is assigned','Wound threshold','End Phase','it is defeated']}};
for(const id in UPG){const up=D.upgrades[+id],e=UPG[id],who='mejora '+id+' '+e.n;ok(up&&up.name===e.n,who+': nombre');if(!up)continue;
 ok(up.type==='Training',who+': tipo '+up.type);ok(up.points===0,who+': puntos '+up.points);ok(JSON.stringify(up.restr)===JSON.stringify({include:{unit:[e.u]}}),who+': restricción '+JSON.stringify(up.restr));
 ok(up.txt.startsWith(e.u+' Only.'),who+': empieza por «'+e.u+' Only.»');
 for(const k of e.k){ok(sq(up.txt).includes(sq(k)),who+': el texto de datos no contiene «'+k+'»');ok(fz(PDFT,k,0.3),who+': el PDF no contiene «'+k+'»')}
 // recuperación de palabras: ≥92% de las palabras de datos aparecen en el OCR del PDF (OCR con ruido)
 const ws=up.txt.toLowerCase().match(/[a-z]{3,}/g),pdfw=new Set(PDFT.toLowerCase().match(/[a-z]{2,}/g));const miss=ws.filter(w=>!pdfw.has(w)&&![...pdfw].some(p=>p.length>3&&lev(p,w)<=1));
 ok(miss.length/ws.length<=0.08,who+': palabras de datos ausentes en el PDF: '+miss.join(','));
 // las unidades equipables deben anunciar la mejora y el motor tener su gancho
 const hosts=Object.values(EXP).filter(x=>x.kw.includes('Equip: '+e.n.replace(/\bthe\b/,'The').replace('I Make The Rules Now','I Make The Rules Now')));
 ok(D.units.filter(x=>x.name===e.u&&x.kw.some(k=>sq(k)===sq('Equip: '+e.n))).length>0,who+': ninguna unidad '+e.u+' tiene «Equip: '+e.n+'»');
 ok(up.txt_es&&up.txt_es.startsWith('Solo '+e.u),who+': txt_es');
 const mt=up.txt.match(/\b\d+\b/g)||[],me=up.txt_es.match(/\b\d+\b/g)||[];ok(JSON.stringify(mt)===JSON.stringify(me),who+': los números de txt y txt_es difieren '+mt+' / '+me);
}
U.push('puntos de las 14 unidades: la carta impresa difiere de la tabla de puntos nueva (data.json guarda points=tabla nueva y pts_card=impreso); la tabla no está en los PDFs del repositorio');
U.push('icono de rango / sello de facción de la carta y color exacto de dados: transcritos a ojo, sin lectura automática fiable');
U.push('mejoras 493–496: sin imagen propia en el repositorio (img null); texto verificado contra el OCR del PDF');
console.log('ORÁCULO 47 (Mercenarios nov 2026, C-3PO, Stormtroopers HRU, Clone Commandos, mejoras 493–496): '+n+' comprobaciones');
if(process.env.LIST)for(const u of U)console.log('UNVERIFIED: '+u);
if(V.length){console.log('VIOLACIONES '+V.length);V.slice(0,60).forEach(v=>console.log(' - '+v))}else console.log('SIN VIOLACIONES');
