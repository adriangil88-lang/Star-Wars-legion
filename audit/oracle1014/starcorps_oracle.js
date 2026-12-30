// ORÁCULO 1014: 327th Star Corps «When this unit performs an attack action» → solo acciones de ataque (no ataques gratuitos) y 1 ficha por unidad defensora.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img);const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired).i;
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0})};
const Dice=require(J+'/dice.js');
for(const free of [false,true]){/* free=true: SIN la mejora (control); los ataques gratuitos de cartas van por freeRes y no llegan a este bloque */
 const S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Infantry Support Platform'),upgrades:free?[]:[up('327th Star Corps Elite Armor Pilots')]}],hand:[]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')}],hand:[]}],5,{});
 const [a,f]=Object.keys(S.units);place(S,a,30,10);place(S,f,30,13.5);S.phase='activation';S.sub='acting';S.turn=0;S.units[a].order={rank:'Corps',faceup:true};S.cur={uid:a,actions:2,done:[],suppressed:false,needRally:false};S.pend=[];
 const po=At.poolOptions(D,S,a,f);const el=po.eligible[0];const ch=el?[{mini:el.mini,weapon:el.weapons[0]}]:[];const req={t:'attack',p:0,uid:a,target:f,choices:ch};const orig=Dice.rollPool;Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:'blank'}));let R;try{R=E.apply(D,S,req)}finally{Dice.rollPool=orig}
const o=(R.state||S).units[f].tokens.observation||0;
 chk('327th: '+(free?'sin la mejora no da':'acción de ataque con la mejora da')+' observación ('+(R.error||'o='+o)+')',R.error?false:(free?o===0:o===1))}
/* ficha solo a la unidad defensora, no al atacante */
{const S=E.newGame(D,[{faction:'Republic',units:[{id:ui('Infantry Support Platform'),upgrades:[up('327th Star Corps Elite Armor Pilots')]}],hand:[]},{faction:'Separatist',units:[{id:ui('B1 Battle Droids')}],hand:[]}],5,{});const [a,f]=Object.keys(S.units);place(S,a,30,10);place(S,f,30,13.5);S.phase='activation';S.sub='acting';S.turn=0;S.units[a].order={rank:'Corps',faceup:true};S.cur={uid:a,actions:2,done:[],suppressed:false,needRally:false};S.pend=[];const po=At.poolOptions(D,S,a,f);const el=po.eligible[0];const orig=Dice.rollPool;Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:'blank'}));let R;try{R=E.apply(D,S,{t:'attack',p:0,uid:a,target:f,choices:[{mini:el.mini,weapon:el.weapons[0]}]})}finally{Dice.rollPool=orig}
 const st=R.state||S;chk('327th: el atacante no gana Observación',!(st.units[a].tokens.observation||0));chk('327th: evento upfx emitido',(R.events||[]).some(e=>e.t==='upfx'&&e.up==='327th Star Corps'))}
console.log('ORÁCULO 1014 (327th Star Corps): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
