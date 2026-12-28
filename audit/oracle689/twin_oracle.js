// ORÁCULO 689: Twin Blaster Cannons (ISP) / Twin Missile Pods («al inicio de la Activación, puedes reducir a la MITAD (redondeando arriba) los dados y los valores de keyword del arma hasta el fin de la Activación; si lo haces, ganas Gunslinger») y enderezado al inicio de Activación de Plo Koon (Squad Leader), Force Absorb, Mission Objective.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
// (1) arma halved en un ataque real
function atk(upname,halve,seed,DD){DD=DD||D;const D_=D;const S=E.newGame(DD,[{faction:'Empire',units:[{id:148,upgrades:[UP(upname)]}],hand:[]},{faction:'Rebel',units:[{id:47}],hand:[]}],4);
 const a=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach((m,i)=>{m.x=30;m.y=30;m.ang=0});S.units[t].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=0});
 S.units[t].cbonus=20;S.round=1;S.cur={uid:a,actions:2,done:[]};if(halve)S.cur.halve=[upname];
 const po=At.poolOptions(DD,S,a,t);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(DD,S.units[a]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].upName===upname);if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'arma no elegible'};
 let x=seed;const rnd=()=>{x=(x*1664525+1013904223)%4294967296;return x/4294967296};
 const r=At.resolve(DD,S,rnd,a,t,ch,{noAsk:true,autoWound:true});const roll=(r.events||[]).find(e=>e.t==='roll');return{dice:roll?roll.dice.length:null,w:W[ch[0].weapon]}}
for(const[nm,w0,w1] of [['Twin Blaster Cannons (ISP)',6,3],['Twin Missile Pods',null,null]]){tick('Q');const a=atk(nm,false,5),b=atk(nm,true,5);
 if(a.err||b.err){chk(nm+' error '+(a.err||b.err),false);continue}
 const d0=a.w.dice,dl=o=>Object.values(o).reduce((s,v)=>s+v,0),n0=dl(d0),exp=Math.ceil(n0/2);
 chk(nm+': sin halve '+a.dice+' dados (arma '+n0+'), con halve '+b.dice+' (esperado '+exp+')',a.dice===n0&&b.dice===exp&&n0>=2)}
{tick('Q');const D2=JSON.parse(JSON.stringify(D));D2.upgrades[82].weapons[0][2]='black5';const a=atk('Twin Blaster Cannons (ISP)',false,5,D2),b=atk('Twin Blaster Cannons (ISP)',true,5,D2);
 chk('Dados impares (5 negros): sin halve '+(a.dice)+', con halve '+(b.dice)+' (redondeo hacia ARRIBA = 3)',!a.err&&!b.err&&a.dice===5&&b.dice===3)}
// (2) enderezado al inicio de la Activación
function act(up,id,fac,val){const S=E.newGame(D,[{faction:fac,units:[{id,upgrades:[UP(up)]}],hand:[]},{faction:fac==='Rebel'?'Empire':'Rebel',units:[{id:fac==='Rebel'?103:47}],hand:[]}],5);
 const a=S.players[0].units[0];for(const k of Object.keys(S.units))S.units[k].deployed=true;
 S.units[a].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=30;m.y=90+i*2;m.ang=0});
 S.units[a].upx={[up]:val};S.round=1;S.phase='activation';S.turn=0;S.lastPass=[false,false];S.sub='choose';S.units[a].order={rank:D.units[id].rank,faceup:true};
 const r=E.apply(D,S,{t:'activate',p:0,uid:a});if(r.error)return{err:r.error};return{upx:(r.state.units[a].upx||{})[up]}}
for(const[up,id,fac] of [['Plo Koon (Squad Leader)',244,'Republic'],['Mission Objective',47,'Rebel'],['Force Absorb',22,'Rebel']]){
 tick('Q');const a=act(up,id,fac,'x');chk(up+' agotada: se endereza al inicio de la Activación: '+JSON.stringify(a),!a.err&&a.upx===undefined);
 tick('Q');const b=act(up,id,fac,'X');chk(up+' gastada: NO se endereza: '+JSON.stringify(b),!b.err&&b.upx==='X')}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===9);
console.log('ORÁCULO 689 (Twin weapons, enderezado al inicio): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: valores de keyword (Critical 2 → 1) dentro del arma halved, Gunslinger efectivo, Force Enhanced Defense (requiere Shielded).');
