// ORÁCULO 472: WE FIGHT FOR OUR FAMILY (Ursa Wren, Clan Wren Veterans, Sabine Wren) — FAQ de keywords.
//  «Cuando una unidad con la keyword hace una acción de Ataque, tras resolver el efecto, elige OTRA unidad aliada con la keyword a Range 2, si puede. La unidad elegida gana 1 Dodge.»
//  F1 candidatas = aliadas con la keyword a ≤12", no el atacante, no enemigas, no lejanas; F2 sin candidatas → ninguna decisión; F3 atacante sin keyword → ninguna;
//  F4 la elegida gana exactamente 1 Dodge y nadie más; F5 decide el jugador del atacante; F6 es obligatoria si hay candidatas (sin opción de omitir); F7 vale con cualquier atacante de la familia.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%9===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());
const ursa=ui('Ursa Wren','Rebel'),vet=ui('Clan Wren Veterans','Rebel'),sab=ui('Sabine Wren','Mercenary'),rtr=ui('Rebel Troopers','Rebel'),st=ui('Stormtroopers','Empire');chk('unidades existen',[ursa,vet,sab,rtr,st].every(x=>x>=0));
// layout: atacante en (10,18), enemigo en (16,18); aliados [id, x] en y=24 (≈6" del atacante o más)
function run(att,allies,seed){const S=E.newGame(D,[{faction:'Rebel',units:[{id:att}].concat(allies.map(a=>({id:a[0]}))),hand:[]},{faction:'Empire',units:[{id:st}],hand:[]}],seed);S.pend=[];S.adv=[null,null];
 const ids=S.players[0].units,a=ids[0],b=S.players[1].units[0];const pl=(id,x,y,s)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=x+(i%2)*1.5;m.y=y+Math.floor(i/2)*1.5;m.dead=false;m.ang=0})};
 pl(a,10,18);allies.forEach((al,i)=>pl(ids[i+1],al[1],al[2]));pl(b,16,18);
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.lastPass=[false,false];S.passed=[false,false];ids.concat([b]).forEach(id=>S.units[id].order={rank:'Corps',faceup:true});
 let R=E.apply(D,S,{t:'activate',p:0,uid:a});if(R.error)return null;let s=R.state,g=0;while(s.pend&&s.pend[0]&&g++<6){const q=E.apply(D,s,{t:'decide',p:0,choice:(s.pend[0].opts||['skip'])[0]});if(q.error)break;s=q.state}
 const po=At.poolOptions(D,s,a,b,false);if(!po.ok)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 R=E.apply(D,s,{t:'attack',p:0,uid:a,target:b,choices:ch});if(R.error)return null;s=R.state;g=0;
 while(s.pend&&s.pend[0]&&s.pend[0].eff==='atkAsk'&&g++<40){const pd=s.pend[0];const q=E.apply(D,s,{t:'decide',p:pd.p,choice:pd.opts[0]});if(q.error)break;s=q.state}
 return {s,ids,a,b}}
const upg=s=>(s.pend||[]).find(p=>p.eff==='upGive'&&p.data&&p.data.up==='We Fight for Our Family');
let tested=0;
const CASES=[
 {n:'Ursa + Veteranos cerca + Sabine lejos',att:ursa,al:[[vet,10,24],[sab,10,40]],exp:[1]},
 {n:'Ursa + Veteranos + Sabine cerca',att:ursa,al:[[vet,10,24],[sab,14,26]],exp:[1,2]},
 {n:'Veteranos atacan; Ursa cerca',att:vet,al:[[ursa,10,24]],exp:[1]},
 {n:'Sabine ataca; Ursa lejos (>12")',att:sab,al:[[ursa,10,40]],exp:[]},
 {n:'Ursa sola con Rebel Troopers cerca (sin keyword)',att:ursa,al:[[rtr,10,24]],exp:[]},
 {n:'Rebel Troopers atacan, Ursa cerca (atacante sin keyword)',att:rtr,al:[[ursa,10,24]],exp:null}];
for(const c of CASES)for(let sd=1;sd<=6;sd++){const r=run(c.att,c.al,sd);if(!r)continue;tested++;const T=c.n+' s'+sd+': ';const pd=upg(r.s);const ids=r.ids;
 if(c.exp===null){chk(T+'F3 sin keyword → sin decisión',!pd);continue}
 if(!c.exp.length){chk(T+'F2 sin candidatas → sin decisión',!pd);continue}
 if(r.s.units[r.a].defeated){continue}
 chk(T+'decisión We Fight for Our Family',!!pd);if(!pd)continue;const want=c.exp.map(i=>ids[i]).sort().join(',');
 chk(T+'F1 candidatas '+want+' ('+pd.opts.slice().sort().join(',')+')',pd.opts.slice().sort().join(',')===want);chk(T+'F5 decide el atacante (p0)',pd.p===0);chk(T+'F6 sin opción de omitir',!pd.opts.includes('skip'));
 const pick=pd.opts[0];const before=ids.concat([r.b]).map(id=>r.s.units[id].tokens.dodge||0);const q=E.apply(D,r.s,{t:'decide',p:0,choice:pick});if(q.error){chk(T+'elegir '+q.error,false);continue}
 const after=ids.concat([r.b]).map(id=>q.state.units[id].tokens.dodge||0);const diff=after.map((x,i)=>x-before[i]);const ei=ids.concat([r.b]).indexOf(pick);
 chk(T+'F4 solo la elegida gana 1 Dodge ('+diff.join(',')+')',diff.every((d,i)=>d===(i===ei?1:0)))}
chk('cobertura ('+tested+')',tested>=20);
console.log('ORÁCULO 472 (We Fight for Our Family) : '+N+' comprobaciones, '+tested+' ataques');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (atacante derrotado durante su ataque; Dodge doble por Defensive Stance en la elegida)');
