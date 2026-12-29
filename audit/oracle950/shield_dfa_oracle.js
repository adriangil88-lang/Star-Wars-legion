// ORÁCULO 950: Shielded X (FAQ: fichas de Escudo de la unidad, activas/inactivas; al defender contra ataque a distancia puede voltear cualquier número de activas para cancelar 1 Hit o 1 Crit por ficha) y Death From Above (FAQ: el defensor no puede usar Cobertura si el líder atacante solapa terreno no-área de mayor altura que el del líder defensor). Ataques reales: Droidekas #181 (Shielded 4, 2 minis, 3 heridas) y Geonosian Warriors #194.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let AF='hit';Dice.rollPool=(r,k,cs)=>cs.map(c=>({color:c,face:k==='atk'?AF:'blank'}));Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?AF:'blank'});
const ST=103,DK=181,GW=194;
const go=(atk,afac,def,dfac,opt)=>{opt=opt||{};const S=E.newGame(D,[{faction:afac,units:[{id:atk}],hand:[]},{faction:dfac,units:[{id:def}],hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];const dy=opt.melee?1:4;S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10+dy;m.ang=-Math.PI/2;m.dead=false});
 if(opt.sh!==undefined)S.units[Z].sh=opt.sh;S.terrain=opt.terrain||[];
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const nm=opt.nm||1;const ch=[];for(let i=0;i<nm;i++)ch.push({mini:i,weapon:opt.w});
 let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});let g=0,AE=(r.events||[]).slice();while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<40){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]});AE=AE.concat(r.events||[])}
 if(r.error)return {err:r.error};const B=r.state.units[Z];let w=0;B.minis.forEach(m=>{w+=m.dead?3:(m.wounds||0)});const cv=AE.filter(e=>e&&e.t==='cover');return {err:null,w,sh:B.sh,def:!!B.defeated,cv:cv.length?cv[cv.length-1].cover:'(sin evento)',shEv:AE.filter(e=>e&&e.t==='shield').reduce((s,e)=>s+(e.n||0),0)}};
let a;
AF='hit';
a=go(ST,'Empire',DK,'Separatist',{w:1,nm:2});chk('Shielded 4: 2 Hits a distancia se cancelan con 2 fichas (heridas '+a.w+', fichas '+a.sh+', err '+a.err+')',!a.err&&a.w===0&&a.sh===2);tick('s2');
a=go(ST,'Empire',DK,'Separatist',{w:1,nm:4});chk('4 Hits con 4 fichas: todos cancelados, 0 fichas activas (heridas '+a.w+', fichas '+a.sh+')',!a.err&&a.w===0&&a.sh===0);tick('s4');
a=go(ST,'Empire',DK,'Separatist',{w:1,nm:4,sh:1});chk('Solo 1 ficha activa: cancela 1 de 4 Hits → 3 heridas (heridas '+a.w+', fichas '+a.sh+')',!a.err&&a.w===3&&a.sh===0);tick('s1');
a=go(ST,'Empire',DK,'Separatist',{w:1,nm:4,sh:0});chk('0 fichas activas: 4 heridas (heridas '+a.w+')',!a.err&&a.w===4);tick('s0');
AF='crit';
a=go(ST,'Empire',DK,'Separatist',{w:1,nm:2});chk('Crit también se cancela con ficha (1 por ficha): 0 heridas (heridas '+a.w+', fichas '+a.sh+')',!a.err&&a.w===0&&a.sh===2);tick('crit');
AF='hit';
a=go(ST,'Empire',DK,'Separatist',{w:0,melee:true,nm:1});chk('Ataque cuerpo a cuerpo: no se pueden usar fichas de Escudo (fichas '+a.sh+', heridas '+a.w+', err '+a.err+')',!a.err&&(a.sh===undefined||a.sh===4)&&a.w===1);tick('melee');
/* Death From Above */
const hi=(y)=>({id:'h',poly:[[20,y-3],[50,y-3],[50,y+3],[20,y+3]],h:3,type:'scatter',cover:'none',blocks:false});
const area=(y,c)=>({id:'a',poly:[[20,y-2],[50,y-2],[50,y+3],[20,y+3]],h:0,type:'area',cover:c,blocks:false});
a=go(GW,'Separatist',ST,'Empire',{w:1,terrain:[area(14,'heavy')]});chk('control Geonosian sin altura: Cobertura pesada (obtenido '+a.cv+', err '+a.err+')',!a.err&&a.cv==='heavy');tick('dfa_ctl');
a=go(GW,'Separatist',ST,'Empire',{w:1,terrain:[area(14,'heavy'),hi(10)]});chk('Death From Above, líder atacante sobre terreno más alto: el defensor no usa Cobertura (obtenido '+a.cv+')',!a.err&&a.cv==='none');tick('dfa');
a=go(ST,'Empire',ST,'Empire',{w:1,terrain:[area(14,'heavy'),hi(10)]});chk('Sin Death From Above (Stormtroopers) sobre terreno alto: sigue la Cobertura pesada (obtenido '+a.cv+')',!a.err&&a.cv==='heavy');tick('dfa_none');
a=go(GW,'Separatist',ST,'Empire',{w:1,terrain:[area(14,'heavy'),hi(10),hi(14)]});chk('Defensor líder en terreno igual de alto: Cobertura se mantiene (obtenido '+a.cv+')',!a.err&&a.cv==='heavy');tick('dfa_same');
console.log('ORÁCULO 950 (Shielded X y Death From Above) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
