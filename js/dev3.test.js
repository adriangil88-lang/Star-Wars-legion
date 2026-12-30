const D=require('../data/data.json'),E=require('./state.js'),CF=require('./cardfx.js'),A=require('./attack.js');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FALLO',m)}};
const id=(n,t)=>D.units.findIndex(u=>u.name===n&&(!t||u.title===t)&&!u.dup_of);const up=n=>D.upgrades.findIndex(u=>u.name===n&&!u.retired);
// Wookiee Battle Cries: popup al inicio de la Activación y efecto Rallying Cry
const S=E.newGame(D,[{faction:'Republic',units:[{id:id('Wookiee Chieftain'),upgrades:[up('Wookiee Battle Cries')]},{id:id('Wookiee Warriors','Treetop Defenders')}],hand:[]},{faction:'Rebel',units:[{id:id('Rebel Troopers')}],hand:[]}],3,{});
const [cid,wid]=S.players[0].units;const c=S.units[cid],w=S.units[wid];c.deployed=w.deployed=true;
c.minis.forEach(m=>{m.x=20;m.y=20;m.ang=0});w.minis.forEach((m,i)=>{m.x=22+i*1.2;m.y=20;m.ang=0});
S.pend=[];S.adv=S.adv||{};
CF.startActivation(D,S,{rnd:()=>0.5,moveFree(){},testFree(){return true}},cid,[]);
const pd=(S.pend||[]).find(p=>p.eff==='wbcPick');
ok(!!pd,'Battle Cries: aparece la elección al inicio de la Activación');
if(pd){ok(pd.opts.includes('rally')&&pd.opts.includes('howl'),'opciones Rallying Cry y Terrible Howl');
 const ev=[];CF.effects.wbcPick(D,S,{},pd,{choice:'rally'},ev);ok((c.kwTmp||[]).includes('Inspire 2')||((c.kwAdd||[]).includes('Inspire 2')&&(c.kwRound||[]).includes('Inspire 2')),'Rallying Cry: Inspire 2 hasta el final de la Ronda');
 CF.effects.wbcPick(D,S,{},pd,{choice:'howl'},ev);ok((c.kwTmp||[]).includes('Demoralize 2')||((c.kwAdd||[]).includes('Demoralize 2')&&(c.kwRound||[]).includes('Demoralize 2')),'Terrible Howl: Demoralize 2')}
// Veteran Operators: 2 Aim al empezar la 1ª Fase de Activación
const S2=E.newGame(D,[{faction:'Empire',units:[{id:id('Imperial Special Forces'),upgrades:[up('Veteran Operators')]}],hand:[]},{faction:'Rebel',units:[{id:id('Rebel Troopers')}],hand:[]}],3,{});
const v=S2.units[S2.players[0].units[0]];ok(A.upHas(D,v,'Veteran Operators'),'VO equipada');
console.log(f?'FALLOS':'dev3 ok');process.exit(f?1:0)
