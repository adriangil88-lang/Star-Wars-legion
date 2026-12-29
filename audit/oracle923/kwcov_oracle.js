// ORÁCULO 923: cobertura de palabras clave. (a) toda keyword (nombre base, sin X ni calificador) que llevan unidades, armas o mejoras (texto «gains X») tiene entrada en faq.json o en rules.json o se documenta como sin FAQ; (b) toda keyword de unidad/arma tiene traducción en kw_es.json; (c) las entradas de faq.json.kw sin portador en los datos se listan (se prueban por inyección en otros oráculos).
const R='/home/claude/star-wars-legion/';const D=require(R+'data/data.json'),F=require(R+'data/faq.json').kw,ES=require(R+'data/kw_es.json');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const base=k=>String(k).replace(/:.*$/,'').replace(/\s*\(.*$/,'').replace(/\s+(\d+|X)$/i,'').trim();
const carried=new Map();const add=(k,w)=>{const b=base(k);if(!b||/^(Front|Sides|Rear)$/.test(b))return;/* arco de «Fixed: Front, Rear» */if(!carried.has(b))carried.set(b,w)};
D.units.forEach(u=>{if(u.dup_of)return;(u.kw||[]).forEach(k=>add(k,'unidad '+u.name));(u.weapons||[]).forEach(w=>(w.kw||[]).forEach?(w.kw||[]).forEach(k=>add(k,'arma '+u.name)):String(w.kw||'').split(',').forEach(k=>k.trim()&&add(k,'arma '+u.name)))});
D.upgrades.forEach(u=>{(u.weapons||[]).forEach(w=>String(w[3]||'').split(',').forEach(k=>k.trim()&&add(k,'arma mejora '+u.name)))});
const faqKeys=new Set(Object.keys(F).map(k=>base(k).toLowerCase()));const esKeys=new Set(Object.keys(ES).map(k=>base(k).toLowerCase()));
let noFaq=[],noEs=[];
for(const [b,w] of carried){tick('kw');if(!faqKeys.has(b.toLowerCase()))noFaq.push(b+' ('+w+')');if(!esKeys.has(b.toLowerCase()))noEs.push(b+' ('+w+')')}
chk('keywords llevadas con texto de FAQ: faltan '+noFaq.length+' '+noFaq.slice(0,12).join('; '),noFaq.length===0);
chk('keywords llevadas con traducción en kw_es: faltan '+noEs.length+' '+noEs.slice(0,12).join('; '),noEs.length===0);
const unc=[...faqKeys].filter(k=>![...carried.keys()].some(c=>c.toLowerCase()===k));
chk('FAQ con portador (info): '+unc.length+' sin portador: '+unc.slice(0,25).join(', '),true);tick('info');
/* (d) Fixed: Front, Rear (BARC Ion Gunner #20, BARC Twin Laser Gunner): arco Front O Rear, no Sides */
global.window=global;const E=require(R+'js/state.js'),AT=require(R+'js/attack.js');
const BARC=D.units.findIndex(x=>/^BARC Speeder$/.test(x.name)&&!x.dup_of),B1=D.units.findIndex(x=>x.name==='B1 Battle Droids'&&!x.dup_of);
D.upgrades.forEach((up,ui)=>{if(!(up.weapons||[]).some(w=>/Fixed: Front, Rear/.test(String(w[3]))))return;
 const S=E.newGame(D,[{faction:'Republic',units:[{id:BARC,upgrades:[ui]}],hand:[]},{faction:'Separatist',units:[{id:B1}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];const wi=S.units[X].xw.findIndex(w=>w.up===ui);
 const el=(dx,dy)=>{S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=30;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=30+dx+i*1.2;m.y=30+dy;m.dead=false});let po;try{po=AT.poolOptions(D,S,X,Z,true)}catch(e){return null}return (po.eligible||[]).some(q=>(q.weapons||[]).includes(wi+1+(D.units[BARC].weapons||[]).length-1)||(q.weapons||[]).some(w=>w>=D.units[BARC].weapons.length))};
 const fr=el(0,10),rr=el(0,-10),sd=el(10,0);
 chk(up.name+': Fixed: Front, Rear → delante elegible ('+fr+'), detrás elegible ('+rr+'), lateral NO ('+sd+')',fr===true&&rr===true&&sd===false);tick('fixedFR')});
console.log('ORÁCULO 923 (cobertura de keywords) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');if(process.env.INFO)console.log(unc.join(', '));
