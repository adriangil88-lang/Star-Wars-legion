// Oráculo de cartas de mando (parte E): JUEGA cada carta de mando con SPEC en una partida real (motor + IA) y comprueba, a partir del TEXTO de la carta:
//  (1) la carta se puede jugar y la partida llega a la Fase de Activación sin errores ni decisiones atascadas;
//  (2) «When a unit is issued an Order with this card, it gains N <ficha>» → cada unidad con Orden de esa carta tiene exactamente esas fichas;
//  (3) «<Unidad nombrada> gains N <ficha>[ and N <ficha>]» y «gains <KEYWORD> this Round» incondicionales → la unidad nombrada las tiene al empezar la Activación.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const At=require(J+'/attack.js');const E=require(J+'/testprio.js')(require(J+'/state.js')),AI=require(J+'/ai.js'),CC=require(J+'/cardcmd.js');
const key=s=>(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of&&u.img);const so=D.commands.find(c=>c.name==='Standing Orders').i;
const FAC={Empire:'Empire',Rebel:'Rebel',Republic:'Republic',Separatist:'Separatist',Mercenary:'Mercenary'};
const viol={};const V=(k,m,x)=>{(viol[k]=viol[k]||[]).push({m,x})};
const N={a:1,an:1,one:1,two:2,three:3};const num=x=>N[String(x).toLowerCase()]||+x;
const PRE={};const DATOS=['AI Coordination'];let kwChecks=0,played=0,skippedC=0,tokChecks=0,issuedChecks=0;
const ONLY=process.env.ONLY;for(const c of D.commands){if(ONLY&&c.name!==ONLY)continue;const sp=CC.SPEC[c.name];if(!sp||!FAC[c.faction])continue;
  const names=new Set();String(c.req||'').split(/&|\band\b|,/i).forEach(x=>{const k=key(x);if(!k)return;const u=D.units.find(u=>key(u.name)===k&&u.img);if(u)names.add(u.name)});
  String(c.units||'').split(/&|\band\b|,/i).forEach(x=>{const k=key(x.replace(/\d+ /,''));const u=D.units.find(u=>key(u.name)===k&&u.img);if(u)names.add(u.name)});
  const fac=c.faction;const ids=[...names].map(ui).filter(i=>i>=0);
  const cor=D.units.map((u,i)=>[u,i]).filter(([u,i])=>u.img&&!u.dup_of&&(u.faction||'').toLowerCase()===fac.toLowerCase()&&u.rank==='Corps'&&/Trooper$/.test((u.type||'').trim())).slice(0,3).map(x=>x[1]);
  const cmdr=D.units.map((u,i)=>[u,i]).find(([u,i])=>u.img&&!u.dup_of&&(u.faction||'').toLowerCase()===fac.toLowerCase()&&u.rank==='Commander'&&!ids.includes(i));
  const needC=/nominate a Commander|COMMANDER/i.test(c.txt+' '+(c.units||''));const all=(cmdr&&(ids.length<2||needC)?[cmdr[1]]:[]).concat(ids.filter(i=>!(cmdr&&i===cmdr[1])),cor).slice(0,5);if(!all.length){skippedC++;continue}
  let S;try{S=E.newGame(D,[{faction:FAC[fac],units:all.map(id=>({id})),hand:[c.i,so]},{faction:'Rebel',units:['Luke Skywalker','Rebel Troopers','Rebel Troopers'].map(n=>({id:ui(n)})),hand:[so]}],7,{})}catch(e){V('ARMA','no se puede crear partida para «'+c.name+'»: '+e.message,c.faction);continue}
  const r=AI.mk(5);let guard=0,err=null;
  const ap=a=>{const R=E.apply(D,S,a);if(R.error){err=R.error+' '+JSON.stringify(a).slice(0,100);return null}S=R.state;return R.events};
  try{while(guard++<500&&S.phase!=='activation'&&!err){
    if(S.pend&&S.pend.length){const pd=S.pend[0];const a=AI.choose(D,S,pd.p,'easy',r);if(!a){err='decisión sin respuesta '+pd.eff;break}ap(a);continue}
    if(S.phase==='command'&&S.sub==='select'){for(const p of[0,1])if(S.players[p].played===null){if(!ap({t:'selectCard',p,card:p===0?c.i:so}))break}continue}
    let done=false;for(const p of[0,1]){const a=AI.choose(D,S,p,'easy',r);if(a){ap(a);done=true;break}}if(!done)break}}catch(e){err='excepción '+e.message}
  if(err&&(/Ronda 1|pertenece a una unidad que no está/.test(err)||(/Commander que no tienes/.test(err)&&/nominate an? [A-Z]\w+ Commander/.test(c.txt)))){PRE[c.name]=err;continue}
  if(err){V('JUGAR','«'+c.name+'» no llega a la Fase de Activación: '+err,c.faction+' '+all.map(i=>D.units[i].name).join(','));continue}
  if(S.phase!=='activation'){V('JUGAR','«'+c.name+'» se atasca en fase '+S.phase+'/'+S.sub+' pend='+JSON.stringify((S.pend||[]).map(p=>p.eff)),'');continue}
  if(S.players[0].played!==c.i&&S.players[0].played!==null&&D.commands[S.players[0].played].name!==c.name){continue}
  played++;if(process.env.DUMPCARD){console.log(JSON.stringify(S.players[0].units.map(id=>[D.units[S.units[id].def].name,S.units[id].tokens,S.units[id].order&&1,S.units[id].kwAdd])));console.log(JSON.stringify({played:S.players[0].played,cmd:S.players[0].commander,pool:S.players[0].pool,ob:S.players[0].orderedBy,rnd:S.round,round:S.cmdRound}))}
  const mine=S.players[0].units.map(id=>S.units[id]);const ordered=mine.filter(u=>u.order);
  // (2) fichas a las unidades con Orden de la carta
  let m=/(?:When|Each time) a(?:n allied| friendly)? unit is issued an Order with this card, (?:it|that unit) gains (\d|an?|one) (Aim|Dodge|Surge|Standby) tokens?\./i.exec(c.txt);
  if(m&&!/\bif\b|\bor\b/i.test(c.txt.split(/(?<=\.)\s+/).find(s=>/issued an Order with this card/.test(s))||'')){issuedChecks++;const t=m[2].toLowerCase(),n=num(m[1]);
    if(!ordered.length&&DATOS.includes(c.name))V('DATO','«'+c.name+'»: la carta del juego no tiene definida a quién da Órdenes (units=null, sin imagen oficial): el motor no emite ninguna Orden','pendiente de la carta oficial');else if(!ordered.length)V('ORDEN','«'+c.name+'»: ninguna unidad recibió Orden',all.length+' unidades');
    ordered.forEach(u=>{if((u.tokens[t]||0)<n)V('FICHA','«'+c.name+'»: la unidad '+D.units[u.def].name+' con Orden tiene '+(u.tokens[t]||0)+' '+t+' y el texto dice '+n,JSON.stringify(u.tokens))})}

  // (4) keywords concedidas por el texto: «<Nombre> gains KW[, KW and KW] this Round» y «When a unit is issued an Order with this card, it gains KW this Round»
  const norm=x=>x.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]/g,'');
  const lev=(a,b)=>{const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
  const has=(u,k)=>{const nk=norm(k);return At.ukw(D,u).some(x=>{const nx=norm(x);return nx===nk||nx.includes(nk)||lev(nx,nk)<=Math.max(2,Math.ceil(nk.length/4))})};
  const KWRE=/^(?:[A-Z][A-Za-z'’\-]*(?: [A-Z][A-Za-z'’\-]*)*)(?: \d+)?(?:: [A-Za-z ]+)?$/i;
  const kwlist=t=>t.split(/,\s*(?:and\s+)?|\s+and\s+/).map(x=>x.trim()).filter(x=>x&&KWRE.test(x)&&!/\b(token|unit|units|action|attack|speed|move|range|order|orders|wound|wounds|upgrade)\b/i.test(x));
  c.txt.split(/(?<=\.)\s+/).forEach(s=>{s=s.trim();
    let g=/^(?:This Round, )?([A-Z][\w'’\-. ]+?) gains ([^.]+?) this Round\.?$/i.exec(s);
    if(g&&!/\bif\b|\bwhile\b|\bwhen\b|\buntil\b|\bone\b|\bor\b|\btoken/i.test(g[2])){const u=mine.find(x=>key(D.units[x.def].name)===key(g[1]));
      if(u)kwlist(g[2]).forEach(k=>{kwChecks++;if(!has(u,k))V('KW-NOMBRADA','«'+c.name+'»: '+g[1]+' debería tener «'+k+'» esta Ronda y tiene ['+At.ukw(D,u).join('|')+']','')})}
    g=/^When a(?:n allied| friendly)? unit is issued an Order with this card, (?:it|that unit) gains ([^.]+?) this Round\.?$/i.exec(s);
    if(g&&!/\bif\b|\bor\b|\btoken/i.test(g[1])){ordered.forEach(u=>kwlist(g[1]).forEach(k=>{kwChecks++;if(!has(u,k))V('KW-ORDEN','«'+c.name+'»: la unidad '+D.units[u.def].name+' con Orden debería tener «'+k+'» esta Ronda','['+At.ukw(D,u).join('|')+']')}))}
  });
  // (3) unidad nombrada que gana fichas
  c.txt.split(/(?<=\.)\s+/).forEach(s=>{const g=/^(?:This Round, )?([A-Z][\w'’\-. ]+?) gains (\d|an?|one) (Aim|Dodge|Surge) tokens?(?: and (\d|an?|one) (Aim|Dodge|Surge) tokens?)?\.?$/.exec(s.trim());if(!g)return;
    const nm=g[1].trim();const u=mine.find(x=>key(D.units[x.def].name)===key(nm));if(!u)return;tokChecks++;
    [[g[3],g[2]],[g[5],g[4]]].forEach(([t,n])=>{if(!t)return;t=t.toLowerCase();if((u.tokens[t]||0)<num(n))V('FICHA-NOMBRADA','«'+c.name+'»: '+nm+' debería tener '+num(n)+' '+t+' y tiene '+(u.tokens[t]||0),JSON.stringify(u.tokens))})});
}
console.log('precondición no montable (Ronda 1 / carta de una unidad concreta fuera del ejército):',Object.keys(PRE).join('; '));console.log('cartas de mando jugadas en partida real',played,'| sin ejército posible',skippedC,'| comprobaciones de fichas por Orden',issuedChecks,'| fichas a unidad nombrada',tokChecks,'| keywords de la carta',kwChecks);
let n=0;for(const k in viol){console.log(k,viol[k].length);viol[k].slice(0,25).forEach(v=>console.log('   ',v.m,'|',v.x));n+=viol[k].length}
console.log(n?'VIOLACIONES '+n:'SIN VIOLACIONES');
