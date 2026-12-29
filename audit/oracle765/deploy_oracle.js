// ORÁCULO 765 (despliegue de ronda 1 con misión: Territorio aliado por mapa, plantilla desde el borde, fuera de Territorio rechazado, Infiltrate)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Mission=require(J+'mission.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const names=[...new Set(Object.values(D.battle).filter(b=>b.kind==='deployment'&&b.mode==='standard').map(b=>b.name.toUpperCase()))].filter(n=>D.maps[n]&&D.maps[n].W===72);
const mk=(name,blue)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:74,upgrades:[]},{id:60,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]},{id:47,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.blue=blue;S.round=1;S.mission=Mission.setup(D,S,rnd,name,false);
 S.phase='activation';S.lastPass=[false,false];S.passed=[false,false];S.turn=0;S.sub='choose';S.players.forEach(q=>q.pool=['Heavy','Heavy','Heavy']);for(const k in S.units)S.units[k].order={faceup:k==='u1',rank:D.units[S.units[k].def].rank};
 const r=E.apply(D,S,{t:'activate',p:0,uid:'u1'});return r.state};
const mv=(S,x,y,ex)=>E.apply(D,S,Object.assign({t:'move',p:0,uid:'u1',speed:1,pos:[{x,y,ang:0}]},ex||{})).error||null;
const L1=Geo.templateLen(1,false);
let used=0;
for(const name of names){if(!Mission.setup)continue;for(const blue of [0,1]){let S;try{S=mk(name,blue)}catch(e){continue}if(!S||!S.cur)continue;used++;
 // (a) Territorio aliado del motor == carta (puntos de rejilla alejados de las líneas de celda)
 for(let x=1.5;x<72;x+=6)for(let y=1.5;y<36;y+=6){const ex=allied(name,x,y,0,blue);if(Math.abs(x%3-1.5)>1.4||Math.abs(y%3-1.5)>1.4)continue;tick('terr');chk(name+' blue='+blue+' ('+x+','+y+') Territorio aliado jugador 0: carta '+ex+' (motor '+Mission.inAllied(S,0,x,y)+')',Mission.inAllied(S,0,x,y)===ex)}
 // (b) despliegue: pegado al borde y dentro de Territorio aliado = legal; en el borde pero fuera de Territorio = rechazado; lejos del borde = rechazado
 for(let x=2;x<72;x+=7){for(const y of [1.2,34.8]){const inT=allied(name,x,y,0,blue)&&Mission.inAllied(S,0,x,y);const ex=allied(name,x,y,0,blue);const e=mv(S,x,y);if(Math.abs(x%3-1.5)>1.4)continue;tick('dep');
   if(ex)chk(name+' blue='+blue+' despliegue pegado al borde ('+x+','+y+') en Territorio aliado: legal ('+e+')',e===null);
   else chk(name+' blue='+blue+' despliegue ('+x+','+y+') fuera de Territorio: rechazado ('+e+')',/Territorio/.test(e||''))}}
 // (c) dentro del Territorio pero con el líder a más de la plantilla del borde: rechazado por la regla del borde
 for(let x=14;x<60;x+=7){const y=L1+3;if(Math.abs(x%3-1.5)>1.4)continue;if(!allied(name,x,y,0,blue)||!Mission.inAllied(S,0,x,y))continue;const e=mv(S,x,y);tick('far');chk(name+' blue='+blue+' ('+x+','+y+') a '+y.toFixed(1)+' in del borde: rechazado ('+e+')',/borde/.test(e||''))}
}}
// (d) Infiltrate (Pathfinders 31, Rebel): despliega en cualquier punto del Territorio aliado, no fuera de él; sin Infiltrate (Vader) error
const mkR=(name,blue)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:31,upgrades:[]},{id:47,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:103,upgrades:[]},{id:103,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.blue=blue;S.round=1;S.mission=Mission.setup(D,S,rnd,name,false);
 S.phase='activation';S.lastPass=[false,false];S.passed=[false,false];S.turn=0;S.sub='choose';S.players.forEach(q=>q.pool=['Heavy','Heavy','Heavy']);for(const k in S.units)S.units[k].order={faceup:k==='u1',rank:D.units[S.units[k].def].rank};return E.apply(D,S,{t:'activate',p:0,uid:'u1'}).state};
const mvI=(S,x,y,ex)=>{const n=S.units.u1.minis.length;return E.apply(D,S,Object.assign({t:'move',p:0,uid:'u1',speed:2,pos:S.units.u1.minis.map((m,i)=>({x:x+(i%2)*1.1,y:y+Math.floor(i/2)*1.1,ang:0}))},ex||{})).error||null};
for(const name of names){for(const blue of [0,1]){let S;try{S=mkR(name,blue)}catch(e){console.log('ERR',name,e.message);continue}if(!S||!S.cur){console.log('NOCUR',name);continue}
 for(let x=10;x<60;x+=1.7)for(let y=5;y<31;y+=1.9){const safe=[0,1,2,3].every(k=>{const a=(x+(k%2)*1.1)%3,b=(y+Math.floor(k/2)*1.1)%3;return Math.min(a,3-a)>0.45&&Math.min(b,3-b)>0.45});if(!safe||(S.mission.poi||[]).some(q=>Math.hypot(q.x-x,q.y-y)<4))continue;const okAll=[0,1,2,3].every(i=>allied(name,x+(i%2)*1.1,y+Math.floor(i/2)*1.1,0,blue));
   const e=mvI(S,x,y,{infiltrate:true});tick('inf');
   if(okAll)chk(name+' blue='+blue+' Infiltrate en Territorio aliado interior ('+x+','+y+'): legal ('+e+')',e===null);
   else if([0,1,2,3].every(i=>!allied(name,x+(i%2)*1.1,y+Math.floor(i/2)*1.1,0,blue)))chk(name+' blue='+blue+' Infiltrate fuera de Territorio ('+x+','+y+'): rechazado ('+e+')',/Territorio/.test(e||''));
   const e2=mvI(S,x,y);if(okAll){tick('inf');chk(name+' blue='+blue+' sin Infiltrate en el interior ('+x+','+y+'): rechazado por borde ('+e2+')',/borde/.test(e2||''))}}}}
{const S=mk(names[0],0);let X=0,Y=0;for(let x=10;x<60&&!X;x+=1)for(let y=3;y<33;y+=1)if(allied(names[0],x,y,0,0)&&allied(names[0],x+1,y,0,0)&&allied(names[0],x,y+1,0,0)&&!X){X=x+0.5;Y=y+0.5;break}const e=E.apply(D,S,{t:'move',p:0,uid:'u1',speed:1,infiltrate:true,pos:[{x:X,y:Y,ang:0}]}).error;tick('inf');chk('Infiltrate sin la keyword (Vader) → error ('+e+')',/Infiltrate/.test(e||''))}
// (e) umbral exacto de la plantilla (L = 75 mm para Speed 1 en base pequeña) y bordes laterales
for(const name of names){for(const blue of [0,1]){let S;try{S=mk(name,blue)}catch(e){continue}if(!S||!S.cur)continue;const rb=27/2/25.4;
 for(let x=14;x<58;x+=4){if(Math.abs(x%3-1.5)>1.2)continue;for(const [gap,ok] of [[L1-0.4,true],[L1+0.5,false]]){const y=rb+gap;if(!allied(name,x,y,0,blue)||!allied(name,x,rb,0,blue)||!allied(name,x,0.2,0,blue)||Math.abs(y%3-1.5)>1.2)continue;
   if((S.mission.poi||[]).some(q=>Math.hypot(q.x-x,q.y-y)<3))continue;const e=mv(S,x,y);tick('thr');chk(name+' blue='+blue+' umbral plantilla gap '+gap.toFixed(2)+' en ('+x+','+y.toFixed(2)+'): '+(ok?'legal':'rechazado')+' ('+e+')',ok?e===null:/borde/.test(e||''))}}
 if(name!=='OUTFLANK')for(const [x,side] of [[rb+0.3,'izq'],[72-rb-0.3,'der']])for(let y=4;y<32;y+=4){if(Math.abs(y%3-1.5)>1.2)continue;if(!allied(name,x,y,0,blue)||(S.mission.poi||[]).some(q=>Math.hypot(q.x-x,q.y-y)<3))continue;const e=mv(S,x,y);tick('side');chk(name+' blue='+blue+' despliegue pegado al lado '+side+' ('+x.toFixed(1)+','+y+') en Territorio: legal ('+e+')',e===null)}
}}
// (f) minis a caballo del límite del Territorio: todas deben estar dentro
for(const name of names){for(const blue of [0,1]){let S;try{S=mkR(name,blue)}catch(e){continue}if(!S||!S.cur)continue;let n=0;
 for(let y=6;y<32&&n<3;y+=1)for(let x=12;x<58&&n<3;x+=0.5){const m=[0,1].map(i=>allied(name,x+i*1.1,y,0,blue));if(m[0]&&!m[1]&&!allied(name,x-0.4,y+1.1,0,blue)===false&&Math.min((x%3),3-(x%3))>0.3&&Math.min(((x+1.1)%3),3-((x+1.1)%3))>0.3&&(S.mission.poi||[]).every(q=>Math.hypot(q.x-x,q.y-y)>4)){const e=mvI(S,x,y,{infiltrate:true});n++;tick('strad');chk(name+' blue='+blue+' minis a caballo del Territorio ('+x+','+y+'): rechazado ('+e+')',/Territorio/.test(e||''))}}}}
for(const k of ['terr','dep','far','inf','thr','side','strad'])chk('cobertura '+k,(cnt[k]||0)>0);
chk('mapas probados >=10 ('+used+')',used>=10);
console.log('ORÁCULO 765 (despliegue): '+nchk+' comprobaciones '+JSON.stringify(cnt)+' mapas×azul '+used);
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
