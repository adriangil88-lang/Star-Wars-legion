// ORÁCULO 687: Unorthodox Tactician (A-A5 Speeder Truck): «al inicio de la Activación de esta unidad, tira 3 dados de defensa ROJOS. Por cada resultado block o surge, elige una unidad aliada DISTINTA a Range 3: cada unidad elegida gana 1 Aim». Dados rojos: 3 block, 1 surge, 2 blank. Se verifica con varias semillas: dados (cuenta de no-blank), candidatos (aliados a ≤18" sin la propia), máximo = min(n, candidatos), Aim 1 a cada elegida y 0 a las demás.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UT=D.upgrades.findIndex(u=>u.name==='Unorthodox Tactician');
function run(seed,o){let S=E.newGame(D,[{faction:'Rebel',units:[{id:15,upgrades:o.noup?[]:[UT]},{id:47},{id:22},{id:42}],hand:[]},{faction:'Empire',units:[{id:103}],hand:[]}],5);
 const[tr,near1,far,near2]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 const pos={tr:[30,30],n1:[30,30+14],f:[30,30+40],n2:[30+10,30]};
 [[tr,pos.tr],[near1,pos.n1],[far,pos.f],[near2,pos.n2]].forEach(([id,p])=>S.units[id].minis.forEach((m,i)=>{m.x=p[0]+i*1.5;m.y=p[1];m.ang=0}));
 S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=30;m.y=100+i*2;m.ang=0});
 S.rng=seed;S.round=1;S.phase='activation';S.turn=0;S.lastPass=[false,false];S.sub='choose';S.units[tr].order={rank:D.units[15].rank,faceup:true};
 let r=E.apply(D,S,{t:'activate',p:0,uid:tr});if(r.error)return{err:'activate '+r.error};S=r.state;
 const ev=(r.events||[]).find(e=>e.t==='upfx'&&e.up==='Unorthodox Tactician');const faces=ev?ev.txt.replace(/^dados\s*/,'').split(/,\s*/):null;
 const n=faces?faces.filter(f=>f!=='blank').length:null;
 const pd=S.pend&&S.pend[0]&&S.pend[0].eff==='cmdPick'?S.pend[0]:null;
 let aims=null;if(pd&&o.pick){const r2=E.apply(D,S,{t:'decide',p:0,uids:pd.cand.slice(0,pd.max)});if(r2.error)return{err:'decide '+r2.error};S=r2.state;aims=[near1,far,near2].map(id=>S.units[id].tokens.aim||0)}
 return{faces,n,cand:pd?pd.cand.slice().sort():null,max:pd?pd.max:null,ids:{tr,near1,far,near2},aims,trAim:S.units[tr].tokens.aim||0}}
let seen0=0,seenN=0,maxSeen=0;
for(let sd=1;sd<=24;sd++){tick('Q');const x=run(sd*7919,{pick:true});if(x.err){chk('semilla '+sd+' '+x.err,false);continue}
 const{near1,far,near2,tr}=x.ids;const expC=[near1,near2].sort();
 const okF=x.faces&&x.faces.length===3&&x.faces.every(f=>['block','surge','blank'].includes(f));
 if(x.n===0){seen0++;chk('sem '+sd+' dados '+x.faces+': 0 aciertos → sin elección: '+JSON.stringify(x.cand),okF&&x.cand===null)}
 else{seenN++;maxSeen=Math.max(maxSeen,x.n);const expMax=Math.min(x.n,2);const ch=x.cand?x.cand.slice(0,x.max):[];
  const aimsExp=[near1,far,near2].map(id=>ch.includes(id)?1:0);
  chk('sem '+sd+' dados '+x.faces+' n='+x.n+': candidatos '+JSON.stringify(expC)+' (sin lejana ni propia), máx '+expMax+'; motor '+JSON.stringify(x.cand)+' máx '+x.max+' Aim '+JSON.stringify(x.aims)+' propia '+x.trAim,okF&&JSON.stringify(x.cand)===JSON.stringify(expC)&&x.max===expMax&&JSON.stringify(x.aims)===JSON.stringify(aimsExp)&&x.trAim===0)}}
tick('Q');chk('Se observaron semillas con 0 y con >0 aciertos (no vacuo): '+seen0+'/'+seenN+' máx n '+maxSeen,seen0>=1&&seenN>=3&&maxSeen>=2);
{tick('Q');const x=run(7919,{noup:true,pick:false});chk('Sin la mejora: no se tira ni se ofrece: '+JSON.stringify(x.cand),!x.err&&x.faces===null&&x.cand===null)}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===26);
console.log('ORÁCULO 687 (Unorthodox Tactician): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: facción real del A-A5 Speeder Truck (209 Raiders), Range 3 medido entre miniaturas, aliados no desplegados/derrotados, elección distinta del primero en orden.');
