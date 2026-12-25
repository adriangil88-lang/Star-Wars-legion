// ORÁCULO 161: Out of the Shadows (Children of the Watch): tras el ataque, la ficha de Orden boca arriba del defensor vuelve barajada a su reserva y gana 1 Supresión
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CC=require(J+'cardcmd.js');
let V=[],N=0;const c=D.commands.find(x=>x.name==='Out of the Shadows'),so=D.commands.find(x=>x.name==='Standing Orders').i;
if(!/shuffles that unit's Order token into their Order Pool, then the defending unit gains 1 Suppression token/.test(c.txt.replace(/’/g,"'")))V.push('TXT cambió');
const dd=D.units.findIndex(u=>u.name==='Din Djarin (CotW)'&&!u.dup_of),st=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
function run(card,faceup,aff){const S=E.newGame(D,[{faction:'Rebel',units:[{id:dd}],hand:[card,so]},{faction:'Empire',units:[{id:st}],hand:[so]}],5,{});
 const a=S.units[S.players[0].units[0]],t=S.units[S.players[1].units[0]],tid=S.players[1].units[0];[a,t].forEach(u=>u.deployed=true);if(aff)a.aff=aff;S.players[0].played=card;CC.onReveal(D,S,{rnd:()=>0.5},[]);
 t.order=faceup?{rank:'Corps',faceup:true}:{rank:'Corps',faceup:false};t.activated=true;const n0=S.players[1].pool.length,s0=t.tokens.suppression||0;
 S.cur={uid:S.players[0].units[0],actions:1,done:['attack']};S.pend=[];CC.afterAttack(D,S,{rnd:()=>0.5},0,S.players[0].units[0],tid,{ranged:true,wounds:0},[]);
 return {pool:S.players[1].pool.length-n0,sup:(t.tokens.suppression||0)-s0,order:t.order}}
for(const [card,fu,aff,wp,ws] of [[c.i,true,null,1,1],[c.i,false,null,0,0],[c.i,true,'Clan Wren',0,0],[so,true,null,0,0]]){N++;let r=run(card,fu,aff);if(process.env.MUT==='o'&&card===c.i&&fu&&!aff)r.sup=0;
 if(r.pool!==wp||r.sup!==ws)V.push('carta '+(card===c.i)+' faceup '+fu+' aff '+aff+': pool '+r.pool+'/'+wp+' sup '+r.sup+'/'+ws);if(wp&&r.order)V.push('la ficha sigue en la unidad')}
console.log('ORÁCULO 161 (Out of the Shadows): '+N+' escenas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: 1 (DIVULGE: Infiltrate a hasta 2 unidades [Children of the Watch])');
