// ORÁCULO 745 (efectos de Cobertura no cubiertos en 744: Jink, fichas de Humo, Vehículos sin cobertura de terreno, Unconcerned). Arnés 732.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs');
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
eval(fs.readFileSync(R+'audit/oracle741/atkfn.js','utf8'));
const RW=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const TERR=(c)=>(S)=>{S.terrain=[{id:'T',poly:[[40,25],[44,25],[44,45],[40,45]],h:0.5,type:'area',mv:'open',cover:c}]};
const go=(o,w)=>atk(w||RW('',6),0,false,Object.assign({id:60,fac:'Empire',afac:'Rebel',nosd:true,atkr:0,defr:0,nA:6},o));
const cv=r=>r.cover||'none';
const SM=(...q)=>(S)=>{S.smoke=q.map(([x,y])=>({x,y,r:0.5}))};
const both=(...f)=>(S)=>f.forEach(g=>g(S));
// 1. Jink: con ficha de Jink los dados de cobertura son ROJOS (el bloqueo rojo sale con tiradas en las que el blanco falla)
{const jk=(v,tok)=>go({hook:both(TERR('light'),(S)=>{if(tok)S.units[S.players[1].units[0]].tokens.jink=1}),defr:v});
 tick('jink');chk('sin Jink, tirada 0.4: el dado blanco falla (cc '+(jk(0.4,false).cc|0)+')',(jk(0.4,false).cc|0)===0);
 tick('jink');chk('con Jink, tirada 0.4: el dado rojo bloquea (cc '+jk(0.4,true).cc+')',jk(0.4,true).cc===6);
 tick('jink');chk('con Jink, tirada 0.8: el dado rojo también falla (cc '+(jk(0.8,true).cc|0)+')',(jk(0.8,true).cc|0)===0)}
// 2. Fichas de Humo: +1 por ficha a ≤6" de la miniatura defensora (Trooper) o del líder atacante (Trooper); una ficha cerca de ambos cuenta 1 vez; tope 2
{const c=(h,o)=>cv(go(Object.assign({hook:h},o||{})));
 tick('humo');chk('1 ficha junto al defensor Trooper: Cobertura ligera',c(SM([41,30]))==='light');
 tick('humo');chk('2 fichas junto al defensor: pesada',c(SM([41,30],[39,31]))==='heavy');
 tick('humo');chk('ficha lejos de ambos: nada',c(SM([70,60]))==='none');
 tick('humo');chk('ficha pesada+humo: tope 2',c(both(TERR('heavy'),SM([41,30])))==='heavy');
 tick('humo');chk('ligero + 1 ficha de humo: pesada',c(both(TERR('light'),SM([41,30])))==='heavy');
 tick('humo');chk('ficha solo junto al líder atacante Trooper: ligera',c(SM([28,30]),{atk:47,afac:'Rebel'})==='light');
 tick('humo');chk('la misma ficha cerca de atacante y defensor cuenta 1 vez (ligera)',c(SM([36,30]),{atk:47,afac:'Rebel'})==='light');
 tick('humo');chk('ficha solo junto al líder atacante NO Trooper (vehículo): nada',c(SM([28,30]))==='none');
 tick('humo');chk('defensor Vehicle (AT-ST) no recibe Cobertura por humo',c(SM([41,30]),{id:83,fac:'Empire'})==='none');
 tick('humo');chk('defensor Vehicle con humo junto al líder atacante Trooper: sin Cobertura',c(SM([28,30]),{id:83,fac:'Empire',atk:47,afac:'Rebel'})==='none')}
// 3. Vehículos no tienen Cobertura de terreno; Unconcerned no la usa
tick('veh');chk('AT-ST en terreno pesado: sin Cobertura',cv(go({id:83,fac:'Empire',hook:TERR('heavy')}))==='none');
tick('veh');chk('Unconcerned en terreno pesado: sin fase de Cobertura (cover indefinido)',go({dkw:['Unconcerned'],hook:TERR('heavy')}).cover===undefined);
chk('cobertura '+JSON.stringify(cnt),cnt.jink===3&&cnt.humo===10&&cnt.veh===2);
console.log('ORÁCULO 745 (Cobertura 2: Jink/Humo/Vehículo/Unconcerned): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(x=>console.log('  '+x));
