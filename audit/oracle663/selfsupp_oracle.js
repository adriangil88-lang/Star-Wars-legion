// ORÁCULO 663: ganar Supresión voluntaria por efecto de carta/misión respeta «no puede ser Suprimida» (noSupp) y Vehículo / Coraje «-»: Latent Power (CF.effects.latent) y Caught in the Act (CF.effects.caSup: n = fichas realmente ganadas).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
function mk(id,cr){const S=E.newGame(D,[{faction:'Empire',units:[{id},{id:103},{id:103}],hand:[]},{faction:'Rebel',units:[{id:47}],hand:[]}],5);
 const ks=Object.keys(S.units);const u=ks[0];for(const k of ks)S.units[k].deployed=true;S.units[u].minis.forEach((m,i)=>{m.x=10;m.y=10+i*2;m.ang=0});S.units[ks[1]].minis.forEach((m,i)=>{m.x=14;m.y=10+i*2;m.ang=0});S.units[ks[2]].minis.forEach((m,i)=>{m.x=18;m.y=10+i*2;m.ang=0});
 if(cr){S.cmdRound=cr;S.units[u].order={rank:'Corps',faceup:true}}S.round=1;S.pend=[];return{S,u}}
function latent(id,cr){const{S,u}=mk(id,cr);const ev=[];CF.effects.latent(D,S,{rnd:()=>0.9},{p:0,data:{uid:u}},{choice:'use'},ev);return S.units[u].tokens.suppression||0}
function ca(id,n,cr){const{S,u}=mk(id,cr);const ev=[];CF.effects.caSup(D,S,{rnd:()=>0.9},{p:0,data:{cid:u}},{choice:String(n)},ev);return{sup:S.units[u].tokens.suppression||0,pend:(S.pend||[]).length,max:(S.pend&&S.pend[0]&&S.pend[0].max)||0}}
const ST=103,VEH=D.units.findIndex(u=>/Vehicle$/.test((u.type||'').trim())&&u.faction==='EMPIRE');
const noS=[{p:0,noSupp:true}];
const tests=[
 ['Latent Power con Stormtroopers (Coraje 1): gana 1 Supresión',()=>latent(ST),1],
 ['Latent Power con noSupp (Rebellions Are Built on Hope, Orden boca arriba): no gana',()=>latent(ST,noS),0],
 ['Caught in the Act, 2 Supresión a Stormtroopers: gana 2',()=>ca(ST,2).sup,2],
 ['Caught in the Act gana 2: se ofrece elegir hasta 2 unidades aliadas',()=>ca(ST,2).max,2],
 ['Caught in the Act con noSupp: no gana',()=>ca(ST,2,noS).sup,0],
 ['Caught in the Act con noSupp: no se ofrece ninguna Orden/Move (0 fichas ganadas)',()=>ca(ST,2,noS).pend,0],
 ['Caught in the Act con Vehículo: no gana Supresión',()=>ca(VEH,2).sup,0]];
for(const[nm,f,ex] of tests){tick('Q');let x;try{x=f()}catch(er){x='ERR '+er.message}chk(nm+': esperado '+ex+' motor '+x,x===ex)}
chk('cobertura '+JSON.stringify(cnt)+' veh '+VEH,cnt.Q===7&&VEH>=0);
console.log('ORÁCULO 663 (Supresión voluntaria: noSupp/Vehículo): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: ofrecer Latent/Caught in the Act a unidades que no pueden ganar Supresión (la oferta en sí), resultado del dado de Latent Power, Orden/Move concedidos por Caught in the Act.');
