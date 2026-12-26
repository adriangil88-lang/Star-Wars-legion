// ORÁCULO 408: más efectos de «cuando una unidad ATACA / es derrotada por un ataque» (no «Attack action») viven SOLO en CardFx.atkPost y por tanto valen en el ataque básico y en los ataques gratuitos de carta:
//  Tempted (FAQ: unidad aliada derrotada por un ataque enemigo con el atacante a Range 3 → ataque gratuito o Movimiento Speed 2, 1 vez por Ronda), Caught in a Web (Ploy → 2 Supresión), Ataru Mastery (+1 Dodge al atacar, +1 Aim al defender),
//  Mandalorians Are Stronger Together (Aim/Dodge gastados + otra unidad con el keyword a Range 2), Luke Skywalker (mejora: tras atacar, una unidad aliada a Range 2 quita hasta 2 Supresión).
//  (A) estático: ninguno de esos efectos se implementa fuera de atkPost (salvo los manejadores de la decisión y datos);  (B) dinámico: CardFx.killHooks (ataque gratuito) los aplica, con controles negativos (lejos / ya usado esta Ronda).
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0,unv=[];const chk=(l,ok)=>{N++;if(MUT&&(++k%3===0))ok=!ok;if(!ok)V.push(l)};
const pats={'Tempted':/hasK\([^)]*\/\^Tempted\$\/i\)/,'Caught in a Web':/upHas\([^)]*'Caught in a Web'\)/,'Ataru Mastery':/hasK\([^)]*\/\^Ataru Mastery\$\/i\)/,'MAS':/MAS=\/\^Mandalorians Are Stronger Together\$\/i/,'Luke Skywalker':/upHas\([^)]*'Luke Skywalker'\)/};
for(const nm in pats)for(const f of ['state.js','cardfx.js','cardcmd.js','tfx.js','attack.js','ai.js']){const s=fs.readFileSync(R0+'js/'+f,'utf8');const re=new RegExp(pats[nm].source,'g');let m;
  while((m=re.exec(s))){const before=s.slice(0,m.index);const fnStart=before.lastIndexOf('function atkPost');const inAtkPost=fnStart>=0&&before.indexOf('\nfunction ',fnStart+10)<0&&f==='cardfx.js';
   chk('A «'+nm+'» implementada fuera de CardFx.atkPost en '+f+':'+before.split('\n').length,inAtkPost)}}
{const c=fs.readFileSync(R0+'js/cardfx.js','utf8');chk('A killHooks llama a atkPost',/function killHooks[^\n]*atkPost\(/.test(c));const s=fs.readFileSync(R0+'js/state.js','utf8');chk('A el ataque básico llama a atkPost con el resultado completo',/CardFx\.atkPost\(D,S,a\.uid,r,ev\)/.test(s))}
const D=require(R0+'data/data.json');const E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js');
const idx=n=>D.units.findIndex(u=>u.name===n&&!u.retired);const ANA=D.units.findIndex(u=>!u.retired&&JSON.stringify(u.kw||'').includes('Tempted')),KAM=idx('Ki-Adi-Mundi'),REB=D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&u.img);
const ci=D.units.findIndex(u=>u.faction==='REPUBLIC'&&/Clone Trooper Infantry/.test(u.name)&&!u.retired&&u.img);
if(typeof CF.killHooks!=='function'||typeof CF.atkPost!=='function')chk('B CardFx.atkPost/killHooks no existen',false);
else if([ANA,KAM,REB,ci].some(x=>x<0))unv.push('unidades de prueba no encontradas');else{
 const mk=(a,b)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:REB}],hand:[]},{faction:'Republic',units:b.map(id=>({id})),hand:[]}],7,{mission:true});const place=(u,x,y)=>u.minis.forEach((m,i)=>{m.x=x+i*0.9;m.y=y;m.ang=0});
  S.players.forEach(p=>p.units.forEach(i=>S.units[i].deployed=true));return {S,place}};
 const evs=(att,def,extra)=>({events:[{t:'atkSum',atk:att,def:def,ranged:true}].concat(extra||[])});
 // Tempted
 {const {S,place}=mk(0,[ANA,ci]);const att=S.players[0].units[0],ana=S.players[1].units[0],vic=S.players[1].units[1];place(S.units[att],20,20);place(S.units[ana],26,20);place(S.units[vic],60,20);S.round=2;S.pend=S.pend||[];S.pend.length=0;
  CF.killHooks(D,S,att,evs(att,vic,[{t:'defeated',unit:vic}]),[]);chk('B ataque gratuito: Tempted a Range ≤3 abre la decisión',S.pend.some(q=>q.eff==='tempted'));
  S.pend.length=0;place(S.units[ana],80,80);CF.killHooks(D,S,att,evs(att,vic,[{t:'defeated',unit:vic}]),[]);chk('B Tempted a más de Range 3: nada',!S.pend.some(q=>q.eff==='tempted'));
  S.pend.length=0;place(S.units[ana],26,20);S.units[ana].temptRd=S.round;CF.killHooks(D,S,att,evs(att,vic,[{t:'defeated',unit:vic}]),[]);chk('B Tempted ya usado esta Ronda: nada',!S.pend.some(q=>q.eff==='tempted'))}
 // Ataru Mastery (atacante y defensor)
 {const {S,place}=mk(0,[KAM,ci]);const att=S.players[0].units[0],kam=S.players[1].units[0];place(S.units[att],20,20);place(S.units[kam],24,20);const K=S.units[kam],A0=S.units[att];K.tokens.aim=0;K.tokens.dodge=0;
  CF.killHooks(D,S,att,evs(att,kam),[]);chk('B ataque gratuito: Ataru Mastery defensor gana 1 Aim',K.tokens.aim===1);
  K.tokens.dodge=0;CF.killHooks(D,S,kam,evs(kam,att),[]);chk('B ataque gratuito: Ataru Mastery atacante gana 1 Dodge',K.tokens.dodge===1)}
 // (C) Independent «Aim 1 or Dodge 1»: la decisión del jugador llega a applyIndep con la firma real (fallo #77: el wrapper de mkX/API conservaba la firma antigua (U,t))
 {const {S}=mk(0,[KAM,ci]);const uid=S.players[1].units[0];S.pend=S.pend||[];S.pend.length=0;S.turn=1;CF.push(S,{k:'choice',p:1,eff:'indep',opts:['Aim 1','Dodge 1'],data:{uid}});const a0=S.units[uid].tokens.dodge||0;
  const r=E.apply(D,S,{t:'decide',p:1,choice:'Dodge 1'});chk('C Independent «Dodge 1» se resuelve sin error ('+(r.error||'')+')',!r.error);chk('C Independent «Dodge 1» concede 1 Dodge',!r.error&&(r.state.units[uid].tokens.dodge||0)===a0+1);
  const src=fs.readFileSync(R0+'js/state.js','utf8');chk('C ningún wrapper applyIndep con la firma antigua (U,t)',!/applyIndep:\(U,t\)/.test(src))}
}
console.log('ORÁCULO 408 (Tempted, Caught in a Web, Ataru Mastery, MAS, Luke en todas las rutas de ataque) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: '+(unv.length+3)+' (Caught in a Web, MAS y Luke Skywalker solo por escaneo estático en ataques gratuitos; las mejoras «Attack action» —Swashbuckler, Strike and Fade, 327th Star Corps, Clone Shock Trooper Pilot, Door Gunners— se dejan solo en el ataque básico por texto)');
