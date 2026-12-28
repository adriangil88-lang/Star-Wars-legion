// ORÁCULO 502: FAQ «I'm Part of the Squad Too»: el líder Contesta una ficha de Objetivo a Range 1 en lugar de Half-Range.
global.window=global;const R0=require('path').join(__dirname,'../../');
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),M=require(R0+'js/mission.js'),G=require(R0+'js/geometry.js');
const FAQ=require(R0+'data/faq.json');
let n=0,bad=0;const MUT=process.env.MUT==='a';
const chk=(ok,msg)=>{n++;if(MUT&&n%3===0)ok=!ok;if(!ok){bad++;console.log('VIOLACIÓN',msg)}};
const kwTxt=FAQ.kw["I’m Part of the Squad too"]||'';
const range1=/within 1 of that Objective token instead of 7/.test(kwTxt);chk(range1,'texto FAQ localizado (glifos 1=Range 1, 7=Half-Range)');
const SEG=G.SEG,HALF=G.HALF;chk(SEG===6&&HALF===3,'Range 1 = 6 y Half-Range = 3');
const ups=D.upgrades.map((u,i)=>[u,i]).filter(([u])=>/I.m Part of the Squad Too/i.test(u.txt||''));
chk(ups.length>=1,'hay mejoras con la palabra clave: '+ups.length);
const bb=D.units.findIndex(u=>u.name==='The Bad Batch'&&u.faction==='REBEL');
const trooper=D.units.findIndex(u=>/Trooper/i.test(u.name)&&u.faction==='EMPIRE'&&u.img);
function game(withUp){const S=E.newGame(D,[{faction:'Rebel',units:[{id:bb,upgrades:[284].concat(withUp.map(x=>x[1]))}],hand:[]},{faction:'Empire',units:[{id:trooper}],hand:[]}],7,{mission:'PAYLOAD',blue:0,cards:false});Object.values(S.units).forEach(u=>{u.deployed=true});return S}
function place(S,uid,poi,dist){const U=S.units[uid];U.minis.forEach((m,i)=>{m.x=poi.x+dist+i*0;m.y=poi.y;m.ang=0});
 // dejar solo al líder cerca: los demás lejos y fuera de interés
 U.minis.forEach((m,i)=>{if(i>0){m.x=poi.x+60;m.y=poi.y}})}
function gapOf(S,uid,poi){const U=S.units[uid];const i=U.minis.findIndex(m=>!m.dead);const m=U.minis[i];return G.gap(G.baseShape(G.baseKey(D.units[U.def]),m.x,m.y,m.ang),{t:'c',x:poi.x,y:poi.y,r:1})}
function setGap(S,uid,poi,gap){let lo=0,hi=40;for(let k=0;k<60;k++){const mid=(lo+hi)/2;place(S,uid,poi,mid);if(gapOf(S,uid,poi)>gap)hi=mid;else lo=mid}place(S,uid,poi,lo)}
const contests=(S,uid,poi)=>M.contesting(D,S,poi).some(a=>a.includes(uid));
for(const [u,ui] of ups){
 for(const withKw of [true,false]){
  const S=game(withKw?[[u,ui]]:[]);const poi=S.mission.poi[0];const uid=Object.keys(S.units).find(k=>S.units[k].o===0||S.units[k].owner===0);
  const foe=Object.keys(S.units).find(k=>k!==uid);S.units[foe].minis.forEach(m=>{m.x=poi.x+90;m.y=poi.y+90});
  for(const [g,exp] of [[2.5,true],[5.5,withKw],[6.5,false]]){
   setGap(S,uid,poi,g);const real=gapOf(S,uid,poi);
   chk(Math.abs(real-g)<0.05,'banco coloca el líder a gap '+g+' (real '+real.toFixed(2)+')');
   chk(contests(S,uid,poi)===exp,u.name+' kw='+withKw+' gap '+g+': Contesta esperado '+exp);
  }
  if(withKw){ // Omega derrotada: pierde la palabra clave (Counterpart), vuelve a Half-Range
   const U=S.units[uid];U.minis.forEach(m=>{if(m.up===ui)m.dead=true});chk(U.minis.some(m=>m.up===284&&!m.dead),'Hunter sigue vivo');setGap(S,uid,poi,5.5);
   chk(!contests(S,uid,poi),u.name+': con la miniatura de la mejora derrotada no Contesta a gap 5.5');
  }
 }
}
console.log('ORÁCULO 502 (FAQ I’m Part of the Squad Too: Contestar a Range 1) : '+n+' comprobaciones');
chk(n>=10,'cobertura');console.log(bad?'VIOLACIONES '+bad:'SIN VIOLACIONES');
console.log('UNVERIFIED: glifos de la FAQ interpretados como 1=Range 1 (6") y 7=Half-Range (3"), como ya anotaba RULESAUDIT B3; si el glifo 1 fuese 1" la regla sería restrictiva.');
