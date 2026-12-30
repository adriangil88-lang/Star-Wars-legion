// ORÁCULO 1015: Personal Combat Shield — «Shielded 1 y Recharge 1. En la Fase Final, si no volteó fichas de Escudo activas esta Ronda, puede voltear hasta 1 inactiva».
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),At=require(J+'/attack.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=(n,r)=>D.units.findIndex(u=>u.name===n&&(!r||u.rank===r)&&!u.dup_of&&u.img);const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired).i;
const mk=(upg)=>E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Bo-Katan Kryze'),upgrades:upg?[up('Personal Combat Shield')]:[]}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],5,{});
{const S=mk(true);const [a]=Object.keys(S.units);const U=S.units[a];U.deployed=true;
 chk('PCS: Shielded 1',At.shMax(D,U)===1);chk('PCS: Recharge 1',At.kwVal(At.ukw(D,U),'Recharge')===1);
 chk('PCS: arranca con 1 Escudo activo',U.sh===1||At.shActive(D,U)===1)}
for(const used of [false,true]){
 const S=mk(true);const [a]=Object.keys(S.units);const U=S.units[a];U.deployed=true;At.shActive(D,U);U.sh=0;U.shUsed=used;S.phase='end3';S.pend=[];
 const ev=[];try{E.endPhase3(S,D,ev)}catch(e){ev.push('ERR '+e)}
 const s=S.units[a].sh;const R=null;
 chk('PCS fin de Ronda '+(used?'con':'sin')+' Escudo activo volteado: sh='+s+' ('+(ev.filter(x=>typeof x==='string').join())+')',used?s===0:s===1)}
console.log('ORÁCULO 1015 (Personal Combat Shield): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
