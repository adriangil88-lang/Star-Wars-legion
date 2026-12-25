// Oráculo 149 (independiente): MEJORAS que «gain» palabras clave fijas — «<Restricción> Only. This unit gains K1, K2 and K3.» (40 mejoras de texto simple).
// Para cada una: unidad que cumple la restricción (unit exacta o tipo+facción), equipada con la mejora, y se comprueba con Attack.ukw que TODAS
// las palabras clave del texto están activas (parseadas con analizador propio, incl. «AI: Attack, Move» y «Coordinate: Trooper»).
// Además: SIN la mejora la unidad no tiene esa palabra clave añadida por ella (control negativo: se comparan las dos listas).
// Mutaciones: MUT=drop (quita la última kw), extra (añade una kw que no está en el texto).
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'testprio.js')(require(J+'state.js'));const At=require(J+'attack.js');
const V={};const viol=(id,m)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;if(V[id].ej.length<20)V[id].ej.push(m.slice(0,220))};
const nk=s=>(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const ups=D.upgrades.filter(x=>!x.retired&&/^[^.]*Only\.\s*This unit gains? [A-Z][^.]*\.\s*$/i.test(x.txt||''));
const so=D.commands.find(c=>c.name==='Standing Orders').i;
function kws(txt){let b=/This unit gains? ([^.]*)\./i.exec(txt)[1].replace(/\((?!free action)[^)]*\)/g,'').trim();
 const ai=/^AI: ([A-Za-z, ]+)$/.exec(b);if(ai)return ['AI: '+ai[1].trim()];
 const co=/^(Coordinate|Direct|Transport|Entourage|Teamwork|Tempted|Counterpart|Independent): (.+)$/i.exec(b);if(co)return [b];
 return b.split(/, and |, | and /).map(s=>s.trim().replace(/^\[free action\] (.+)$/i,'$1 (free action)')).filter(Boolean)}
const unv=[];let N=0;
for(const up of ups){
 const inc=(up.restr&&up.restr.include)||{};let cand;
 if(inc.unit)cand=D.units.findIndex(u=>!u.dup_of&&inc.unit.some(n=>nk(n)===nk(u.name)));
 else if(inc.type)cand=D.units.findIndex(u=>!u.dup_of&&inc.type.some(t=>nk(String(u.type||'').trim()).endsWith(nk(t)))&&(!inc.faction||inc.faction.some(f=>String(u.faction).toLowerCase()===f.toLowerCase())));
 else{unv.push(up.name+': restricción por alineamiento/otra, sin unidad canónica');continue}
 if(cand<0){unv.push(up.name+': no se encontró unidad que cumpla la restricción');continue}
 const du=D.units[cand];const fac=String(du.faction).replace(/^./,c=>c)||'Empire';
 const ui=D.upgrades.indexOf(up);const upIdx=up.i!=null?D.upgrades.findIndex(x=>x.i===up.i):ui;
 const want=kws(up.txt);
 let S0,S1;try{
  const army=(withUp)=>({faction:{EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist',MERCENARY:'Mercenary'}[String(du.faction).toUpperCase()]||'Empire',units:[Object.assign({id:cand},withUp?{upgrades:[upIdx]}:{})],hand:[so]});
  const foe={faction:'Rebel',units:[{id:D.units.findIndex(u=>u.name==='Luke Skywalker'&&!u.dup_of)}],hand:[so]};
  S0=E.newGame(D,[army(false),foe],5,{});S1=E.newGame(D,[army(true),foe],5,{})}catch(e){unv.push(up.name+': no se pudo montar la escena ('+e.message.slice(0,60)+')');continue}
 const k0=At.ukw(D,S0.units[S0.players[0].units[0]]),u1=S1.units[S1.players[0].units[0]]; let k1=At.ukw(D,u1);if(process.env.MUT==='extra')want.push('Zzyzx');if(process.env.MUT==='drop'){k1=k1.filter(k=>nk(k)!==nk(want[0]));u1.surgeAtk=null;u1.surgeDef=null}
 N++;
 for(const w of want){const lw=w.toLowerCase();const sm=/^Surge: ?(crit|hit|block)$/i.exec(w);const has=sm?(sm[1].toLowerCase()==='block'?u1.surgeDef==='block':u1.surgeAtk===sm[1].toLowerCase()):k1.some(k=>String(k).toLowerCase()===lw||String(k).toLowerCase().startsWith(lw+' ')||nk(k)===nk(w)||(/^(coordinate|direct|transport)/i.test(w)&&String(k).toLowerCase().startsWith(lw.split(':')[0])));
  const had0=sm?false:k0.some(k=>nk(k)===nk(w));
  if(!has)viol('MISSING',up.name+' ('+du.name+'): falta «'+w+'»; tiene '+JSON.stringify(k1.slice(-8)));else if(had0)unv.push(up.name+': «'+w+'» ya la tiene la unidad sin la mejora (no distingue)')}
}
const ks=Object.keys(V);
console.log('ORÁCULO 149 (mejoras que dan palabras clave fijas): '+ups.length+' mejoras, '+N+' comprobadas');
if(ks.length){console.log('VIOLACIONES '+ks.reduce((a,k)=>a+V[k].n,0));ks.forEach(k=>{console.log(' ['+k+'] '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))})}else console.log('SIN VIOLACIONES');
const u=[...new Set(unv)];console.log('UNVERIFIED: '+u.length);if(process.env.LIST)u.forEach(x=>console.log('  - '+x));
