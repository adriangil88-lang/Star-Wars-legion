// ORÁCULO 865 (FAQ Entourage: «la unidad especificada ignora el requisito de Corps para dar Backup a la unidad con Entourage»)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const nm=(n,r)=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&(!r||u.rank===r));
const place=(S,uid,x,y)=>S.units[uid].minis.forEach((m,i)=>{m.x=x;m.y=y+i*1.2;m.dead=false;m.ang=Math.PI/2});
// nº de eventos backup en N ataques a distancia (atacante rebelde a ~16") contra el defensor con proveedor dado
const run=(defName,provName,N)=>{let bk=0,att=0;for(let sd=1;sd<=N;sd++){
 const S=E.newGame(D,[{faction:'Empire',units:[{id:nm(defName)},{id:nm(provName)}],hand:[]},{faction:'Rebel',units:[{id:nm('Rebel Troopers')}],hand:[]}],sd,{});S.format='standard';S.round=2;S.adv=[null,null];for(const id in S.units)S.units[id].deployed=true;
 const [Z,V]=S.players[0].units,X=S.players[1].units[0];place(S,Z,30,20);place(S,V,32.5,21.5);place(S,X,30,38);
 S.phase='activation';S.sub='acting';S.turn=1;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const ch=AT.autoChoices(D,S,X,Z,true);if(!ch||!ch.length)continue;let r=E.apply(D,S,{t:'attack',p:1,uid:X,target:Z,choices:ch});if(r.error)continue;att++;
 let S2=r.state,evs=[].concat(r.events||[]),g=0;while(S2.pend&&S2.pend.length&&g++<14){const pd=S2.pend[0];r=E.apply(D,S2,{t:'decide',p:pd.p,choice:pd.opts&&pd.opts[pd.opts.length-1]});if(r.error)break;S2=r.state||S2;evs.push(...(r.events||[]))}
 if(process.env.DBG)console.log(sd,evs.map(e=>e.t).join(","));bk+=evs.filter(e=>e.t==='backup').length}return {bk,att}};
const a=run('Director Orson Krennic','Imperial Death Troopers',60),b=run('Director Orson Krennic','Stormtroopers',60),c=run('Director Orson Krennic','Scout Troopers',60),d=run('Grand Moff Tarkin','Darth Vader',60);
chk('Krennic + Death Troopers (Entourage, Special Forces): hay Backup ('+a.bk+' en '+a.att+')',a.att>=30&&a.bk>0);tick('ent');
chk('Krennic + Stormtroopers (Corps): hay Backup (control '+b.bk+')',b.att>=30&&b.bk>0);tick('corps');
chk('Krennic + Scout Troopers (Special Forces no Entourage): NO hay Backup ('+c.bk+')',c.att>=30&&c.bk===0);tick('noent');
chk('Tarkin + Darth Vader (Entourage: Darth Vader, Commander): hay Backup ('+d.bk+')',d.att>=30&&d.bk>0);tick('vader');
console.log('ORÁCULO 865 (Entourage → Backup) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
