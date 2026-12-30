// ORÁCULO 1012: Weequay/Pyke/Black Sun Crew (afiliación Raiders), Hacked Comms Unit, 327th Star Corps, Personal Combat Shield, Developing Sympathies.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),CC=require(J+'/cardcmd.js'),At=require(J+'/attack.js'),Dice=require(J+'/dice.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img);const up=n=>D.upgrades.find(u=>u.name===n&&!u.retired).i;
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0})};
function g(fac,list,opp){return E.newGame(D,[{faction:fac,units:list.map(([n,u])=>({id:ui(n),upgrades:u?[up(u)]:[]})),hand:[]},{faction:'Rebel',units:(opp||['Rebel Troopers']).map(n=>({id:ui(n)})),hand:[]}],3,{})}
const pends=(S,eff)=>(S.pend||[]).filter(p=>p.eff===eff);
const startAP=S=>{S.pend=[];S.phase='activation';S.turn=0;S.sub='choose';E.apply&&0;const CCm=CC;CCm.actStart(D,S,{rnd:Math.random},[])};
/* Crew de WLO-5: «if there are 1 or more other allied [Raiders|Pyke Syndicate|Black Sun] units within Range 1» */
function crew(upg,otherName,otherUp,dist,expectOffer,label){const S=g('Mercenary',[['WLO-5 Speeder Tank',upg],[otherName,otherUp]],['Stormtroopers']);const [a,b]=Object.keys(S.units);place(S,a,10,10);place(S,b,10,10+dist);const foe=Object.keys(S.units).find(x=>S.units[x].owner===1);place(S,foe,40,40);
 /* el motor lanza la oferta al inicio de la Fase de Activación (state.js startPhase); lo emulamos llamando al flujo de endPhase→activation */
 S.pend=[];S.players.forEach(q=>{q.played=null});E.createPools(D,S,[]);const o=pends(S,'upActOpt').filter(p=>p.data.uid===a&&p.data.name===upg);chk('Crew '+upg+': '+label+' ('+o.length+' ofertas)',expectOffer?o.length===1:o.length===0)}
crew('Weequay Crew','Swoop Bike Riders',null,4,true,'otra unidad Raiders (Swoop Bike Riders) a Range 1 ofrece Aim/Dodge');
crew('Weequay Crew','Weequay Pirates',null,4,true,'Weequay Pirates (Raiders sin afiliación en datos) a Range 1 ofrece Aim/Dodge');
crew('Weequay Crew','Weequay Pirates',null,14,false,'Raiders a >Range 1 no ofrece');
crew('Weequay Crew','Stormtroopers',null,4,false,'una unidad no Raiders a Range 1 no ofrece');
crew('Weequay Crew','WLO-5 Speeder Tank','Pyke Syndicate Crew',4,false,'otra WLO-5 que perdió Raiders (Pyke Syndicate Crew) no cuenta');
crew('Pyke Syndicate Crew','WLO-5 Speeder Tank','Pyke Syndicate Crew',4,true,'Pyke Syndicate Crew con otra Pyke Syndicate a Range 1 ofrece');
crew('Black Sun Crew','Swoop Bike Riders',null,4,false,'Black Sun Crew con un Raiders (no Black Sun) a Range 1 no ofrece');
console.log('ORÁCULO 1012 (mejoras lote 2): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
