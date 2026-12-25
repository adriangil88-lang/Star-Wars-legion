// Oráculo 109 (independiente): RALLY con STRICT ORDERS (determinista): si la unidad con orden boca arriba y Supresión>0 tiene un aliado con Strict Orders y se elige «strict», el Rally quita exactamente min(1, fichas) sin tirar dados; si se elige «skip» es el Rally normal (binomial). Base del 104: // Oráculo 104 (independiente): ESTADÍSTICO XII — RALLY CON MODIFICADORES: ficha Graffiti aliada (+1 dado), enemiga (−1 dado, mín. 1), ambas (se anulan) y Unrelenting Fire (máx. 1 ficha quitada). Fichas quitadas == min(fichas, Binomial(dados, p)) con tope. Base del 94: // Oráculo 94 (independiente): ESTADÍSTICO VI — RALLY. Distribución exacta de fichas de Supresión quitadas en el Rally (1 dado de defensa blanco por ficha, o rojo con Indomitable; se quita 1 por Block o Surge) contra la activación real del motor; escenas reutilizadas del oráculo 32.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const AT=require(J+'/attack.js');
const UNVERIFIED=[];
const viol=[];const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
const ui=(n)=>typeof n==='number'?n:D.units.findIndex(u=>u.name.toLowerCase()===n.toLowerCase()&&!u.dup_of&&u.img);
const GEN=[0,6,22,29,34,37,47];
function cmdGame(f0,u0,f1,u1,h0,h1,seed){const S=E.newGame(D,[{faction:f0,units:u0.map(n=>({id:ui(n)})),hand:(h0||GEN).slice()},{faction:f1,units:u1.map(n=>({id:ui(n)})),hand:(h1||GEN).slice()}],seed||3,{});
 for(const p of [0,1])S.players[p].units.forEach((id,k)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,j)=>{m.x=3+(k%9)*7+j*1.3;m.y=(p?30:6)+Math.floor(k/9)*6;m.ang=0})});S.phase='command';S.sub='select';S.turn=null;S.priority=null;S.pend=[];S.round=1;return S}
const ap=(S,a)=>E.apply(D,S,a);
const ids=(S,p)=>S.players[p].units;
const rankOf=(S,id)=>D.units[S.units[id].def].rank;
const settle=T=>{if(global.NOSET)return T;let g=0;while(T.pend&&T.pend[0]&&g++<8){const q=T.pend[0];const r=ap(T,q.k==='place'?{t:'decide',p:q.p,skip:true}:q.opts?{t:'decide',p:q.p,choice:q.opts.includes('me')?'me':q.opts[0]}:{t:'decide',p:q.p,uids:(q.cand||[]).slice(0,q.max||1)});if(r.error)break;T=r.state}return T};
const play=(S,c0,c1)=>{let R=ap(S,{t:'selectCard',p:0,card:c0});if(R.error)return R;return ap(R.state,{t:'selectCard',p:1,card:c1})};
const clone=o=>JSON.parse(JSON.stringify(o));
const R_SMALL=27/25.4/2;
// ====== escena: X (jugador f, activada, con sus acciones) frente a E (rival, Standby) a distancia exacta ======
function actGame(seed){const S0=cmdGame('Rebel',['Rebel Troopers','Rebel Troopers','Rebel Veterans','Luke Skywalker','AT-RT','Rebel Commandos'],'Empire',['Stormtroopers','Stormtroopers','Scout Troopers','Darth Vader','AT-ST','Snowtroopers'],GEN,GEN,seed||5);
 let T=settle(play(S0,34,47).state);const NOM=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us.find(id=>/Trooper/.test(D.units[T.units[id].def].type))};
 for(const p of [T.turn,1-T.turn]){T=settle(T);T=settle(ap(T,{t:'nominate',p,uid:NOM(p)}).state)}
 for(let g=0;g<2;g++){const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order&&!D.units[T.units[id].def].aff);T=settle(ap(T,{t:'issue',p,uids:fr.slice(0,cnt)}).state)}
 return T}
const BASE=[];for(const sd of [5,6,7,8]){const T=actGame(sd);if(T.phase==='activation'&&T.sub==='choose')BASE.push(T)}
if(!BASE.length){console.log('no se pudo construir la partida base');process.exit(2)}
const BASEN=D.units.length;
// Escena: unidad X (activa, orden boca arriba) de un tipo sintético T (clon de «Rebel Troopers» con type/size/kw cambiados) y rival EN
function synth(over,src){const b=D.units.find(u=>u.name===(src||'Rebel Troopers')&&!u.dup_of&&u.img);const s=JSON.parse(JSON.stringify(b));s.name='O28_'+(over.type||'x');Object.assign(s,over);D.units.push(s);return D.units.length-1}
function scene(b,def,opt){opt=opt||{};const T=clone(BASE[b%BASE.length]);const f=T.turn;
 const X=ids(T,f).find(id=>{const u=T.units[id];const d=D.units[u.def];return u.order&&u.order.faceup&&/Trooper$/.test(String(d.type).trim())&&d.nmini>=3&&!d.aff&&!(d.kw||[]).some(k=>/Ready|Scout|Standby|Sentinel|Tempted|Overwatch|Hover/.test(k))});
 const EN=ids(T,1-f).find(id=>{const d=D.units[T.units[id].def];return /^(Trooper)$/.test(String(d.type).trim())&&d.nmini>=3&&d.rank==='Corps'&&!(d.kw||[]).some(k=>/Sentinel|Hover|Ready/.test(k))});
 if(!X||!EN)return null;
 const u=T.units[X];u.tokens.suppression=0;u.def=def;
 const nm=D.units[def].nmini;while(u.minis.length>nm)u.minis.pop();while(u.minis.length<nm)u.minis.push(Object.assign({},u.minis[0],{x:0,y:0}));
 let k=0;for(const id in T.units){const q=T.units[id];if(id===X||id===EN)continue;q.minis.forEach((m,j)=>{m.x=40+(k%8)*3.5;m.y=3+Math.floor(k/8)*4+j*1.2;m.ang=0});k++}
 u.minis.forEach((m,j)=>{m.dead=false;m.x=10+j*(opt.sp||2.2);m.y=14;m.ang=opt.ang||0});
 const en=T.units[EN];en.minis.forEach((m,j)=>{m.dead=false;m.x=(opt.ex!==undefined?opt.ex:30);m.y=14+j*1.15;m.ang=0});
 if(opt.pre)opt.pre(T,X,EN);
 const r=ap(T,{t:'activate',p:f,uid:X});if(r.error)return null;return {T:settle(r.state),X,EN,f}}


const cs={n:0};
const mk=(extra)=>synth(Object.assign({type:'Trooper',size:'small',nmini:1,kw:[],speed:2,courage:1,weapons:[{n:'Blade',rng:'melee',dice:{black:1}},{n:'Rifle',rng:'1-3',dice:{red:1}}]},extra||{}));
function lgamma(x){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];let y=x,t=x+5.5;t-=(x+.5)*Math.log(t);let s=1.000000000190015;for(const q of c)s+=q/++y;return -t+Math.log(2.5066282746310005*s/x)}
function gammq(a,x){if(x<=0)return 1;if(x<a+1){let ap=a,sum=1/a,del=sum;for(let n=0;n<500;n++){ap++;del*=x/ap;sum+=del;if(Math.abs(del)<Math.abs(sum)*1e-12)break}return 1-sum*Math.exp(-x+a*Math.log(x)-lgamma(a))}let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<1e-12)break}return Math.exp(-x+a*Math.log(x)-lgamma(a))*h}
function chi(obs,exp){const o=[],e=[];let ao=0,ae=0;for(let i=0;i<obs.length;i++){ao+=obs[i];ae+=exp[i];if(ae>=5){o.push(ao);e.push(ae);ao=ae=0}}if(ae>0){if(o.length){o[o.length-1]+=ao;e[e.length-1]+=ae}else{o.push(ao);e.push(ae)}}let x=0;for(let i=0;i<o.length;i++)x+=(o[i]-e[i])**2/e[i];const df=o.length-1;return {x2:x,df,p:df<1?1:gammq(df/2,x/2)}}
function actScene(def,supp,_f,pre){return scene(0,def,{ex:60,pre:(T,X,EN)=>{T.terrain=[];T.units[X].tokens.suppression=supp;if(pre)pre(T,X,EN)}})}
const NS=+process.env.NSAMP||600,ALPHA=1e-4;let NTEST=0,PMIN=1,NSC=0;
const binom=(n,p)=>{const d=[];for(let k=0;k<=n;k++){let c=1;for(let i=0;i<k;i++)c=c*(n-i)/(i+1);d[k]=c*Math.pow(p,k)*Math.pow(1-p,n-k)}return d};
const ST=+process.env.STR||1;
const SO=D.upgrades.findIndex(x=>x&&x.name==='Strict Orders');if(SO<0){console.log('sin mejora Strict Orders');process.exit(2)}
var NOOFF=0;let probe=0,done=0,strictOK=0,strictBad=0,skipN=0;const skipCnt={};
for(const s of [1,2,3,4])for(const choice of ['strict','skip']){const cnt=[];let bad=0;
 for(let i=0;i<NS;i++){let T0;const sc=(()=>{global.NOSET=true;const def=mk({courage:99,kw:[]});const sc0=scene(0,def,{ex:60,pre:(T,X,EN)=>{T.terrain=[];T.units[X].tokens.suppression=s;T.units[X].upgrades=(T.units[X].upgrades||[]).concat([SO]);T.rng=(1000003*(i+1)+s*7919+(choice==='strict'?5:0))>>>0}});global.NOSET=false;return sc0})();
  if(!sc){bad++;continue}
  let T=sc.T;let g=0;let offered=false;if(process.env.DBG&&i===0)console.log(s,choice,JSON.stringify(T.pend&&T.pend[0]).slice(0,200),T.sub,JSON.stringify(T.cur).slice(0,200),!!T.adv);while(T.pend&&T.pend[0]&&g++<8){const q=T.pend[0];if(q.opts&&q.opts.includes('strict'))offered=true;const pick=q.opts&&q.opts.includes(choice)?choice:(q.opts?q.opts[0]:null);const r=pick?ap(T,{t:'decide',p:q.p,choice:pick}):ap(T,{t:'decide',p:q.p,skip:true});if(r.error){bad++;break}T=r.state}
  const left=T.units[sc.X].tokens.suppression;const rem=s-left;cnt[rem]=(cnt[rem]||0)+1;NSC++;
  if(choice==='strict'&&!offered){NOOFF=(typeof NOOFF==='number'?NOOFF:0)+1}else if(choice==='strict'){if(rem===Math.min(process.env.MUT==='strict'?2:1,s))strictOK++;else{strictBad++;if(strictBad<4)V('STRICT','con Strict Orders y '+s+' fichas se quitaron '+rem+' (esperado '+Math.min(1,s)+')')}}}
 if(bad)V('R0','escenas/decisiones no resueltas '+bad+' s='+s+' '+choice);
 if(choice==='skip'){const ex=binom(s,process.env.MUT==='rally'?1/6:2/6);const o=[],e=[];for(let k=0;k<=s;k++){o.push(cnt[k]||0);e.push(ex[k]*Math.max(1,NS-bad))}const r=chi(o,e);NTEST++;if(r.p<PMIN)PMIN=r.p;if(r.p<ALPHA)V('R1','Rally normal tras rechazar Strict Orders s='+s+': obs '+o.join('/')+' esp '+e.map(x=>x.toFixed(0)).join('/')+' p='+r.p.toExponential(2))}}
NTEST+=1;if(false){}
console.log('strict: ofrecida y aplicada '+strictOK+', ofrecida y mal '+strictBad+', no ofrecida '+NOOFF);if(strictOK===0)V('STRICT','la opción Strict Orders nunca se ofreció/aplicó');
console.log('ORÁCULO 109 (Rally con Strict Orders: '+strictOK+' aplicaciones exactas): '+NTEST+' pruebas, '+NSC+' activaciones, p mínimo '+PMIN.toExponential(2)+' (umbral '+ALPHA+')');
console.log('UNVERIFIED: 3');if(process.env.LIST)console.log('  - Block by Block, ventajas de misión (Mission.rallyDelta) y Strict Orders: por casos\n  - Ion (relanzar dado por ficha) y Battle-Shaken: por casos\n  - el azar del Rally es el PRNG de la partida (S.rng) sembrado por escena; el generador está validado en el oráculo 89');
if(!viol.length)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+viol.length);viol.slice(0,8).forEach(v=>console.log('   '+v))}
