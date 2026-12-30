// ORÁCULO 1013: comparaciones por afiliación (Ewok = Bright Tree Trooper) y no por nombre: Herbal Medicine y Bright Tree Village (retiran 1 Supresión menos).
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),CFx=require(J+'/cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img);const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired).i;
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0})};
const BT=D.units.filter(u=>u.aff==='Bright Tree'&&!u.dup_of&&u.img);
/* Herbal Medicine: candidatos = Ewok Trooper (afiliación Bright Tree + tipo Trooper) a Range 1 */
for(const [name,want] of [['Ewok Slingers',true],['Ewok Skirmishers',true],['Wicket',true],['C-3PO',true],['Chewbacca',false],['Stormtroopers',false]]){
 const i=ui(name);const nm=name==='Chewbacca'?'Chewbacca':name;const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Logray'),upgrades:[up('Herbal Medicine')]},{id:i}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],5,{});
 const [a,b,f]=Object.keys(S.units);place(S,a,30,10);place(S,b,34,10);place(S,f,30,40);S.units[b].minis[0].wounds=1;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];
 const R=E.apply(D,S,{t:'ucard',p:0,uid:a,name:'Herbal Medicine'});const pd=R.state&&R.state.pend&&R.state.pend[0];const cand=pd&&pd.cand||[];
 chk('Herbal Medicine: '+name+' '+(want?'es':'no es')+' Ewok Trooper candidato ('+(R.error||cand.join(','))+')',want?cand.includes(b):!cand.includes(b))}
/* Bright Tree Village: unidades Ewok (Bright Tree Trooper) retiran 1 Supresión menos en la fase final */
for(const [name,want] of [['Ewok Skirmishers',true],['Logray',true],['Wicket',true],['C-3PO',true],['Chewbacca',false],['Stormtroopers',false]]){
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui(name)}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],5,{});S.players[0].bf='brighttree';const a=Object.keys(S.units)[0];S.units[a].deployed=true;S.units[a].tokens.suppression=2;
 chk('Bright Tree Village: '+name+' '+(want?'retira 1 menos':'retira normal'),CFx.bfNoSupp(D,S,a)===want)}
/* Pirate Captain (WLO-5): «Choose 1 Pyke Syndicate unit within Range 1» → afiliación Pyke Syndicate (incluye una unidad que la gana por mejora y excluye un nombre con Pyke de otra afiliación) */
for(const [name,upg,want] of [['Pyke Syndicate Foot Soldiers',null,true],['WLO-5 Speeder Tank','Pyke Syndicate Crew',true],['Stormtroopers',null,false]]){
 const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('WLO-5 Speeder Tank'),upgrades:[up('Pirate Captain')]},{id:ui(name),upgrades:upg?[up(upg)]:[]}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],5,{});
 const [a,b,f]=Object.keys(S.units);place(S,a,30,10);place(S,b,34,12);place(S,f,30,40);S.units[b].tokens.suppression=1;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a,actions:2,done:[],moved:false};S.pend=[];S.lastPass=[false,false];S.passed=[false,false];
 const R=E.apply(D,S,{t:'ucard',p:0,uid:a,name:'Pirate Captain'});const pd=R.state&&R.state.pend&&R.state.pend[0];const cand=pd&&pd.cand||[];chk('Pirate Captain: '+name+(upg?' con '+upg:'')+' '+(want?'es':'no es')+' Pyke Syndicate candidato ('+(R.error||cand.join(','))+')',want?cand.includes(b):!cand.includes(b))}
console.log('ORÁCULO 1013 (afiliación vs nombre): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
