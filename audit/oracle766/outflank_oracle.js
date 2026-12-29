// ORÁCULO 766 (despliegue de ronda 1 con misión: Territorio aliado por mapa, plantilla desde el borde, fuera de Territorio rechazado, Infiltrate)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Mission=require(J+'mission.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const names=["OUTFLANK"];
const mkR=(name,blue)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:31,upgrades:[]},{id:47,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:103,upgrades:[]},{id:103,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.blue=blue;S.round=1;S.mission=Mission.setup(D,S,rnd,name,false);
 S.phase='activation';S.lastPass=[false,false];S.passed=[false,false];S.turn=0;S.sub='choose';S.players.forEach(q=>q.pool=['Heavy','Heavy','Heavy']);for(const k in S.units)S.units[k].order={faceup:k==='u1',rank:D.units[S.units[k].def].rank};return E.apply(D,S,{t:'activate',p:0,uid:'u1'}).state};
const mvI=(S,x,y,ex)=>{const n=S.units.u1.minis.length;return E.apply(D,S,Object.assign({t:'move',p:0,uid:'u1',speed:2,pos:S.units.u1.minis.map((m,i)=>({x:x+(i%2)*1.1,y:y+Math.floor(i/2)*1.1,ang:0}))},ex||{})).error||null};
// ORÁCULO 766: OUTFLANK — porción de Territorio junto a los bordes cortos: solo Vanguard dentro, resto fuera
const portion=(name,p,blue)=>{const m=D.maps[name],H=m.t.length,W=m.t[0].length,col=(p===blue)?'B':'R',seen=new Set(),out=new Set();
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(m.t[j][i]!==col||seen.has(j*W+i))continue;const comp=[];const q=[[i,j]];seen.add(j*W+i);let t=false;
  while(q.length){const [a,b]=q.pop();comp.push(b*W+a);if(a===0||a===W-1)t=true;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=a+dx,y=b+dy;if(x>=0&&y>=0&&x<W&&y<H&&m.t[y][x]===col&&!seen.has(y*W+x)){seen.add(y*W+x);q.push([x,y])}}}
  if(t)comp.forEach(k=>out.add(k))}return out};
const inShort=(name,x,y,p,blue)=>{const m=D.maps[name],flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return portion(name,p,blue).has(j*m.t[0].length+i)};
const name='OUTFLANK';let anyShort=0,anyNon=0;
for(const blue of [0,1])for(const vg of [false,true]){
 for(const ox of [0.95,2.4])for(const oy of [0.95,2.4])for(let x=ox;x<70;x+=3)for(let y=oy;y<34;y+=3){const S=mkR(name,blue);if(!S||!S.cur)continue;S.units.u1.vanguard=vg;
  const pts=[0,1,2,3].map(i=>({x:x+(i%2)*1.1,y:y+Math.floor(i/2)*1.1}));
  if((S.mission.poi||[]).some(q=>Math.hypot(q.x-x,q.y-y)<4))continue;
  if(pts.some(q=>{const a=(q.x)%3,b=q.y%3;return Math.min(a,3-a)<0.2||Math.min(b,3-b)<0.2}))continue;
  const al=pts.every(q=>allied(name,q.x,q.y,0,blue)),sh=pts.map(q=>inShort(name,q.x,q.y,0,blue));
  const e=E.apply(D,S,{t:'move',p:0,uid:'u1',speed:2,infiltrate:true,pos:pts.map(q=>({x:q.x,y:q.y,ang:0}))}).error||null;tick('dep');
  if(!al){chk('blue='+blue+' vg='+vg+' fuera de Territorio ('+x.toFixed(1)+','+y+'): rechazado ('+e+')',/Territorio/.test(e||''));continue}
  const okExp=vg?sh.every(v=>v):sh.every(v=>!v);
  if(sh.some(v=>v)&&!sh.every(v=>v))tick('mixto');if(sh.some(v=>v))anyShort++;else anyNon++;
  chk('blue='+blue+' vg='+vg+' ('+x.toFixed(1)+','+y+') sh='+sh.join('')+': '+(okExp?'legal':'rechazado')+' ('+e+')',okExp?e===null:/Vanguard/.test(e||''))}}
chk('cobertura porción corta',anyShort>20);chk('cobertura porción no corta',anyNon>20);
for(const k of ['dep'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 766 (OUTFLANK Vanguard):',nchk,'comprobaciones',JSON.stringify(cnt),'corta',anyShort,'resto',anyNon);console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
