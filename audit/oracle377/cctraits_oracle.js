// ORÁCULO 377: Custom Clone Battalion, rasgos Jedi Knight y Veteran (DOC61 p.7-8, leídas como imagen): Decisive (Makashi Mastery al General), Wise (Aid: Clone Trooper a JKG y Jedi Knight), Patient (+1 Patience al final de cada activación enemiga si el General no tiene Orden boca abajo, máx 3), Armored Support (Mechanized Infantry), Elite Repulsor Crews (Assault 2), Forward Observers (ARF Scout 1 + Observe 1), Hand Picked (Retinue: Commander a Clone Commandos), Superior ARC Training.
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CF=require(J+'cardfx.js');
let seed=+(process.env.SEED||377)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);const pick=a=>a[Math.floor(r()*a.length)];
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%23===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const SO=D.commands.find(x=>x.name==='Standing Orders').i;
const idx=(nm,rk)=>D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===nm&&(!rk||u.rank===rk)&&!u.dup_of&&!u.retired&&u.img).map(([,i])=>i)[0];
const LIST=[['Jedi Knight General'],['Jedi Knight','Operative'],['Clone Trooper Infantry'],['Clone Trooper Marksmen'],['ARF Troopers'],['Clone Commandos'],['Arc Troopers','Special Forces'],['BARC Speeder'],['Saber-Class Tank'],['AT-RT']].filter(a=>idx(...a)!=null);
const kws=u=>(D.units[u.def].kw||[]).concat(u.kwAdd||[]).filter(x=>!(u.kwLost||[]).includes(x));
const has=(u,re)=>kws(u).some(x=>re.test(x));
const JED=['Decisive','Wise','Patient'],VET=['Armored Support','Elite Repulsor Crews','Forward Observers','Hand Picked','Reinforced','Superior ARC Training'];
for(const jedi of JED)for(const vet of VET)for(let it=0;it<3;it++){
 const S=E.newGame(D,[{faction:'Republic',bf:'custclone',traits:{bat:'Assault',jedi,vet},units:LIST.map(a=>({id:idx(...a)})),hand:[SO]},{faction:'Separatist',units:[{id:idx('B1 Battle Droids')}],hand:[SO]}],5,{format:'standard'});
 S.players[0].traits={bat:'Assault',jedi,vet};
 for(const id in S.units){const u=S.units[id];u.kwAdd=[];u.kwLost=[];u.ctWm=undefined}
 CF.ctSetup(D,S);
 for(const id of S.players[0].units){const u=S.units[id],d=D.units[u.def],nm=d.name,tp=String(d.type).trim();
  const jk=nm==='Jedi Knight General'||nm==='Jedi Knight';
  ok(has(u,/^Makashi Mastery/)===(jedi==='Decisive'&&nm==='Jedi Knight General'),`Makashi Mastery ${nm} ${jedi}`);
  ok(has(u,/^Aid: Clone Trooper/)===(jedi==='Wise'&&jk),`Aid: Clone Trooper ${nm} ${jedi}`);
  ok(!!(u.ctWm||[]).includes('dec')===(jedi==='Decisive'&&jk),`Decisive Lethal/Pierce marca ${nm}`);
  ok(has(u,/^Mechanized Infantry/)===((vet==='Armored Support'&&d.rank==='Corps'&&/Trooper$/.test(tp)&&(u.upgrades||[]).some(i=>D.upgrades[i]&&D.upgrades[i].type==='Personnel'))||(D.units[u.def].kw||[]).some(x=>/^Mechanized Infantry/.test(x))),`Mechanized Infantry ${nm} ${vet}`);
  ok(!!(u.ctWm||[]).includes('a2')===(vet==='Elite Repulsor Crews'&&/Repulsor Vehicle$/.test(tp)),`Assault 2 ${nm} ${vet}`);
  ok(has(u,/^Scout 1/)===(vet==='Forward Observers'&&nm==='ARF Troopers'||(D.units[u.def].kw||[]).some(x=>/^Scout 1/.test(x))),`Scout 1 ${nm} ${vet}`);
  if(nm==='ARF Troopers'&&vet==='Forward Observers'){const base=(D.units[u.def].kw||[]).find(x=>/^Observe (\d)/.test(x));const b=base?+base.match(/Observe (\d)/)[1]:0;const tot=kws(u).filter(x=>/^Observe \d/.test(x)).map(x=>+x.match(/Observe (\d)/)[1]).reduce((a,c)=>a+c,0);ok(tot===b+1,`Observe total ${tot} esp ${b+1}`)}
  ok(has(u,/^Retinue: Commander/)===(vet==='Hand Picked'&&nm==='Clone Commandos'),`Retinue Commander ${nm} ${vet}`);
  ok(has(u,/^Precise 1/)===((vet==='Superior ARC Training'&&nm==='Arc Troopers')||(D.units[u.def].kw||[]).some(x=>/^Precise 1/.test(x))),`Precise 1 ${nm} ${vet}`);
 }
 // Patient
 if(jedi==='Patient'){const g=S.players[0].units.find(id=>D.units[S.units[id].def].name==='Jedi Knight General');const G=S.units[g];G.deployed=true;G.tokens.patience=0;
  const foe=S.players[1].units[0];S.units[foe].deployed=true;
  for(let i=0;i<5;i++){G.order=r()<.5?{faceup:false}:null;const before=G.tokens.patience||0;CF.ctActEnd(D,S,foe,[]);const exp=(G.order&&!G.order.faceup)?before:Math.min(3,before+1);ok((G.tokens.patience||0)===exp,`Patience ${before}->${G.tokens.patience} orden ${G.order?'boca abajo':'ninguna'} esp ${exp}`)}
  // las activaciones propias no dan Patience
  G.order=null;G.tokens.patience=0;CF.ctActEnd(D,S,S.players[0].units[1],[]);ok((G.tokens.patience||0)===0,'activación aliada no da Patience')}
}
console.log(`ORÁCULO 377 (Custom Clone rasgos Jedi/Veteran) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 3');
