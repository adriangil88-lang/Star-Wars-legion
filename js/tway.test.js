const fs=require('fs');const E=require('./testprio.js')(require('./state.js'));
const D=JSON.parse(fs.readFileSync(__dirname+'/../data/data.json'));
const ci=n=>D.commands.find(c=>c.name===n).i,ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
function mk(name,far){
 const S=E.newGame(D,[{faction:'Rebel',units:['Bo-Katan Kryze',name,'Clan Wren Veterans'].map(n=>({id:ui(n)})),hand:[ci('Standing Orders')]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[ci('Standing Orders')]}],3,{});
 S.adv=[null,null];S.pend=S.pend||[];S.objs=S.objs||[];let k=0;for(const id in S.units){const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=20+(u.owner===0?k*(far?30:5):0)+i*1.3;m.y=u.owner===0?10:40;m.ang=Math.PI/2});k++}
 return S}
function go(name,far){let S=mk(name,far);const ap=a=>{const R=E.apply(D,S,a);if(R.error)throw new Error(R.error+' '+JSON.stringify(a)+' '+S.phase+'/'+S.sub+' turn'+S.turn);S=R.state;return R};
 for(const q of[0,1])if(S.sub==='select'&&S.players[q].played===null)ap({t:'selectCard',p:q,card:ci('Standing Orders')});
 const din=S.players[0].units[0],paz=S.players[0].units[1],third=S.players[0].units[2],tr=S.players[1].units[0];
 for(const q of [0,1])if(S.sub==='nominate'&&!S.players[q].commander&&S.players[q].played!==null)ap({t:'nominate',p:q,uid:q===0?din:tr});
 for(let g=0;g<4&&S.sub==='issue';g++){const pl=S.turn;const R2=E.apply(D,S,{t:'issue',p:pl,uids:pl===0?[paz]:[tr]});if(R2.error){console.log('issue err',R2.error);break}S=R2.state}
 return S}
let S=go('Paz Vizsla',false);console.log('pend',(S.pend||[]).map(p=>p.eff+':'+(p.cand||[]).length));
ok((S.pend||[]).some(p=>p.eff==='twAct'&&p.data.act==='aim'&&p.max===2),'Paz: elige hasta 2 unidades para Aim');
const pd=(S.pend||[]).find(p=>p.eff==='twAct');if(pd){const ids=pd.cand.slice(0,2);const R=E.apply(D,S,{t:'decide',p:pd.p,uids:ids});ok(!R.error,'respuesta válida '+(R.error||''));if(!R.error)ok(ids.every(i=>R.state.units[i].tokens.aim===1),'las unidades elegidas ganan 1 Aim')}
S=go('The Armorer',false);ok((S.pend||[]).some(p=>p.eff==='twOpt'&&p.opts.includes('move1')&&p.opts.includes('recover2')),'Armorer: elige Move 1 o Recover 2 ('+(S.pend||[]).map(p=>p.eff)+')');
S=go('Paz Vizsla',true);ok(!(S.pend||[]).some(p=>p.eff==='twAct'),'sin aliadas a Range 2 no hay efecto');
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
