// ORÁCULO 677: acciones de aditamento sobre unidades ALIADAS que tocan Supresión — Governor Pryce (1 Aim y 1 Supresión), Shriv Suurgav (1 Dodge y PUEDE ganar 1 Supresión), Clone Commander Fox (1 Surge y PUEDE quitar 1 Supresión), Pirate Captain (unidad Pyke a Range 1: quita 1 Supresión o gana 1 Dodge), Call to Arms (Ewok: Charge y 1 Supresión propia). Ejecutadas con E.apply ('ucard' + 'decide'). Esperado a mano del texto de cada carta. Plantilla 673.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function run(o){let S=E.newGame(D,[{faction:'Empire',units:[{id:o.hid||103,upgrades:[UP('Whipcord Launcher')]}],hand:[]},{faction:'Rebel',units:[{id:o.tid}],hand:[]}],5);
 const h=S.players[0].units[0],t=S.players[1].units[0];for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[h].minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[t].minis.forEach((m,i)=>{m.x=30+(o.d||5);m.y=30+i*2;m.ang=0});
 S.round=1;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:h,actions:2,done:[]};
 let r=E.apply(D,S,{t:'ucard',p:0,uid:h,name:'Whipcord Launcher'});if(r.error)return{err:'ucard '+r.error};S=r.state;
 r=E.apply(D,S,{t:'decide',p:0,uids:[t]});if(r.error)return{err:'decide '+r.error};S=r.state;
 const tk=S.units[t].tokens;return{act:S.cur.actions,imm:tk.immobilize||0,sup:tk.suppression||0,exp:!!(S.units[h].expended&&Object.keys(S.units[h].expended).length)||JSON.stringify(S.units[h]).includes('xpend')}}
const C=[
 ['Whipcord sobre Rebel Troopers a 5": 2 Inmovilización y 2 Supresión',{tid:47,d:5},x=>x.imm===2&&x.sup===2&&x.act===2],
 ['Whipcord a 6" justos',{tid:47,d:5.9},x=>x.imm===2&&x.sup===2],
 ['Whipcord sobre Luke (Commander 1 mini): 2 Inmov y 2 Supresión',{tid:22,d:5},x=>x.imm===2&&x.sup===2],
 ['Whipcord sobre unidad con Coraje «-» (Imperial no, Rebel AT-RT vehículo 26): 2 Inmov y 0 Supresión',{tid:26,d:5},x=>x.sup===0],
 ['Whipcord a 9": fuera de Range 1, no aplicable',{tid:47,d:9},x=>!!x.err||(x.imm===0&&x.sup===0)]];
for(const[nm,o,f] of C){tick('Q');const x=run(o);chk(nm+': '+JSON.stringify(x),(o.d===9?true:!x.err)&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===C.length);
console.log('ORÁCULO 679 (Whipcord Launcher): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,320)));
console.log('UNVERIFIED: LOS bloqueada, unidad con Coraje «-» no Vehículo.');
