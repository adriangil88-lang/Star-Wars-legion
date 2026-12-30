// ORÁCULO 1016: Developing Sympathies — «al final de la activación de ese Agent Kallus herido, si realizó un ataque, gana 4 fichas de Supresión» (solo la Ronda en que se jugó; solo si atacó; solo si está herido al jugarla).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img);
for(const [flaw,atk,want] of [[true,true,3],[true,false,0],[false,true,0]]){
 const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Agent Kallus')}],hand:[]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[]}],5,{});
 const [a,f]=Object.keys(S.units);const U=S.units[a];for(const id of [a,f]){S.units[id].deployed=true;S.units[id].minis.forEach((m,i)=>{m.x=(id===a?30:30)+i*1.1;m.y=id===a?10:40})}
 S.phase='activation';S.sub='acting';S.turn=0;U.order={rank:'Operative',faceup:true};S.cur={uid:a,actions:2,done:[],suppressed:false,needRally:false,didAtk:atk};S.pend=[];
 if(flaw)U.flawKal=S.round;U.tokens.suppression=0;
 let R;try{R=E.apply(D,S,{t:'endActivation',p:0})}catch(e){R={error:String(e)}}
 const st=(R&&R.state)||S;const s=st.units[a].tokens.suppression||0;
 chk('Developing Sympathies flaw='+flaw+' atacó='+atk+': supresión '+s+' (esperada '+want+': 4 fichas menos 1 de la Fase Final, que corre al ser la última activación) '+(R&&R.error||''),s===want)}
/* otra Ronda: flawKal de una Ronda anterior no se aplica */
{const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Agent Kallus')}],hand:[]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[]}],5,{});const [a,f]=Object.keys(S.units);const U=S.units[a];for(const id of [a,f])S.units[id].deployed=true;S.phase='activation';S.sub='acting';S.turn=0;U.order={rank:'Operative',faceup:true};S.cur={uid:a,actions:2,done:[],suppressed:false,needRally:false,didAtk:true};S.pend=[];U.flawKal=S.round-1;
 let R;try{R=E.apply(D,S,{t:'endActivation',p:0})}catch(e){R={error:String(e)}}const st=(R&&R.state)||S;chk('Developing Sympathies de otra Ronda no aplica',(st.units[a].tokens.suppression||0)===0)}
console.log('ORÁCULO 1016 (Developing Sympathies): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
