const D=require('../data/data.json'),E=require('./state.js'),A=require('./attack.js');
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const so=D.commands.find(c=>c.name==='Standing Orders').i;
const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y;m.ang=Math.PI/2})};
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
function run(defName,guardName,expectOffer,expectCrit,fac='Rebel',guardId){
 let found=false,none=true;
 for(let seed=1;seed<=40;seed++){
  const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]},{faction:fac,units:[{id:ui(defName)},{id:guardId!==undefined?guardId:ui(guardName)}],hand:[so]}],seed,{});
  const a=S.units[S.players[0].units[0]],d=S.units[S.players[1].units[0]],g=S.units[S.players[1].units[1]];place(a,20,10);place(d,20,20);place(g,22,20);
  S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];
  const ch=A.autoChoices(D,S,a.uid,d.uid);if(!ch)continue;
  let R=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:d.uid,choices:ch});let n=0;
  while(!R.error&&R.state.pend[0]&&n++<30){const q=R.state.pend[0];
   if(q.data&&/^guard/.test(q.data.kind||'')){none=false;if(expectCrit&&q.data.crits>0){found=true;ok(q.opts.some(o=>/^\d+:[1-9]/.test(o)),'opciones con críticos ('+q.opts.join()+')');break}if(!expectCrit){found=true;ok(!q.opts.some(o=>/^\d+:[1-9]/.test(o)),'sin Protector/Divine no se cancelan críticos');break}}
   R=E.apply(D,R.state,{t:'decide',p:q.p,choice:q.opts[0]})}
  if(found)break}
 if(expectOffer)ok(found,'se ofrece Guardian ('+defName+' protegido por '+guardName+')');else ok(none,'NO se ofrece Guardian ('+defName+' / '+guardName+')');}
const gu=D.units.find(u=>!u.dup_of&&(u.kw||[]).includes('Divine Influence'));
// Guardian de Chewbacca Republic solo protege a Republic
const chewR=D.units.findIndex(u=>u.name==='Chewbacca'&&u.faction==='REPUBLIC');
console.log('c3',gu.name,'chewR',chewR);
run('Rebel Troopers','Rebel Troopers',false,false);
run('C-3P0','Rebel Troopers',true,true); // Divine Influence: las demás tropas protegen a C-3PO y cancelan críticos
run('Rebel Troopers','C-3P0',false,true); // C-3PO no protege a las demás tropas
run('Rebel Troopers','Rebel Troopers',false,true); // sin C-3PO no hay Guardian
run('Mace Windu','x',true,false,'Republic',chewR); // Guardian 2: Commander protege a unidades Commander (icono de rango)
run('Clone Trooper Infantry','x',false,false,'Republic',chewR); // un Corps no es Commander: Chewbacca no lo protege
const chewS=D.units.findIndex(u=>u.name==='IG-100 MagnaGuard');
run('Mace Windu','x',false,false,'Republic',chewS); // MagnaGuard (Separatist unit) no protege a Republic
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
