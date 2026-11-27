// Ranuras concedidas por iconos de mejoras (verificado con imágenes de las cartas + takras/FFG)
const fs=require('fs'),assert=require('assert');const D=JSON.parse(fs.readFileSync('../data/data.json','utf8'));const A=require('./army.js');
const U=n=>D.units.findIndex(x=>x&&x.name===n),G=n=>D.upgrades.findIndex(x=>x&&x.name===n);
const txt=n=>D.upgrades[G(n)].txt;
assert(/gains 1 Training and 1 Grenades upgrade icon/.test(txt('Clone Captain Rex')));
for(const n of['General Grievous','Kraken','Cassian Andor (Sniper Config)','Imperial Probe Droid','Pyke Syndicate Foot Soldier Squad','Agent Kallus'])assert(/1 Heavy Weapon upgrade icon/.test(txt(n)),n);
assert(/gains 1 Training upgrade icon/.test(txt('Rebel Trooper Captain'))&&/a Training upgrade icon/.test(txt('Stormtrooper Captain')));
// Pyke Squad concede 1 Heavy Weapon extra: Foot Soldiers (ranuras Heavy Weapon base) + 2 mejoras Heavy Weapon
const pf=D.units.findIndex(x=>x&&x.name==='Pyke Syndicate Foot Soldiers'),base=(D.units[pf].upgrades||{})['Heavy Weapon']||0;
const hw=D.upgrades.filter(x=>x&&x.type==='Heavy Weapon'&&x.restr&&x.restr.include&&x.restr.include.unit&&x.restr.include.unit.includes('Pyke Syndicate Foot Soldiers')).map(x=>x.i);
const sq=G('Pyke Syndicate Foot Soldier Squad');
const mk=ups=>A.validate(D,{format:'standard',limit:800,faction:null,units:[{id:pf,upgrades:ups}]});
const slotErr=r=>(r.errors||r.errs||[]).filter(e=>/ranuras/.test(e));
const r1=mk([sq,...hw.slice(0,base+1)]),r2=mk([sq,...hw.slice(0,base+2)]);
console.log('base HW',base,'hw cards',hw.length,JSON.stringify(slotErr(r1)),JSON.stringify(slotErr(r2)));
assert.strictEqual(slotErr(r1).length,0,'con Squad cabe 1 Heavy Weapon extra');
if(hw.length>=base+2)assert(slotErr(r2).length>0,'2 extra no caben');
assert(slotErr(mk([hw[0],hw[1]])).length>0,'sin Squad 2 Heavy Weapon no caben');assert.strictEqual(slotErr(mk([sq,hw[0],hw[1]])).length,0);
console.log('slots ok');
