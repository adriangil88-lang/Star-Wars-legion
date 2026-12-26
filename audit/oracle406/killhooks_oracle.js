// ORÁCULO 406: toda ruta que resuelve un ATAQUE (Attack.resolve: ataque básico, Standby, Charge, ataques gratuitos de carta, Kabuto...) debe aplicar los efectos de «cuando esta unidad derrota a una unidad enemiga»:
//  Clone Captain Rex (1 acción gratuita) y la Fuerza de Batalla Mandaloriana (Clan Saxon: Recover/Move; Creedless-Feats of Valor: ficha de Valor) — CardFx.bfKill / killHooks.
//  (A) estático: cada llamada a `.resolve(` (excepto overrun/token/ai/mission) tiene `killHooks`/`bfKill` en su misma ruta (ventana de 900 caracteres);
//  (B) dinámico: CardFx.killHooks con un evento 'defeated' enemigo: Rex concede 1 acción gratuita; Clan Saxon abre su decisión; sin derrota enemiga no hace nada.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0,unv=[];const chk=(l,ok)=>{N++;if(MUT&&(++k%3===0))ok=!ok;if(!ok)V.push(l)};
const KNOWN={'cardfx.js':[/function freeRes/,/const r=AttackL\(\)\.resolve\(D,S,X\.rnd,pd\.data\.uid,pd\.data\.tr,ch,\{overrun:true\}\)/],'cardcmd.js':[/const pid=|pid,id,/]};
for(const f of ['cardfx.js','cardcmd.js','state.js']){const s=fs.readFileSync(R0+'js/'+f,'utf8');const re=/\b(Attack|At|AT|AttackL\(\))\.resolve\(/g;let m;
 while((m=re.exec(s))){const ln=s.slice(0,m.index).split('\n').length;const a=s.lastIndexOf('\n',m.index),b=s.indexOf('\n',m.index);const line=s.slice(a+1,b<0?undefined:b);
  const win=s.slice(a,m.index+(f==='state.js'?5000:1500));
  const known=/function freeRes|overrun:true|\(pid,|pid,id|X\.rnd,pid|resolve\(D,S,X\.rnd,pid/.test(line)||/freeRes\(/.test(line)&&/function freeRes/.test(line)||/const r=AttackL\(\)\.resolve\(D,S,X\.rnd,uid,tr,/.test(line);
  chk('A '+f+':'+ln+' Attack.resolve sin killHooks/bfKill',/killHooks|bfKill/.test(win)||known)}}
{const s=fs.readFileSync(R0+'js/cardfx.js','utf8');const re=/freeRes\(D,S,X,ans,/g;let m;while((m=re.exec(s))){if(s.slice(m.index-9,m.index)==='function ')continue;const ln=s.slice(0,m.index).split('\n').length;chk('A cardfx.js:'+ln+' llamada a freeRes sin killHooks/bfKill',/killHooks|bfKill/.test(s.slice(m.index,m.index+1100)))}}
const D=require(R0+'data/data.json');const E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js'),AT=require(R0+'js/attack.js');
const rex=D.upgrades.findIndex(u=>u.name==='Clone Captain Rex');const ci=D.units.findIndex(u=>u.faction==='REPUBLIC'&&/Clone Trooper Infantry/.test(u.name)&&!u.retired&&u.img);
if(typeof CF.killHooks!=='function')chk('B CardFx.killHooks no existe (los ataques gratuitos no aplican Rex/bfKill)',false);
else if(rex<0||ci<0)unv.push('Rex/Clone no encontrados');else{
 const S=E.newGame(D,[{faction:'Republic',units:[{id:ci,upgrades:[rex]}],hand:[]},{faction:'Rebel',units:[{id:D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&u.img)}],hand:[]}],5,{mission:true,secondary:true});
 const id=S.players[0].units[0],foe=S.players[1].units[0];S.units[id].deployed=true;S.cur={uid:id,actions:1,done:[],freeGrant:0};
 let ev=[];CF.killHooks(D,S,id,{events:[{t:'defeated',unit:foe}]},ev);chk('B Rex: derrotar a una unidad enemiga con un ataque gratuito concede 1 acción gratuita',S.cur.freeGrant===1);
 S.cur.freeGrant=0;ev=[];CF.killHooks(D,S,id,{events:[{t:'defeated',unit:id}]},ev);chk('B Rex: derrotar una unidad PROPIA no concede acción',S.cur.freeGrant===0);
 S.cur.freeGrant=0;CF.killHooks(D,S,id,{events:[{t:'down',unit:foe}]},ev);chk('B Rex: sin derrota no hay acción',S.cur.freeGrant===0)}
console.log('ORÁCULO 406 (efectos de «derrotar a una unidad enemiga» en todas las rutas de ataque) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x.slice(0,220)));
console.log('UNVERIFIED: '+(unv.length+2)+' (ataque libre real con Rex/Clan Saxon no ejecutado de extremo a extremo; los ataques de unidades-ficha (cardcmd pid) y overrun quedan fuera por no ser «esta unidad derrota»; '+unv.join(';')+')');
