// ORÁCULO 738 (Battlemaster: «The first time each Game this unit would expend a Heavy Weapon, Armament, or Ordnance Upgrade Card, that Upgrade Card is exhausted instead.») + barrido: toda mejora con «exhaust/expend» en su texto está referenciada en el motor.
const fs=require('fs');const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),AR=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const so=D.commands.find(c=>c.name==='Standing Orders').i;
// 1. barrido estático: mejoras con exhaust/expend sin ninguna referencia por nombre en js/ (excepto las que el motor trata por regla general documentada)
const src=fs.readdirSync(J).filter(f=>/\.js$/.test(f)&&!/test/.test(f)).map(f=>fs.readFileSync(J+f,'utf8')).join('\n');
const GENERAL={};// ninguna excepción: toda mejora que dice exhaust/expend debe aparecer por nombre
for(const up of D.upgrades){if(up.retired||!/\b(exhaust|expend)\b/i.test(up.txt||''))continue;tick('static');chk('«'+up.name+'» menciona exhaust/expend pero no aparece por nombre en el motor',GENERAL[up.name]||src.includes(up.name)||src.includes(up.name.replace(/'/g,'’')))}
// 2. Battlemaster
const host=D.units.findIndex(u=>u.dup_of==null&&u.name==='Mandalorian Leader'&&u.faction==='REBEL')>=0?D.units.findIndex(u=>u.dup_of==null&&u.name==='Mandalorian Leader'&&u.faction==='REBEL'):D.units.findIndex(u=>u.dup_of==null&&u.name==='Mandalorian Leader');
const BM=D.upgrades.findIndex(u=>u.name==='Battlemaster');const H=D.units[host];
const pick=(type)=>D.upgrades.findIndex(x=>x.type===type&&!x.retired&&AR.upgradeAllowed(x,H)&&x.name!=='Battlemaster');
const mk=(ups)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:host,upgrades:ups}],hand:[so]},{faction:'Empire',units:[{id:103}],hand:[so]}],5,{});return S.units[S.players[0].units[0]]};
for(const type of ['Heavy Weapon','Armament','Ordnance','Gear','Grenades']){const ui=pick(type);if(ui<0||!(H.upgrades||{})[type]){tick('skipslot');continue}const nm=D.upgrades[ui].name;
 const u=mk([BM,ui]);const lst=['Heavy Weapon','Armament','Ordnance'].includes(type);
 At.upExhaust(u,nm,true);tick('bm');chk('Battlemaster+'+type+' «'+nm+'»: 1.ª vez que se gasta (expend) → '+(lst?'exhausted (x)':'expended (X)'),u.upx[nm]===(lst?'x':'X'));
 if(lst){At.upExhaust(u,nm,true);tick('bm');chk('Battlemaster: la 2.ª vez en la partida ya es expend (X)',u.upx[nm]==='X');
  u.upx={};u.upx[nm]=undefined;delete u.upx[nm];At.upExhaust(u,nm,true);tick('bm');chk('Battlemaster: tras agotarse, una vez por PARTIDA (no se repone al enderezar)',u.upx[nm]==='X')}
 const v=mk([ui]);At.upExhaust(v,nm,true);tick('bm');chk('Sin Battlemaster «'+nm+'» ('+type+'): expend normal (X)',v.upx[nm]==='X')}
// una sola vez por unidad para TODAS sus cartas: si gasta una Armament, la siguiente (otra) ya es expend
{const a=pick('Armament'),o=pick('Ordnance'),hw=pick('Heavy Weapon');const ups=[BM].concat([a,o,hw].filter(x=>x>=0));const u=mk(ups);const ns=[a,o,hw].filter(x=>x>=0).map(x=>D.upgrades[x].name);if(ns.length>=2&&(H.upgrades.Armament>0||H.upgrades.Ordnance>0)){const [n1,n2]=ns.filter(n=>u.bmUps.includes(n));if(n1&&n2){At.upExhaust(u,n1,true);At.upExhaust(u,n2,true);tick('bm');chk('Battlemaster: «first time each Game» vale para la unidad: 2.ª carta distinta ya se gasta (X)',u.upx[n1]==='x'&&u.upx[n2]==='X')}}}
chk('cobertura '+JSON.stringify(cnt),cnt.static>10&&cnt.bm>=3);
console.log('ORÁCULO 738 (Battlemaster y barrido exhaust/expend): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x));
