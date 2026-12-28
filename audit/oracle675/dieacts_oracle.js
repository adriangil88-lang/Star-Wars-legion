// ORÁCULO 675: acciones de aditamento con dado rojo — Rebel Marksman (crit o surge), Stormtrooper Marksman (hit o surge), Din's Amban Rifle (crit o hit): «si el resultado es X, la unidad elegida sufre 1 Herida y gana 1 Supresión». Dado rojo: 5 hit, 1 crit, 1 surge, 1 blank. Efecto con CardFx.effects.upAct y rnd controlado (r=floor(rnd*8): 0-4 hit, 5 crit, 6 surge, 7 blank). Esperado a mano del texto. Plantilla 674.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CX=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UPX=n=>D.upgrades.findIndex(u=>u.name===n);
const FACE={hit:0.1,crit:0.7,surge:0.8,blank:0.95};
function run(up,face,tid){let S=E.newGame(D,[{faction:'Rebel',units:[{id:47,upgrades:[UPX(up)]}],hand:[]},{faction:'Empire',units:[{id:tid||22}],hand:[]}],5);
 const[h]=S.players[0].units,[t]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[h].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[t].minis.forEach((m,i)=>{m.x=50;m.y=30+i*2;m.ang=Math.PI});
 S.round=1;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:h,actions:2,done:[]};
 const r=E.apply(D,S,{t:'ucard',p:0,uid:h,name:up});if(r.error)return{err:'ucard '+r.error};S=r.state;if(S.pend&&S.pend[0]&&S.pend[0].eff==='upActMove'){const r2=E.apply(D,S,{t:'decide',p:0,skip:true});if(r2.error)return{err:'skip '+r2.error};S=r2.state}const pd=S.pend&&S.pend[0];if(!pd||pd.eff!=='upAct')return{err:'sin decisión upAct: '+JSON.stringify(pd&&pd.eff)};
 const w0=S.units[t].minis.reduce((a,m)=>a+(m.wounds||0)+(m.dead?1:0),0);
 CX.setD(D);const ev=[];let err=null;
 try{CX.effects.upAct(D,S,{rnd:()=>FACE[face]},pd,{uids:[t]},ev)}catch(e){err=e.message}
 const w1=S.units[t].minis.reduce((a,m)=>a+(m.wounds||0)+(m.dead?1:0),0);
 return{dw:w1-w0,sup:S.units[t].tokens.suppression||0,err}}
// «on» según el TEXTO de cada carta (no del motor)
const TXT={'Rebel Marksman':{hit:0,crit:1,surge:1,blank:0},'Stormtrooper Marksman':{hit:1,crit:0,surge:1,blank:0},"Din's Amban Rifle":{hit:1,crit:1,surge:0,blank:0}};
for(const up in TXT)for(const face of ['hit','crit','surge','blank']){tick('Q');const x=run(up,face);const ex=TXT[up][face];chk(up+' con '+face+': esperado '+ex+' Herida/Supresión, motor '+x.dw+'/'+x.sup+(x.err?' ERR '+x.err:''),!x.err&&x.dw===ex&&x.sup===ex)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===12);
console.log('ORÁCULO 675 (acciones de dado rojo): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: la tabla UPACT (state.js) coincide con el texto — comprobada abajo por motor; Supresión sobre Vehículo; Herida con varias minis (woundPick).');
