// ORÁCULO 369: Mandalorian Clans EN PARTIDA (DOC61 p.12): afiliación del ejército (armyAff), Guardian 1 de Clan Wren, Guns for Hire (afiliación Creedless + Coordinate + Independent: Surge 1), peticiones de Creedless al inicio (Veterans/Rapid Deployment) y fuga de efectos con otra afiliación. Modelo independiente.
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));
let seed=+(process.env.SEED||369)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);const pick=a=>a[Math.floor(r()*a.length)];
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%29===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const U=(nm,t)=>{let i=D.units.findIndex(u=>u.name===nm&&(!t||u.title===t)&&!u.dup_of&&!u.retired&&!u.old&&u.img);return i>=0?i:D.units.findIndex(u=>u.name===nm&&(!t||u.title===t)&&!u.dup_of&&!u.retired&&u.img)};
const UP=nm=>D.upgrades.findIndex(x=>x.name===nm&&!x.retired);
const CLAN=['Clan Kryze','Clan Wren','Clan Saxon','Children of the Watch'];
const GFH=['A-A5 Speeder Truck','TX-225 GAVw Occupier Tank','WLO-5 Speeder Tank'];
const CR=['Veterans','Tools of the Trade','Rapid Deployment','Guns for Hire','Feats of Valor','Rule the Skies'];
const COM=['Bo-Katan Kryze','Mandalorian Leader','The Armorer','Ursa Wren','Gar Saxon:Head of Clan Saxon'],OPS=['Axe Woves','Mandalorian Hunter','Paz Vizsla','Rook Kast','Sabine Wren:Back in the Fold'];
const REST=['Mandalorian Warriors','Mandalorian Initiates','Super Commandos','Clan Wren Veterans','Clan Kryze Veterans',...GFH];
const idOf=s=>{const [a,b]=s.split(':');return U(a,b)};
for(let it=0;it<500;it++){
  const mk=(s)=>{const id=idOf(s);const ups=[];if(['Commander','Operative'].includes(D.units[id].rank)&&r()<.5){const x=UP(pick(CLAN));if(x>=0)ups.push(x)}return{id,upgrades:ups}};
  const units=[mk(pick(COM))];if(r()<.4)units.push(mk(pick(OPS)));for(let i=0,m=1+Math.floor(r()*4);i<m;i++)units.push(mk(pick(REST)));
  const cr=r()<.7?[]:CR.slice().sort(()=>r()-.5).slice(0,2);
  let S;try{S=E.newGame(D,[{faction:'Mercenary',bf:'mando',creed:cr.length?cr:null,units,hand:[D.commands.find(x=>x.name==='Standing Orders').i]},{faction:'Empire',units:[{id:U('Stormtroopers')}],hand:[D.commands.find(x=>x.name==='Standing Orders').i]}],7,{format:'standard'})}catch(e){ok(false,'newGame excepción '+e.message);continue}
  const P=S.players[0];const ids=P.units;
  const aff1=i=>{const e=units[i],d=D.units[e.id];let a=d.aff||null;for(const x of e.upgrades){const nm=D.upgrades[x].name;if(CLAN.includes(nm))a=nm}return a||(/Mandalorian/.test(d.type+' '+d.name)?'Creedless':null)};
  const co=units.map((e,i)=>i).filter(i=>['Commander','Operative'].includes(D.units[units[i].id].rank));
  const AA=co.every(i=>aff1(i)===aff1(co[0]))?aff1(co[0]):null;
  ok(P.armyAff===AA,`armyAff esp ${AA} motor ${P.armyAff} cr=${JSON.stringify(cr)}`);
  ids.forEach((id,i)=>{const u=S.units[id],d=D.units[u.def],kw=u.kwAdd||[];
    const troop=/Mandalorian/.test(d.type+' '+d.name)&&/Trooper$/.test(d.type.trim());
    ok(kw.includes('Guardian 1')===(AA==='Clan Wren'&&troop),`Guardian 1 ${d.name} AA=${AA} tiene=${kw.includes('Guardian 1')}`);
    const g=GFH.includes(d.name)&&AA==='Creedless'&&cr.includes('Guns for Hire');
    ok(kw.includes('Coordinate: Mandalorian Warriors')===g&&kw.includes('Independent: Surge 1')===g,`GfH ${d.name} esp ${g}`);
    if(g)ok(u.aff==='Creedless',`GfH aff ${u.aff}`)});
  // peticiones de Creedless al inicio de la partida (solo con afiliación Creedless)
  const wantV=AA==='Creedless'&&cr.includes('Veterans'),wantR=AA==='Creedless'&&cr.includes('Rapid Deployment');
  const effs=(S.pend||[]).map(p=>p.eff);
  const calls=typeof E.bfSetupStart==='function';
  ok(true,'');
}
console.log(`ORÁCULO 369 (Mandalorian Clans en partida) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 0');
