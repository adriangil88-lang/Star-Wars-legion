const D=require('../data/data.json'),E=require('./state.js'),A=require('./attack.js');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const up=n=>D.upgrades.findIndex(u=>u.name===n&&!u.retired);
const bb=D.units.findIndex((u,i)=>u.name==='The Bad Batch'&&!u.dup_of&&(u.kw||[]).includes('Mercenary: Rebel'));
const mk=ups=>E.newGame(D,[{faction:'Rebel',units:[{id:bb,upgrades:ups}],hand:[]},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.name==='Stormtroopers')}],hand:[]}],1,{});
for(const [ups,expectOmega] of [[[up('Wrecker'),up('Omega Mascot of the 99th')],false],[[up('Omega Mascot of the 99th')],true]]){
 const S=mk(ups);const U=S.units[S.players[0].units[0]];
 const idx=U.minis.map((m,i)=>i).filter(i=>U.minis[i].cp&&/^Omega/.test(D.upgrades[U.minis[i].up].name));
 ok(idx.length===1,'Omega Counterpart presente ('+idx.length+')');
 const o=A.woundOptions?A.woundOptions(D,U):null;
 if(o)ok(o.includes(idx[0])===expectOmega,'Omega '+(expectOmega?'puede':'no puede')+' recibir Heridas con '+ups.length+' mejoras (opciones '+o+')');else console.log('woundOptions no exportada');
}
// Sabine Wren (mejora): acción libre de Graffiti si no hay Graffiti aliado
{const S=E.newGame(D,[{faction:'Rebel',units:[{id:D.units.findIndex(u=>u.name==='Clan Wren Veterans'),upgrades:[up('Sabine Wren')]}],hand:[]},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.name==='Stormtroopers')}],hand:[]}],1,{});
 const id=S.players[0].units[0];ok(E.grFree(D,S,id)===true,'mejora Sabine Wren concede Graffiti');
 (S.objs=S.objs||[]).push({gr:true,owner:0});ok(E.grFree(D,S,id)===false,'con Graffiti aliado ya no');}
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
