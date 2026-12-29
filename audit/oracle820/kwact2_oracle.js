// ORÁCULO 820 (Self-Destruct, Pulling the Strings: umbral, coste, candidatos y efecto)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const AT=require(J+'attack.js'),CC=require(J+'cardcmd.js');
const find=n=>D.units.findIndex(u=>u.name===n);
const mkA=(ids,enemy)=>{const S=E.newGame(D,[{faction:'Empire',units:ids.map(id=>({id})),hand:[]},{faction:'Rebel',units:[{id:enemy||7}],hand:[]}],3,{});S.format='standard';S.round=2;S.adv=[null,null];S.rng=S.rng;return S};
const place=(U,x,y)=>U.minis.forEach((m,i)=>{m.x=x+i*1.15;m.y=y;m.ang=Math.PI/2;m.dead=false;m.wounds=0});
const act=(S,uid)=>{S.phase='activation';S.sub='acting';S.turn=0;S.pend=[];S.cur={uid,actions:2,done:[],suppressed:false,needRally:false}};
// ---- Self-Destruct (Imperial Probe Droid 93: w4 → umbral ceil(4/2)=2; DSD1 201: w6 → 3)
for(const [id,w] of [[93,4],[201,6]]){const thr=Math.ceil(w/2);for(let k=0;k<w;k++){tick('sd');
  const S=mkA([id]);const U=S.units[S.players[0].units[0]];place(U,30,20);U.deployed=true;U.minis[0].wounds=k;S.units[S.players[1].units[0]].deployed=false;act(S,U.uid);
  const has=E.legalExtras?null:null;const r=E.apply(D,JSON.parse(JSON.stringify(S)),{t:'ucard',p:0,uid:U.uid,name:'Self-Destruct'});
  chk(D.units[id].name+': Self-Destruct con '+k+'/'+w+' heridas '+(k>=thr?'disponible':'no disponible'),k>=thr?!!(r&&!r.error):!!(r&&r.error))}}
// efecto: dados → Heridas/Supresión sobre un objetivo a Range 1 con muchas heridas; coste 0 (free action)
for(let seed=1;seed<=24;seed++){tick('sdfx');const S=mkA([93],8);S.rng=seed*7919;const U=S.units[S.players[0].units[0]],V=S.units[S.players[1].units[0]];place(U,30,20);U.deployed=true;U.minis[0].wounds=2;place(V,34,20);V.deployed=true;act(S,U.uid);
 const r=E.apply(D,S,{t:'ucard',p:0,uid:U.uid,name:'Self-Destruct'});if(!r||r.error){chk('SD efecto semilla '+seed+' aplicado '+(r&&r.error),false);continue}
 const ev=r.state?r.events:r.events,fx=(r.events||[]).find(e=>e.t==='upfx'&&e.unit===V.uid);const R=/dados (.*): (\d+) Herida/.exec(fx&&fx.txt||'');const faces=R?R[1].split(', '):[];
 const w=faces.filter(f=>f==='surge'||f==='crit').length,h=faces.filter(f=>f==='hit').length;const T=r.state.units[V.uid];
 chk('SD s'+seed+': 3 dados negros tirados ('+faces.length+')',faces.length===3);
 chk('SD s'+seed+': Heridas = surge+crit ('+w+') → '+T.minis[0].wounds,(T.minis[0].wounds||0)===w);
 chk('SD s'+seed+': Supresión = hits ('+h+') → '+T.tokens.suppression,T.tokens.suppression===h);
 chk('SD s'+seed+': acción libre (no gasta acciones)',r.state.cur.actions===2);
 chk('SD s'+seed+': la unidad se derrota',!!r.state.units[U.uid].defeated)}
// objetivo fuera de Range 1 no sufre nada
{tick('sdfar');const S=mkA([93],8);const U=S.units[S.players[0].units[0]],V=S.units[S.players[1].units[0]];place(U,30,20);U.deployed=true;U.minis[0].wounds=2;place(V,40,20);V.deployed=true;act(S,U.uid);const r=E.apply(D,S,{t:'ucard',p:0,uid:U.uid,name:'Self-Destruct'});chk('SD: enemigo a más de Range 1 no sufre nada',!!r&&!r.error&&(r.state.units[V.uid].minis[0].wounds||0)===0&&r.state.units[V.uid].tokens.suppression===0)}
// ---- Pulling the Strings (Tarkin 96: Imperial Trooper; Palpatine 243: Trooper)
const ST=find('Stormtroopers'),VEH=D.units.findIndex(u=>u.faction==='EMPIRE'&&/Vehicle/.test(u.type)&&u.speed>=1);
for(const [src,nm] of [[96,'Tarkin'],[243,'Palpatine']]){tick('pts');
 const S=mkA([src,ST,VEH,ST]);const [a,b,c,d]=S.players[0].units.map(x=>S.units[x]);place(a,30,10);place(b,30+8,10);place(c,30,22);place(d,30,10+16);[a,b,c,d].forEach(x=>x.deployed=true);S.units[S.players[1].units[0]].deployed=false;act(S,a.uid);
 const r=E.apply(D,JSON.parse(JSON.stringify(S)),{t:'ucard',p:0,uid:a.uid,name:'Pulling the Strings'});
 const pend=r&&r.state&&r.state.pend&&r.state.pend[0];const cand=pend&&pend.cand||[];
 chk(nm+': Pulling the Strings disponible',!!(r&&!r.error));
 chk(nm+': candidatos = Trooper aliado a Range 2 (solo la unidad cercana) '+JSON.stringify(cand.map(x=>D.units[S.units[x].def].name)),cand.length===1&&cand[0]===b.uid);
 chk(nm+': el Vehicle y el Trooper lejano no son candidatos',!cand.includes(c.uid)&&!cand.includes(d.uid));
 chk(nm+': cuesta 1 acción (Card action)',!!r&&!r.error&&r.state.cur.actions===1)}
for(const k of['sd','sdfx','sdfar','pts'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 820 (Self-Destruct / Pulling the Strings):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(v=>console.log(v))
