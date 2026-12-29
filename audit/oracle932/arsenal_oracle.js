// ORÁCULO 932: Arsenal X (FAQ): «A unit with the Arsenal X keyword can contribute X weapons to Attack Pools during the Form Attack Pool step. Each weapon or combination of weapons may form a new Attack Pool, but each weapon may only be added to 1 Attack Pool.» Chewbacca #14 (Arsenal 2, 1 miniatura, 3 armas), Rebel Troopers (#47) de control.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const CH=14,RT=47,ST=103;
const run=(atk,mk,_u,three)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:atk}],hand:[]},{faction:'Empire',units:[{id:ST},{id:ST},{id:ST}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units;S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.dead=false;m.ang=Math.PI/2});
 Z.forEach((id,j)=>S.units[id].minis.forEach((m,i)=>{m.x=26+j*8+i*1.2;m.y=19;m.dead=false}));
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 let r=E.apply(D,S,Object.assign({t:'attack',p:0,uid:X},mk(X,Z)));let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<60){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts&&pd.opts[0]})}return r.error||null};
const c=(w)=>({mini:0,weapon:w});
const a=run(CH,(X,Z)=>({target:Z[0],choices:[c(1),c(2)]}));chk('Arsenal 2: 2 armas de la misma miniatura en una reserva (err '+a+')',!a);tick('two');
const b=run(CH,(X,Z)=>({target:Z[0],choices:[c(0),c(1),c(2)]}));chk('Arsenal 2: 3 armas se rechazan (err '+b+')',!!b&&/demasiadas|más armas/i.test(b));tick('three');
const d=run(CH,(X,Z)=>({target:Z[0],choices:[c(2),c(2)]}));chk('misma arma dos veces en la misma reserva (err '+d+')',!!d);tick('dup');
const e=run(CH,(X,Z)=>({target:Z[0],choices:[c(2)],extra:[{target:Z[1],choices:[c(1)]}]}));chk('Arsenal 2: una arma en cada reserva (mismo mini, 2 defensores) (err '+e+')',!e);tick('pools');
const f=run(CH,(X,Z)=>({target:Z[0],choices:[c(2)],extra:[{target:Z[1],choices:[c(2)]}]}));chk('cada arma solo en 1 reserva (err '+f+')',!!f);tick('sameweapon');
const g=run(RT,(X,Z)=>({target:Z[0],choices:[c(0),c(1)]}));chk('control: sin Arsenal una miniatura solo aporta 1 arma (err '+g+')',!!g);tick('noars');
const i=run(CH,(X,Z)=>({target:Z[0],choices:[c(2)],extra:[{target:Z[1],choices:[c(1)]},{target:Z[2],choices:[c(0)]}]}),false,true);chk('Arsenal 2: una tercera arma en una tercera reserva se rechaza por Arsenal (err '+i+')',!!i&&/Arsenal/.test(i));tick('third');
console.log('ORÁCULO 932 (Arsenal X) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
