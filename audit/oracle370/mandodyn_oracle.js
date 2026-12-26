// ORÁCULO 370: efectos dinámicos de Mandalorian Clans (DOC61 p.12): Feats of Valor (≥1 Dauntless, ≥2 ficha al activar, ≥3 Exemplar), Clan Saxon (Recover/Move al derrotar), Clan Kryze (3 fichas verdes no se retiran) y petición inicial de Veterans/Rapid Deployment. Escenarios construidos; modelo independiente.
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CF=require(J+'cardfx.js');
let seed=+(process.env.SEED||370)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);const pick=a=>a[Math.floor(r()*a.length)];
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%23===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const U=(nm,t)=>{let i=D.units.findIndex(u=>u.name===nm&&(!t||u.title===t)&&!u.dup_of&&!u.retired&&!u.old&&u.img);return i>=0?i:D.units.findIndex(u=>u.name===nm&&(!t||u.title===t)&&!u.dup_of&&!u.retired&&u.img)};
const SO=D.commands.find(x=>x.name==='Standing Orders').i;
const AFFU={'Creedless':'Mandalorian Leader','Clan Kryze':'Bo-Katan Kryze','Clan Saxon':'Gar Saxon:Head of Clan Saxon','Clan Wren':'Ursa Wren'};
const mkGame=(aff,cr)=>{const [a,b]=AFFU[aff].split(':');const S=E.newGame(D,[{faction:'Mercenary',bf:'mando',creed:cr,units:[{id:U(a,b)},{id:U('Mandalorian Warriors')},{id:U('Mandalorian Initiates')}],hand:[SO]},{faction:'Empire',units:[{id:U('Stormtroopers')}],hand:[SO]}],11,{format:'standard'});
 for(const id of Object.keys(S.units))S.units[id].deployed=true;S.pend=[];return S};
for(const aff of Object.keys(AFFU))for(let it=0;it<40;it++){
  const feats=r()<.5;const cr=feats?['Feats of Valor',pick(['Veterans','Tools of the Trade','Rapid Deployment','Guns for Hire'])]:['Veterans','Rapid Deployment'];
  const S=mkGame(aff,cr);const P=S.players[0];const AA=P.armyAff;const uid=P.units[1+Math.floor(r()*2)];
  const nk=1+Math.floor(r()*5);
  for(let i=1;i<=nk;i++){S.pend=[];const ev=[];CF.bfKill(D,S,uid,ev);const u=S.units[uid];const kw=u.kwAdd||[];
    const hasF=AA==='Creedless'&&cr.includes('Feats of Valor');
    ok((u.valor||0)===(hasF?i:0),`${aff} valor tras ${i} bajas esp ${hasF?i:0} motor ${u.valor||0}`);
    ok(kw.includes('Dauntless')===(hasF&&i>=1),`${aff} Dauntless i=${i}`);
    ok(kw.includes('Exemplar')===(hasF&&i>=3),`${aff} Exemplar i=${i}`);
    const sax=S.pend.filter(p=>p.eff==='saxonAct').length;ok(sax===(AA==='Clan Saxon'?1:0),`${aff} saxonAct ${sax}`);
    if(AA==='Clan Saxon'){const p=S.pend.find(q=>q.eff==='saxonAct');ok(p&&p.opts.includes('recover')&&p.opts.includes('move'),'saxon opciones')}
    S.pend=[];CF.bfValorStart(D,S,uid);const vt=S.pend.filter(p=>p.eff==='valorTok').length;
    ok(vt===(hasF&&i>=2?1:0),`${aff} valorTok i=${i} n=${vt}`);
    if(vt){const p=S.pend[0];ok(['aim','dodge','surge'].every(t=>p.opts.includes(t))&&p.opts.length===3,'opciones de ficha de Valor')}}
  // Kryze: 3 elecciones, solo fichas verdes presentes, solo con afiliación Clan Kryze
  const S2=mkGame(aff,cr);const toks=['aim','dodge','standby','surge','suppression','strain','poison','smoke'];let green=0;
  for(const id of S2.players[0].units){const u=S2.units[id];for(const t of toks){if(r()<.4){u.tokens[t]=1+Math.floor(r()*2);if(['aim','dodge','standby','surge'].includes(t))green++}}}
  S2.pend=[];CF.keepTokens(D,S2,{},[]);const kp=S2.pend.filter(p=>p.eff==='kryzeKeep');
  const wantK=S2.players[0].armyAff==='Clan Kryze'&&green>0;
  ok(kp.length===(wantK?3:0),`${aff} kryzeKeep n=${kp.length} verdes=${green}`);
  if(kp.length)for(const p of kp)ok(p.opts.every(o=>o==='skip'||/:(aim|dodge|standby|surge)$/.test(o)),'Kryze solo fichas verdes: '+p.opts.join(','));
  // petición inicial de Creedless: Veterans (2 unidades) / Rapid Deployment (≤2)
  const cr3=['Veterans','Rapid Deployment'];const S3=mkGame(aff,cr3);S3.phase='setup';S3.setupStage=1;S3.creedAsked=false;S3.pend=[];
  try{CF.afterPend(D,S3,{rnd:r})}catch(e){ok(false,'afterPend excepción '+e.message)}
  const cl=S3.players[0].units.filter(id=>{const d=D.units[S3.units[id].def];return S3.players[0].armyAff==='Creedless'&&/Mandalorian/.test(d.type+' '+d.name)});
  const pv=S3.pend.find(p=>p.eff==='creedDaunt'),pr=S3.pend.find(p=>p.eff==='tempestSet');
  const want=S3.players[0].armyAff==='Creedless';
  ok(!!pv===want&&!!pr===want,`${aff} peticiones iniciales Veterans/Rapid esp ${want} v=${!!pv} r=${!!pr}`);
  if(pv)ok(pv.max===2&&pv.min===Math.min(2,pv.cand.length)&&pv.cand.length===cl.length&&pv.p===0,'Veterans: elige 2 unidades aliadas Creedless');
  if(pr)ok(pr.max===2&&pr.min===0&&pr.cand.length===cl.length,'Rapid Deployment: hasta 2 unidades aliadas');
  // Rapid Deployment: unidad apartada con Advantage; al activarse por primera vez se despliega y pierde la ficha
  {const S4=mkGame(aff,['Rapid Deployment','Veterans']);const id=S4.players[0].units[1],u=S4.units[id];u.setAside=true;u.adv=1;u.deployed=false;S4.cur={uid:id,actions:2,needRally:true};S4.pend=[];
   const other=S4.players[0].units[2];const bad=CF.bfAsideAct(D,S4,other);ok(bad===false&&S4.pend.length===0,'no apartada: no se despliega');
   const res=CF.bfAsideAct(D,S4,id);const pd=S4.pend[0];
   ok(res===true&&!u.setAside&&!u.adv&&S4.cur.actions===0&&pd&&pd.eff==='asideDeploy'&&pd.uid===id&&pd.optional===true,'Rapid Deployment: primera activación despliega y pierde Advantage');
   S4.pend=[];ok(CF.bfAsideAct(D,S4,id)===false,'solo la primera vez')}
}
console.log(`ORÁCULO 370 (Mandalorian Clans dinámico) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 1');
