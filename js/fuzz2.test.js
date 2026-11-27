// Fuzz 2: manos con cartas de mando AUTOMATIZADAS (c.auto) para ejercitar cardcmd.js
const TERR=[{id:'t1',poly:[[34,12],[38,12],[38,24],[34,24]],h:6,type:'obstacle',mv:'open',cover:'heavy'},{id:'t2',poly:[[20,6],[26,6],[26,12],[20,12]],h:1.2,type:'scatter',mv:'open',cover:'light'},{id:'t3',poly:[[46,20],[56,20],[56,30],[46,30]],h:0.5,type:'area',mv:'difficult',cover:'light'},{id:'t4',poly:[[10,24],[16,24],[16,30],[10,30]],h:12,type:'obstacle',mv:'impassable',cover:'heavy'}];
const D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js');
const N=+process.argv[2]||40;let bad=0,steps=0;const used={};
const FN={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const pool=fac=>D.units.map((u,i)=>({u,i})).filter(x=>(x.u.faction||'').toUpperCase()===fac&&x.u.img&&!x.u.dup_of&&(x.u.weapons||[]).length&&x.u.rank!=='Heavy');
function hand(fac,defs,r){const ks=defs.map(i=>E.cardKey(D.units[i].name));const so=D.commands.find(c=>c.name==='Standing Orders');const h=[so.i];
 const can=c=>{if(c.retired||c.name==='Standing Orders'||!c.units)return false;const f=c.factions||[c.faction];if(!(f.includes(FN[fac])||f.includes('Generic')||c.faction==='Generic'))return false;const o=E.parseOrders(c.units);if(o.unknown)return false;if(o.named.length)return o.any?o.named.some(k=>ks.includes(k)):o.named.every(k=>ks.includes(k));return true};
 for(const pip of[1,2,3]){let P=D.commands.filter(c=>can(c)&&(c.handPip||c.pip)===pip);const A=P.filter(c=>c.auto);const ch=[];const take=L=>{while(ch.length<2&&L.length){const k=Math.floor(r()*L.length);const c=L.splice(k,1)[0];if(!ch.includes(c.i))ch.push(c.i)}};take(A);take(P.filter(c=>c.fx!==false));h.push(...ch)}
 return h}
for(let g=1;g<=N;g++){const r=AI.mk(g*1319);const facs=['EMPIRE','REBEL','REPUBLIC','SEPARATIST'];const fa=facs[g%4],fb=facs[(g+1+((g>>2)%3))%4];
 const army=fac=>{const P=pool(fac);const cmd=P.filter(x=>x.u.rank==='Commander');const us=[cmd[Math.floor(r()*cmd.length)]];const op=P.filter(x=>x.u.rank==='Operative');if(op.length&&r()<0.6)us.push(op[Math.floor(r()*op.length)]);while(us.length<5)us.push(P[Math.floor(r()*P.length)]);const defs=us.map(x=>x.i);return {faction:fac,units:defs.map(id=>({id})),hand:hand(fac,defs,r)}};
 const sp=[army(fa),army(fb)];sp.forEach(s=>s.hand.forEach(c=>{const n=D.commands[c].name;if(D.commands[c].auto)used[n]=(used[n]||0)+1}));
 let S,n=0,why='';try{S=E.newGame(D,sp,g,{mission:true,terrain:TERR})}catch(e){bad++;console.log('FALLA newGame g',g,e.message);continue}
 while(S.phase!=='over'&&n++<7000){let a=null;try{for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',r);if(a)break}}catch(e){why='EXC-AI '+e.message+' '+(e.stack||'').split('\n')[1];break}
  if(!a){why='atascado '+S.phase+'/'+S.sub+' pend='+JSON.stringify((S.pend||[])[0]||null).slice(0,200);break}
  let res;try{res=E.apply(D,S,a)}catch(e){why='EXC '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' | ');break}
  if(res.error){why='ERR '+res.error+' '+JSON.stringify(a).slice(0,140);break}S=res.state;steps++}
 if(why||S.phase!=='over'){bad++;console.log('FALLA g',g,fa,fb,why||'no termina','cartas',sp.map(s=>s.hand.map(c=>D.commands[c].name).join(',')).join(' // ').slice(0,300))}}
console.log('fuzz2',N,'partidas, fallos',bad,'pasos',steps,'cartas auto distintas en manos',Object.keys(used).length);process.exitCode=bad?1:0;
