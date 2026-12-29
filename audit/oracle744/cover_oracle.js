// ORÁCULO 744 (Cobertura: valor = terreno + Cover X + Suppressed, tope 2, menos Sharpshooter X; dados blancos de cobertura: bloqueo cancela, surge solo con cobertura pesada; Blast la ignora; Concussive; Low Profile). Arnés 732.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs');
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
eval(fs.readFileSync(R+'audit/oracle741/atkfn.js','utf8'));
const RW=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const TERR=(c)=>(S)=>{S.terrain=[{id:'T',poly:[[40,25],[44,25],[44,45],[40,45]],h:0.5,type:'area',mv:'open',cover:c}]};
const go=(o,w)=>atk(w||RW('',6),0,false,Object.assign({id:60,fac:'Empire',afac:'Rebel',nosd:true,atkr:0,defr:0,nA:6},o));
const cv=r=>r.cover||'none';
// 1. valor de cobertura
const V=[['sin terreno',{},'none'],['terreno ligero',{hook:TERR('light')},'light'],['terreno pesado',{hook:TERR('heavy')},'heavy'],
 ['Cover 1',{dkw:['Cover 1']},'light'],['Cover 2',{dkw:['Cover 2']},'heavy'],['Cover 3 (tope 2)',{dkw:['Cover 3']},'heavy'],
 ['ligero+Cover 1',{hook:TERR('light'),dkw:['Cover 1']},'heavy'],['pesado+Cover 1 (tope 2)',{hook:TERR('heavy'),dkw:['Cover 1']},'heavy'],
 ['pesado+Sharpshooter 1',{hook:TERR('heavy'),akw:['Sharpshooter 1']},'light'],['pesado+Sharpshooter 2',{hook:TERR('heavy'),akw:['Sharpshooter 2']},'none'],
 ['ligero+Sharpshooter 1',{hook:TERR('light'),akw:['Sharpshooter 1']},'none'],['ligero+Sharpshooter 3 (mín 0)',{hook:TERR('light'),akw:['Sharpshooter 3']},'none'],
 ['pesado+Cover 1+Sharpshooter 1 (tope 2 antes de reducir)',{hook:TERR('heavy'),dkw:['Cover 1'],akw:['Sharpshooter 1']},'light'],
 ['ligero+Cover 2+Sharpshooter 1',{hook:TERR('light'),dkw:['Cover 2'],akw:['Sharpshooter 1']},'light']];
for(const [n,o,e] of V){const r=go(o);tick('valor');chk('cobertura '+n+': '+e+' (da '+cv(r)+')',cv(r)===e)}
// 2. Blast ignora la cobertura
{const r=go({hook:TERR('heavy')},RW('Blast',6));tick('blast');chk('Blast ignora la cobertura (cover '+cv(r)+')',cv(r)==='none')}
// 3. dados blancos de cobertura: bloqueo (0) cancela; surge (0.2) solo cancela con cobertura pesada; blanco (0.8) nunca
const cc=(c,v)=>go({hook:TERR(c),defr:v}).cc|0;
for(const [c,v,e,l] of [['light',0,6,'bloqueo'],['heavy',0,6,'bloqueo'],['light',0.2,0,'surge'],['heavy',0.2,6,'surge'],['light',0.8,0,'blanco'],['heavy',0.8,0,'blanco']]){tick('dados');chk('cobertura '+c+' con '+l+': cancela '+e+' ('+cc(c,v)+')',cc(c,v)===e)}
// 4. Concussive: +1 impacto solo si el defensor tiene cobertura
{const a=go({hook:TERR('light'),defr:0.99},RW('Concussive',6)),b=go({defr:0.99},RW('Concussive',6));tick('conc');chk('Concussive con cobertura: +1 acierto (hits '+a.hits+')',a.hits===7);tick('conc');chk('Concussive sin cobertura: sin bonus (hits '+b.hits+')',b.hits===6)}
// 5. Low Profile: con cobertura cancela 1 acierto automáticamente (sin tirar dado de cobertura para él)
{const a=go({hook:TERR('light'),defr:0.99,dkw:['Low Profile']}),b=go({defr:0.99,dkw:['Low Profile']});tick('lp');chk('Low Profile con cobertura: cancela 1 (cc '+a.cc+')',a.cc===1);tick('lp');chk('Low Profile sin cobertura: sin efecto (hits '+b.hits+')',b.hits===6)}
// 6. Suppressed (Supresión ≥ Valentía): Cobertura +1
{const nos=go({sup:0}),sp=go({sup:9});tick('sup');chk('sin supresión sin terreno: none',cv(nos)==='none');tick('sup');chk('Suprimida sin terreno: Cobertura ligera (da '+cv(sp)+')',cv(sp)==='light');const sh=go({sup:9,hook:TERR('light')});tick('sup');chk('Suprimida + ligero: pesada (da '+cv(sh)+')',cv(sh)==='heavy');const sh2=go({sup:9,hook:TERR('heavy')});tick('sup');chk('Suprimida + pesado: tope 2 (da '+cv(sh2)+')',cv(sh2)==='heavy')}
chk('cobertura '+JSON.stringify(cnt),cnt.valor===14&&cnt.blast===1&&cnt.dados===6&&cnt.conc===2&&cnt.lp===2&&cnt.sup===4);
console.log('ORÁCULO 744 (Cobertura): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(x=>console.log('  '+x));
