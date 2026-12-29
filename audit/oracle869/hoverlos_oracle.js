// ORÁCULO 869 (FAQ Hover: «Hover: Ground se trata como Ground Vehicle para LOS; para el resto sigue siendo Repulsor Vehicle»; Hover: Air no bloquea LOS)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const place=(S,uid,x,y)=>S.units[uid].minis.forEach((m,i)=>{m.x=x;m.y=y+i*1.2;m.dead=false;m.ang=Math.PI/2});
// ¿el vehículo intermedio figura entre los bloqueadores de LOS del ataque?
const blocks=(midId,midFac)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id:nm('Stormtroopers')}],hand:[]},{faction:'Rebel',units:[{id:nm('Rebel Troopers')}],hand:[]},],3,{});
 // tercera unidad: el intermedio, del propietario 1 (defensor)
 const S2=E.newGame(D,[{faction:'Empire',units:[{id:nm('Stormtroopers')}],hand:[]},{faction:FAC[String(D.units[midId].faction).toUpperCase()],units:[{id:midId},{id:nm('Rebel Troopers')}],hand:[]}],3,{});S2.format='standard';S2.round=2;S2.adv=[null,null];for(const id in S2.units)S2.units[id].deployed=true;
 const X=S2.players[0].units[0],[M,Z]=S2.players[1].units;place(S2,X,30,20);place(S2,M,30,28);place(S2,Z,30,36);
 const W=AT.worldOf(D,S2);const sq=(W.blockers||[]).some(b=>Math.abs(b.y-28)<4&&Math.abs(b.x-30)<4);const po1=AT.poolOptions(D,S2,X,Z,true);place(S2,M,50,28);const po2=AT.poolOptions(D,S2,X,Z,true);return {sq,n:W.blockers.length,los1:!!(po1&&po1.ok),los2:!!(po2&&po2.ok)}};
const hg=blocks(nm('A-A5 Speeder Truck')),hg2=blocks(nm('WLO-5 Speeder Tank')),gv=blocks(nm('AT-ST')),ha=blocks(nm('Imperial Probe Droid')),sp=blocks(nm('T-47 Airspeeder'));
chk('Hover: Ground (A-A5 Speeder Truck) bloquea LOS como Ground Vehicle',hg.sq);tick('hg');
chk('Hover: Ground (WLO-5 Speeder Tank) bloquea LOS',hg2.sq);tick('hg2');
chk('control: Ground Vehicle (AT-ST) bloquea LOS',gv.sq);tick('gv');
chk('Hover: Air (Imperial Probe Droid, Trooper) NO bloquea LOS',!ha.sq);tick('ha');
chk('Repulsor sin Hover (T-47 Airspeeder, Speeder 2) NO bloquea LOS',!sp.sq);tick('rep');
chk('LOS real: con el Hover: Ground delante NO hay ataque y apartado SÍ ('+hg.los1+'/'+hg.los2+')',!hg.los1&&hg.los2);tick('real');chk('LOS real: con el Probe Droid (Hover: Air) delante SÍ hay ataque ('+ha.los1+')',ha.los1);tick('realAir');
console.log('ORÁCULO 869 (Hover y LOS) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
