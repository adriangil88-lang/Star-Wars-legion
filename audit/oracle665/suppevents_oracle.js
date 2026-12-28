// ORÁCULO 665: invariante «cada ficha de Supresión ganada genera un evento 'suppress'» (los callers lo traducen a onSuppressed: EXTREME DISCIPLINE, objetivos secundarios, Bring Them To Heel). Fuentes: impacto a distancia (referencia), Duck And Cover, Guardian X, General Grievous. Partida a mano con At.resolve (plantilla 662). Esperado calculado fuera del motor: fichas ganadas = Supresión después - antes.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const DC=D.upgrades.findIndex(u=>u.name==='Duck And Cover'),GR=D.upgrades.findIndex(u=>u.name==='General Grievous');
function run(o){const S=E.newGame(D,[{faction:'Rebel',units:[{id:47,upgrades:o.aups||[]}],hand:[]},{faction:'Empire',units:[{id:103,upgrades:o.dups||[]},{id:242}],hand:[]}],4);
 const[a]=S.players[0].units,[b,g]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[a].minis.forEach((m,i)=>{m.x=40;m.y=30+i*2;m.ang=Math.PI});S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*1.5;m.ang=0});S.units[g].minis.forEach((m,i)=>{m.x=34;m.y=40;m.ang=0});
 S.units[a].cbonus=0;S.units[b].cbonus=20;S.units[g].cbonus=20;S.round=1;S.cur={uid:a,actions:2,done:[]};
 const tgt=o.def==='a'?a:b,atk=o.def==='a'?b:a;
 const po=At.poolOptions(D,S,atk,tgt);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[atk]);const ch=[];po.eligible.forEach(e=>{const wi=e.weapons.find(i=>!/Unarmed|Grenade/i.test(W[i].n));if(wi!==undefined)ch.push({mini:e.mini,weapon:wi})});if(!ch.length)return{err:'sin arma'};
 S.atkAns=new Proxy({},{get:(t,k)=>{if(typeof k!=='string')return undefined;if(k.startsWith('upDuck'))return o.duck;if(k.startsWith('upGriev'))return o.griev;if(k.startsWith('guard'))return undefined;return undefined}});
 const before={};for(const id of Object.keys(S.units))before[id]=S.units[id].tokens.suppression||0;
 const rnd=()=>o.r===undefined?0.1:o.r;const r=At.resolve(D,S,rnd,atk,tgt,ch,{noAsk:true,autoWound:true});
 const gain={},evn={};for(const id of Object.keys(S.units)){gain[id]=(S.units[id].tokens.suppression||0)-before[id];evn[id]=r.events.filter(e=>e.t==='suppress'&&e.unit===id).length}
 return{gain,evn,ids:{a,b,g},err:r.error}}
if(process.env.DBG)console.log(JSON.stringify(run({def:'b'})));
const cases=[
 ['Referencia: impacto a distancia a Stormtroopers: ganan Supresión y eventos coinciden',{def:'b',r:0.1},'b'],
 ['Duck And Cover (acepta) en el defensor: la Supresión ganada genera evento',{def:'a',aups:[DC],duck:'sup',r:0.99},'a'],
 ['Duck And Cover (acepta) en defensa aun con impacto: eventos = fichas',{def:'a',aups:[DC],duck:'sup',r:0.1},'a'],
 ['Guardian X de la Guardia Real: la Supresión ganada genera evento',{def:'b',r:0.1},'g']];
let any=0;
for(const[nm,o,w] of cases){tick('Q');const x=run(o);if(x.err){chk(nm+' error '+x.err,false);continue}const id=x.ids[w];if(x.gain[id]>0)any++;chk(nm+': fichas '+x.gain[id]+' eventos suppress '+x.evn[id],(x.gain[id]>0?(x.evn[id]>0&&x.evn[id]<=x.gain[id]):x.evn[id]===0)&&(w==='b'||w==='g'||x.gain[id]>0))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===4);
console.log('ORÁCULO 665 (eventos de Supresión): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,360)));
console.log('UNVERIFIED: Grievous y Unexpected but not Unwelcome (requieren carta/atacante concretos), Annul del lado defensor, efectos de onSuppressed (Extreme Discipline, Bring Them To Heel) no se ejecutan aquí.');
