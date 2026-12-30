// ORÁCULO 1017: Never Tell Me The Odds (Han & Chewie) e Into the Breach (Obi-Wan): casos dinámicos que faltaban.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),CC=require(J+'/cardcmd.js'),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img);const ci=n=>D.commands.find(c=>c.name===n).i;const so=ci('Standing Orders');
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0})};
const ids=S=>Object.keys(S.units);const tk=(S,i,k)=>S.units[i].tokens[k]||0;
const reveal=(fac,names,card,hold)=>{const S=E.newGame(D,[{faction:fac,units:names.map(n=>({id:ui(n)})),hand:[ci(card),so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],3,{});const u=ids(S);S.players[0].played=ci(card);S.players[1].played=so;u.forEach((i,k)=>place(S,i,10+k*5,10+(S.units[i].owner?20:0)));
 S.mission={name:'X',poi:[{x:10,y:10,r:1,holder:hold?u[0]:null}]};S.round=1;CC.onReveal(D,S,{rnd:Math.random},[]);return [S,u]};
/* NTO: con Objetivo → 2 Aim + Marksman al inicio, 2 Dodge al final; sin Objetivo → nada */
for(const hold of [true,false]){
 const [S,u]=reveal('Rebel',['Han & Chewie'],'Never Tell Me The Odds',hold);const h=u[0];if(!hold)place(S,h,30,30);S.units[h].order={rank:'Commander',faceup:true};S.units[h].tokens.suppression=2;
 const ev=[];CC.onAct(D,S,{rnd:Math.random},h,'start',ev);
 chk('NTO inicio '+(hold?'con':'sin')+' Objetivo: Aim '+tk(S,h,'aim'),hold?tk(S,h,'aim')===2:tk(S,h,'aim')===0);
 chk('NTO Marksman '+(hold?'sí':'no'),hold===!!((S.units[h].kwAdd||[]).includes('Marksman')));
 CC.onAct(D,S,{rnd:Math.random},h,'end',ev);
 chk('NTO fin '+(hold?'con':'sin')+' Objetivo: Dodge '+tk(S,h,'dodge'),hold?tk(S,h,'dodge')===2:tk(S,h,'dodge')===0);
 const q=(S.pend||[]).some(p=>p.eff==='cmdOpt'&&(p.data||{}).uid===h);chk('NTO oferta quitar toda la Supresión '+(hold?'sí':'no'),hold?q:!q)}
/* Into the Breach: Obi-Wan termina un Move disputando un POI → 1 Aim + 1 Dodge; fuera del POI no */
for(const near of [true,false]){
 const [S,u]=reveal('Republic',['Obi-Wan Kenobi'],'Into the Breach',false);const o=u[0];S.units[o].order={rank:'Commander',faceup:true};place(S,o,near?10:25,near?10:25);
 const ev=[];CC.onMoveEnd(D,S,{rnd:Math.random},o,ev);
 chk('Into the Breach '+(near?'en':'fuera de')+' POI: Aim '+tk(S,o,'aim')+' Dodge '+tk(S,o,'dodge'),near?(tk(S,o,'aim')===1&&tk(S,o,'dodge')===1):(tk(S,o,'aim')===0&&tk(S,o,'dodge')===0))}
/* Into the Breach: otro aliado no recibe fichas */
{const [S,u]=reveal('Republic',['Obi-Wan Kenobi','Phase II Clone Troopers'],'Into the Breach',false);const c=u[1];S.units[c].order={rank:'Corps',faceup:true};place(S,c,10,10);const ev=[];CC.onMoveEnd(D,S,{rnd:Math.random},c,ev);chk('Into the Breach no afecta a otras unidades',tk(S,c,'aim')===0&&tk(S,c,'dodge')===0)}
console.log('ORÁCULO 1017 (NTO + Into the Breach): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
