// ORÁCULO 1060: Inconspicuous (rulebook): «While a unit with the Inconspicuous keyword has 1 or more Suppression tokens, attacking enemy units must target another unit, if able.» Ataque real: con otra unidad enemiga atacable no se puede elegir a la Inconspicua Suprimida; sin fichas, o si es el único objetivo, sí.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js')),AT=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=-Math.PI/2;m.dead=false})};
for(const kwAdd of [['Inconspicuous'],[]])for(const sup of [0,1,3])for(const other of [true,false])for(const seed of [1,2]){
 const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}].concat(other?[{id:ui('Rebel Troopers')}]:[]),hand:[]}],seed,{});
 const [a]=S.players[0].units,[t1,t2]=S.players[1].units;place(S,a,20,40);place(S,t1,18,24);if(t2)place(S,t2,24,24);
 S.units[a].minis.forEach(m=>m.ang=-Math.PI/2);
 S.units[t1].kwAdd=kwAdd.slice();S.units[t1].tokens.suppression=sup;
 S.phase='activation';S.turn=0;S.sub='acting';S.units[a].order={rank:'Corps',faceup:true};S.pend=[];S.cur={uid:a,actions:2,done:[],suppressed:false,needRally:false,fromPool:false};S.lastPass=[false,false];
 const can=(tid)=>AT.autoChoices(D,S,a,tid,true);
 if(!can(t1)||(t2&&!can(t2))){continue}
 const r=E.apply(D,S,{t:'attack',p:0,uid:a,target:t1,choices:can(t1)});
 const blocked=kwAdd.length>0&&sup>0&&other;
 chk('Inconspicuous '+(kwAdd.length?'sí':'no')+', sup '+sup+', '+(other?'con otro objetivo':'objetivo único')+': ataque a la Suprimida '+(blocked?'rechazado':'permitido'),blocked?(r.error&&/Inconspicuous/.test(r.error)):!(r.error&&/Inconspicuous/.test(r.error)))}
console.log('ORÁCULO 1060 (Inconspicuous: objetivos de ataque): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
