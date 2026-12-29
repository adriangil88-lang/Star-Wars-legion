const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js'),Attack=require(J+'attack.js'),Mission=require(J+'mission.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let DEFC=[];Dice.rollPool=(r,k,cs)=>{if(k==='def')DEFC.push(cs.join(','));return cs.map(c=>({color:c,face:k==='atk'?'hit':'blank'}))};Dice.rollDie=(r,k,c)=>({color:c,face:'blank'});

// ORÁCULO 988: Dug In (Training): «While this unit is completely within Allied Territory and while it does not have a facedown Order token, this unit rolls red defense dice instead of white defense dice when rolling its Cover Pool.»
const DI=D.upgrades.findIndex(u=>u.name==='Dug In'&&!u.retired);const rnd=(()=>{let a=12345;return()=>{a=(a*1664525+1013904223)%4294967296;return a/4294967296}})();
const mission='STANDARD'; const names=Object.keys(D.maps||{}).length?null:null;
const run=(o)=>{DEFC=[];const S=E.newGame(D,[{faction:'Empire',units:[{id:103}],hand:[]},{faction:'Rebel',units:[{id:52,upgrades:o.noup?[]:[DI]}],hand:[]}],3,{});S.format='standard';S.blue=0;S.round=1;
 const mnames=['BATTLE LINES','OUTFLANK','PAYLOAD','SWEEP'];let ms=null;for(const n of [...new Set(Object.values(D.battle).filter(b=>b.kind==='deployment'&&b.mode==='standard').map(b=>b.name.toUpperCase()))].filter(n=>D.maps[n]&&D.maps[n].W===72)){try{ms=Mission.setup(D,S,rnd,n,false);if(ms)break}catch(e){}}
 S.mission=ms;if(!ms)return {err:'sin misión'};
 for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 // posición del defensor: dentro / fuera del Territorio aliado (buscada con Mission.inAllied) / a caballo entre ambos
 let px=null,py=null;const want=o.where;for(let y=4;y<32&&px===null;y+=(want==='edge'?0.1:1.5))for(let x=6;x<66;x+=(want==='edge'?0.1:1.5)){const ins=[-1.5,0,1.5,3].every(dx=>[-1.5,0,1.5,3].every(dy=>Mission.inAllied(S,1,x+dx,y+dy)));const out=[0,1,2,3].every(k=>!Mission.inAllied(S,1,x+(k%2)*1.2,y+Math.floor(k/2)*1.2));const edge=Mission.inAllied(S,1,x,y)&&(!Mission.inAllied(S,1,x+0.45,y)||!Mission.inAllied(S,1,x-0.45,y)||!Mission.inAllied(S,1,x,y+0.45)||!Mission.inAllied(S,1,x,y-0.45))&&Mission.inAllied(S,1,x,y+7)&&true;const mix=!ins&&!out&&[0,1,2,3].some(k=>Mission.inAllied(S,1,x+(k%2)*1.2,y+Math.floor(k/2)*1.2));if(want==='in'&&ins||want==='out'&&out||want==='half'&&mix||want==='edge'&&edge){px=x;py=y;break}}
 if(px===null)return {err:'sin posición '+want};
 S.units[Z].minis.forEach((m,i)=>{m.x=px+(i%2)*1.2;m.y=py+Math.floor(i/2)*1.2+0;m.ang=-Math.PI/2;m.dead=false;if(i>3){m.x=px+2.5;m.y=py+i*0.3}});
 S.units[X].minis.forEach((m,i)=>{m.x=px+i*1.2;m.y=py+7;m.ang=Math.PI/2;m.dead=false});
 S.terrain=[{id:'bar1',poly:[[-1.5,-.5],[1.5,-.5],[1.5,.5],[-1.5,.5]].map(p=>[p[0]+px+.6,p[1]+py+2.5]),h:1,type:'scatter',cover:'heavy',barricade:true,cx:px+.6,cy:py+2.5,ang:0,owner:1}];
 S.units[Z].order=o.facedown?{rank:'Corps',faceup:false}:{rank:'Corps',faceup:true};
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 const po=Attack.poolOptions(D,S,X,Z,false);if(!po||!po.ok)return {err:'nook '+JSON.stringify(po&&po.why||'')};const ch=[{mini:po.eligible[0].mini,weapon:po.eligible[0].weapons[0]}];let r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});let g=0;while(r.state&&r.state.pend&&r.state.pend.length&&g++<12){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:(pd.opts||[])[0],uids:pd.cand?[pd.cand[0]]:undefined});if(r.error)break}
 if(process.env.DBG)console.log(JSON.stringify((r.events||[]).filter(e=>/roll|result|atkSum/.test(e.t))).slice(0,500),JSON.stringify(po.eligible.length),S.units[Z].minis.length);return {err:r.error||null,def:DEFC.slice()}};
const isR=a=>!a.err&&a.def.length>0&&/red/.test(a.def[0]),isW=a=>!a.err&&a.def.length>0&&/white/.test(a.def[0])&&!/red/.test(a.def[0]);
let a=run({where:'in'});chk('Dentro del Territorio aliado, Orden boca arriba: Cobertura con dados ROJOS ('+JSON.stringify(a)+')',isR(a));tick('in');
let b=run({where:'in',facedown:true});chk('Con ficha de Orden boca abajo: dados blancos ('+JSON.stringify(b.def)+')',isW(b));tick('down');
let c=run({where:'out'});chk('Fuera del Territorio aliado: dados blancos ('+JSON.stringify(c.def)+', '+c.err+')',isW(c));tick('out');
let d=run({where:'in',noup:true});chk('Sin Dug In: dados blancos ('+JSON.stringify(d.def)+')',isW(d));tick('noup');
let e=run({where:'half'});chk('A caballo del borde del Territorio (no está COMPLETAMENTE dentro): dados blancos ('+JSON.stringify(e.def)+', '+e.err+')',isW(e));tick('half');
let g2=run({where:'edge'});chk('Centro de la peana dentro pero la base toca el borde del Territorio (no COMPLETAMENTE dentro): dados blancos ('+JSON.stringify(g2.def)+', '+g2.err+')',isW(g2));tick('edge');
let f2=run({where:'in'});chk('Repetible: otra tirada dentro vuelve a dar dados rojos ('+JSON.stringify(f2.def)+')',isR(f2));tick('in2');
console.log('ORÁCULO 988 (Dug In): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
