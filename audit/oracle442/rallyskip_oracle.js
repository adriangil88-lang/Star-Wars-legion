// ORÁCULO 442: RALLY con Danger Sense X / Inconspicuous (FAQ): «cuando fuera a quitar Supresión puede elegir NO quitar hasta X fichas (incluido 0)» / Inconspicuous «no quitar ninguna cantidad».
//  Montaje: unidad Lando con kwAdd y S fichas de Supresión; se activa (Rally al inicio). R1 sin keyword no hay elección; R2 con ella, si el dado quitó r>0, las opciones son rm_r..rm_{r-X} (Danger Sense, ≥0) o rm_r..rm_0 (Inconspicuous);
//  R3 elegir rm_n deja Supresión = S − n y el evento rally.removed = r; R4 nadie más cambia; R5 Danger Sense sin supresión no pregunta.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%37===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const mk=(kw,sup,seed)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Lando Calrissian','Rebel')},{id:ui('Rebel Troopers','Rebel')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers','Empire')}],hand:[]}],seed,{mission:true});
 const [x,al]=S.players[0].units,en=S.players[1].units[0];const place=(id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+i*.4;m.y=py;m.dead=false})};place(x,10,18);place(al,14,18);place(en,40,18);
 if(kw)S.units[x].kwAdd=[kw];S.units[x].tokens.suppression=sup;S.units[al].tokens.suppression=2;S.units[en].tokens.suppression=1;
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];for(const id of [x,al,en])S.units[id].order={rank:'Corps',faceup:true};
 const R=E.apply(D,S,{t:'activate',p:0,uid:x});return R.error?null:{S:R.state,ev:R.events||[],x,al,en}};
let asked=0,none=0;
for(const [kw,X] of [['Danger Sense 1',1],['Danger Sense 2',2],['Inconspicuous',99],[null,0]])for(const sup of [1,2,3,4])for(let sd=1;sd<=30;sd++){
 const c=mk(kw,sup,sd*37+sup);if(!c)continue;const rl=c.ev.find(e=>e.t==='rally');const pd=c.S.pend&&c.S.pend[0];const T=(kw||'sin keyword')+' sup'+sup+' s'+sd;
 if(!kw){chk(T+': sin keyword no hay elección',!(pd&&pd.eff==='inconsp'));continue}
 const r=rl?rl.removed:(pd&&pd.data&&pd.data.rem)||0;
 if(!pd||pd.eff!=='inconsp'){chk(T+': sin elección solo si el dado no quitó nada (rem='+r+')',!r);none++;continue}
 asked++;const rem=pd.data.rem;const lo=X===99?0:Math.max(0,rem-X);const exp=[];for(let n=rem;n>=lo;n--)exp.push('rm'+n);
 chk(T+': opciones '+pd.opts.join(',')+' == '+exp.join(','),JSON.stringify(pd.opts)===JSON.stringify(exp));
 for(const o of pd.opts){const c2=mk(kw,sup,sd*37+sup);const p2=c2.S.pend[0];const R=E.apply(D,c2.S,{t:'decide',p:0,choice:o});if(R.error){chk(T+' '+o+': '+R.error,false);continue}const n=+o.slice(2);
  chk(T+' '+o+': Supresión final '+R.state.units[c2.x].tokens.suppression+' (esperado '+(sup-n)+')',R.state.units[c2.x].tokens.suppression===sup-n);
  chk(T+' '+o+': otras unidades intactas',R.state.units[c2.al].tokens.suppression===2&&R.state.units[c2.en].tokens.suppression===1)}}
chk('cobertura ('+asked+' elecciones, '+none+' sin dado útil)',asked>=60);
console.log('ORÁCULO 442 (Rally: Danger Sense / Inconspicuous) : '+N+' comprobaciones, '+asked+' elecciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Danger Sense solo en el Rally, no ante otras quitas de Supresión por cartas/Inspire; dados extra de defensa de Danger Sense no probados aquí; sin Graffiti/Indomitable)');
