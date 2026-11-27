const D=require('../data/data.json'),E=require('./state.js'),A=require('./attack.js');const so=D.commands.find(c=>c.name==='Standing Orders').i;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const mk=(un,upn)=>{const ui=D.units.findIndex(u=>u.name===un&&!u.dup_of),up=D.upgrades.find(u=>u.name===upn&&!u.retired);ok(ui>=0&&up,'datos '+un+'/'+upn);const S=E.newGame(D,[{faction:'Separatist',units:[{id:ui,upgrades:[up.i]}],hand:[so]},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.name==='Stormtroopers')}],hand:[so]}],1,{});return A.ukw(D,S.units[S.players[0].units[0]])};
ok(!mk('AAT Battle Tank','T-Series Tactical Droid Pilot').some(k=>/^AI/.test(k)),'T-Series pierde AI: Attack');
ok(mk('AAT Battle Tank','Engagement Protocols').includes('AI: Attack, Move'),'Engagement Protocols: AI: Attack, Move');
const g=D.units.find(u=>u.name==='General Grievous');if(g){const k=mk('General Grievous','General Grievous');ok(!k.some(x=>/^AI/.test(x)),'Grievous pierde AI')}
{const ui=D.units.findIndex(u=>u.name==='Imperial Officer'&&!u.dup_of),up=D.upgrades.find(u=>u.name==='Combat Armor (Empire)'&&!u.retired);const S=E.newGame(D,[{faction:'Empire',units:[{id:ui,upgrades:[up.i]},{id:ui}],hand:[so]},{faction:'Rebel',units:[{id:D.units.findIndex(u=>u.name==='Rebel Troopers')}],hand:[so]}],1,{});const a=S.units[S.players[0].units[0]],b=S.units[S.players[0].units[1]];ok(a.defCol==='red'&&a.noSurgeDef,'Combat Armor: defensa roja sin Surge: block');ok(!b.defCol&&!b.noSurgeDef,'sin Combat Armor: sin cambios')}
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
