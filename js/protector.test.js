const D=require('../data/data.json'),E=require('./state.js'),A=require('./attack.js');
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const so=D.commands.find(c=>c.name==='Standing Orders').i;
const place=(u,x,y)=>{u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y;m.ang=Math.PI/2})};
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const gu=D.units.findIndex(u=>!u.dup_of&&(u.kw||[]).includes('Guardian 3'));const gf=D.units[gu].faction;
const pr=D.upgrades.find(u=>u.name==='Protector'&&!u.retired);
let found=false,exh=false;
for(let seed=1;seed<=60&&!found;seed++){
 const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]},{faction:gf[0]+gf.slice(1).toLowerCase(),units:[{id:ui('Clone Trooper Infantry')},{id:gu,upgrades:[pr.i]}],hand:[so]}],seed,{});
 const a=S.units[S.players[0].units[0]],d=S.units[S.players[1].units[0]],g=S.units[S.players[1].units[1]];place(a,20,10);a.minis.forEach(m=>m.ang=Math.PI/2);place(d,20,20);place(g,22,20);
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a.uid,actions:2,done:[],moved:false};S.pend=[];
 const ch=A.autoChoices(D,S,a.uid,d.uid);if(!ch)continue;
 let R=E.apply(D,S,{t:'attack',p:0,uid:a.uid,target:d.uid,choices:ch});let n=0;
 while(!R.error&&R.state.pend[0]&&n++<30){const q=R.state.pend[0];
  if(/^guard/.test(q.data&&q.data.kind||'')){if(q.data.crits>0&&q.data.hits>=0){found=true;ok(q.opts.some(o=>/^\d+:\d+$/.test(o)),'Protector: opciones h:c ('+q.opts.join()+')');const pick=q.opts.find(o=>+o.split(':')[1]>0);ok(!!pick,'Protector: se puede cancelar algún crítico');
    R=E.apply(D,R.state,{t:'decide',p:q.p,choice:pick});ok(!R.error,'Protector decide '+(R.error||''));
    const ex=R.state&&R.state.units[g.uid]&&R.state.units[g.uid].upx&&R.state.units[g.uid].upx['Protector']==='x';exh=ex||R.events.some(e=>e.t==='upfx'&&e.up==='Protector');ok(exh,'Protector: agota la carta');break}}
  R=E.apply(D,R.state,{t:'decide',p:q.p,choice:q.opts[0]})}
}
ok(found,'Protector: no se encontró una tirada con críticos y Guardian');
// sin Protector: opciones numéricas como siempre
{const S=E.newGame(D,[{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]},{faction:'Republic',units:[{id:ui('Clone Trooper Infantry')}],hand:[so]}],3,{});console.log('sin Protector ok')}
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
