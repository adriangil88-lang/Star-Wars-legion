// ORÁCULO 993: despliegue «aside» obligatorio (asideDeploy): solo se puede omitir si NO existe ninguna posición legal en el campo. Verdad: barrido fino de 0,25″ con placeCheck (motor) comparado con la decisión real de E.apply({skip}). Capa de oráculo: recorrido exhaustivo propio, el motor solo aporta la legalidad de cada punto.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=1357;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
const [W,H]=Geo.FIELD.standard;
const mk=()=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:47,upgrades:[]},{id:47,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:103,upgrades:[]},{id:103,upgrades:[]},{id:103,upgrades:[]},{id:103,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=1;return S};
const pdOf=()=>({k:'place',p:0,eff:'asideDeploy',uid:'u1',optional:false,r:1,c:{},data:{card:'oráculo'}});
/* 'robusto' = existe un punto legal cuyos 4 vecinos a ±0,2″ también lo son (bolsillo ≥0,4″); 'ninguno' = ningún punto legal; 'resquicio' = solo puntos aislados más finos que la rejilla (sin exigencia: infinitos resquicios posibles) */
const classify=(S,pd)=>{let any=false;const ok=(x,y)=>!CF.placeCheck(D,S,{},pd,{x,y});for(let x=1.1;x<=W-1.1;x+=0.125)for(let y=1.1;y<=H-1.1;y+=0.125)if(ok(x,y)){any=true;if(ok(x+0.2,y)&&ok(x-0.2,y)&&ok(x,y+0.2)&&ok(x,y-0.2))return 'robusto'}return any?'resquicio':'ninguno'};
const skipLegal=(S,pd)=>{const q=JSON.parse(JSON.stringify(S));q.units.u1.deployed=false;q.pend=[JSON.parse(JSON.stringify(pd))];q.phase=S.phase;const r=E.apply(D,q,{t:'decide',p:0,skip:true});return !r.error};
const T0=Date.now();let tries=0,narrow=0;
while(Date.now()-T0<80000&&tries<120){tries++;const S=mk();S.phase='activation';S.sub='choose';const pd=pdOf();
 for(const id in S.units){const u=S.units[id];if(u.owner===0){u.deployed=id==='u2';if(id==='u2')u.minis.forEach((m,i)=>{m.x=60;m.y=30;m.ang=0});else u.minis.forEach(m=>{m.x=null;m.y=null})}}
 /* enemigos en retícula de paso ~13 con ruido y algún hueco */
 const en=Object.keys(S.units).filter(id=>S.units[id].owner===1);const pts=[];for(let x=3;x<W;x+=11+rnd()*5)for(let y=3;y<H;y+=11+rnd()*5)pts.push([x+rnd()*2,y+rnd()*2]);
 let k=0;for(const id of en){const u=S.units[id];u.deployed=true;u.minis.forEach(m=>{const q=pts[k++%pts.length];m.x=q[0];m.y=q[1];m.ang=0})}
 const cl=classify(S,pd),fine=cl==='robusto';
 const coarse=(()=>{for(let x=3;x<=W-3;x+=1.5)for(let y=3;y<=H-3;y+=1.5)if(!CF.placeCheck(D,S,{},pd,{x,y}))return true;return false})();
 if(fine&&!coarse)narrow++;
 const sk=skipLegal(S,pd);tick(cl);if(cl==='resquicio')continue;
 chk('intento '+tries+': '+(fine?'existe posición legal (bolsillo ≥0,4″) → no se puede omitir':'no existe posición legal → omitir permitido')+' (omitir='+sk+(fine&&!coarse?', solo borde fuera de rejilla gruesa':'')+')',sk===!fine)}
cnt.estrechos=narrow;
console.log('ORÁCULO 993 (asideDeploy: omitir solo si no cabe en ningún sitio): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,8).join('\n'):'SIN VIOLACIONES');
