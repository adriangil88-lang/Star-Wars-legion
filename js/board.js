(function(root){
const Geo=(typeof require!=='undefined')?require('./geometry.js'):root.Geo;
const COL=['#e0b84a','#4aa3e0']; // jugador 0 / 1
// Candidatos bajo un punto del mundo (pulgadas): unidades con una miniatura viva cuya base contiene el punto (tolerancia tol)
function candidates(D,S,wx,wy,filter,tol){tol=tol===undefined?0.4:tol;const out=[];
 for(const id in S.units){const u=S.units[id];if(!u.deployed||u.defeated)continue;if(filter&&!filter(u))continue;
  const def=D.units[u.def],key=Geo.baseKey(def);
  const hit=u.minis.some(m=>{if(m.dead||m.x===null)return false;const sh=Geo.baseShape(key,m.x,m.y,m.ang);return Geo.gap({t:'c',x:wx,y:wy,r:0.01},sh)<=tol});
  if(hit)out.push(id)}
 return out}
function Board(canvas,D,getState,opts){opts=opts||{};this.c=canvas;this.D=D;this.get=getState;this.sel=null;this.hl=new Set();this.onPick=opts.onPick||(()=>{});this.filter=null;
 this.s=10;this.ox=10;this.oy=10;this.ptr=new Map();this.moved=false;this._bind();this.popup=null}
Board.prototype.fit=function(){const [W,H]=Geo.FIELD[this.get().format||'standard'];const r=this.c.getBoundingClientRect();this.c.width=r.width*devicePixelRatio;this.c.height=r.height*devicePixelRatio;
 this.s=Math.min(this.c.width/(W+2),this.c.height/(H+2));this.ox=(this.c.width-W*this.s)/2;this.oy=(this.c.height-H*this.s)/2;this.draw()};
Board.prototype.badges=function(u){const out=[];if(u.vanguard)out.push('V');if(u.intel)out.push('I');if(u.marked)out.push('◎');for(const id of u.holds||[]){}
 return out.join('')};
Board.prototype.toWorld=function(px,py){if(this.v3)return this.v3.toWorld(px,py);const r=this.c.getBoundingClientRect(),k=this.c.width/r.width;return [(px*k-this.ox)/this.s,(py*k-this.oy)/this.s]};
// Deslizamiento animado de fichas (350 ms) y modo «mapa sin fichas»
Board.prototype._animUnits=function(S){if(this.hideMinis)return {};if(window.SWL_NOANIM){this._pp={};this._an={};return S.units}const now=performance.now(),P=this._pp||(this._pp={}),A=this._an||(this._an={});let moving=false,out=null;
 for(const id in S.units){const u=S.units[id];if(!u.deployed||!u.minis)continue;let mm=null;
  u.minis.forEach((m,i)=>{if(m.dead||m.x===null||m.x===undefined)return;const k=id+':'+i,p=P[k];
   if(p&&(Math.abs(p[0]-m.x)>0.05||Math.abs(p[1]-m.y)>0.05)&&!(A[k]&&A[k].x1===m.x&&A[k].y1===m.y)){const cur=A[k]?this._ap(A[k],now):p;A[k]={x0:cur[0],y0:cur[1],x1:m.x,y1:m.y,t0:now}}
   if(A[k]){const q=this._ap(A[k],now);if(now-A[k].t0>=350){delete A[k];P[k]=[m.x,m.y]}else{moving=true;mm=mm||u.minis.slice();mm[i]=Object.assign({},m,{x:q[0],y:q[1]});return}}
   P[k]=[m.x,m.y]});
  if(mm){out=out||Object.assign({},S.units);out[id]=Object.assign({},u,{minis:mm})}}
 if(moving&&!this._anq){this._anq=1;requestAnimationFrame(()=>{this._anq=0;if(!this.v3)this.draw()})}
 return out||S.units};
Board.prototype._ap=function(a,now){const t=Math.min(1,(now-a.t0)/350),e=1-Math.pow(1-t,3);return [a.x0+(a.x1-a.x0)*e,a.y0+(a.y1-a.y0)*e]};
Board.prototype.draw=function(){if(this.v3){this.v3.sync();return}const S=this.get(),D=this.D,g=this.c.getContext('2d'),s=this.s;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,this.c.width,this.c.height);
 const [W,H]=Geo.FIELD[S.format||'standard'];g.translate(this.ox,this.oy);this._gh=this.ghost;
 g.fillStyle='#1b2430';g.fillRect(0,0,W*s,H*s);g.strokeStyle='#445';g.lineWidth=2;g.strokeRect(0,0,W*s,H*s);
 // rejilla cada 6" (segmento de regla)
 g.strokeStyle='#ffffff10';g.lineWidth=1;for(let x=6;x<W;x+=6){g.beginPath();g.moveTo(x*s,0);g.lineTo(x*s,H*s);g.stroke()}for(let y=6;y<H;y+=6){g.beginPath();g.moveTo(0,y*s);g.lineTo(W*s,y*s);g.stroke()}
 if(S.mission){const T=S.mission.t;T.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=r[i];if(c==='.')continue;g.fillStyle=(c==='B'?'#2a4fbf':'#bf3a2a')+'44';g.fillRect(i*3*s,j*3*s,3*s,3*s)}});
  for(const q of S.mission.poi){if(q.destroyed)continue;g.beginPath();g.arc(q.x*s,q.y*s,1*s,0,7);g.fillStyle='#e8f6ff';g.fill();g.lineWidth=2;g.strokeStyle='#2cf';g.stroke();g.beginPath();g.arc(q.x*s,q.y*s,0.4*s,0,7);g.fillStyle='#124';g.fill();
   if(q.wounds){g.fillStyle='#f66';g.font=Math.max(9,s*0.9)+'px system-ui';g.textAlign='center';g.fillText('✖'+q.wounds,q.x*s,(q.y-1.6)*s)}}}
 for(const o of S.objs||[]){if(o.holder||o.x===undefined)continue;const col=o.gr?(o.owner===(S.blue||0)?'#48f':'#f44'):{'Scanner':'#4df','Bomb':'#f84','Supply Cache':'#fc4','Prisoner':'#c8f','Comms Relay':'#6f6','Data Core':'#f6c','Base':'#f55','Exchange':'#fff','Comms Scrambler':'#fa0','Ordnance':'#f33','Air Support':'#9cf'}[o.name]||'#ccc';
  g.beginPath();g.arc(o.x*s,o.y*s,Math.max(o.r,0.6)*s,0,7);g.fillStyle=col+'cc';g.fill();g.lineWidth=2;g.strokeStyle=col;g.stroke();g.fillStyle='#fff';g.font=Math.max(9,s*0.8)+'px system-ui';g.textAlign='center';g.fillText(o.name==='Comms Relay'&&S.sec&&S.sec.st.ctrl&&S.sec.st.ctrl[o.id]!==undefined?'📡'+(S.sec.st.ctrl[o.id]===0?'①':'②'):o.name.split(' ').map(w=>w[0]).join(''),o.x*s,(o.y-o.r-0.5)*s);if(o.supp)g.fillText('✖'+o.supp,o.x*s,(o.y+o.r+1.3)*s)}
 for(const q of (S.cal&&S.cal.toks)||[]){g.beginPath();g.arc(q.x*s,q.y*s,6*s,0,7);g.fillStyle='#e0a02a22';g.fill();g.lineWidth=2;g.strokeStyle='#e0a02a';g.setLineDash([6,4]);g.stroke();g.setLineDash([]);g.beginPath();g.arc(q.x*s,q.y*s,Math.max(.7,.6)*s,0,7);g.fillStyle='#e0a02a';g.fill()}
 for(const q of S.trench||[]){g.beginPath();g.arc(q.x*s,q.y*s,Math.max(q.r,0.6)*s,0,7);g.fillStyle='#8a6a3acc';g.fill();g.lineWidth=2;g.strokeStyle='#e8c88a';g.stroke()}
 for(const q of S.smoke||[]){g.beginPath();g.arc(q.x*s,q.y*s,Math.max(q.r,0.6)*s,0,7);g.fillStyle='#9aa4aecc';g.fill();g.lineWidth=2;g.strokeStyle='#dfe6ee';g.stroke();g.fillStyle='#fff';g.font=Math.max(9,s*0.8)+'px system-ui';g.textAlign='center';g.fillText('Humo',q.x*s,(q.y-q.r-0.5)*s)}
 if(this.pz){g.fillStyle='#3dff6a55';for(const [x,y] of this.pz.cells)g.fillRect((x-0.5)*s,(y-0.5)*s,s,s)}
 for(const t of S.terrain||[]){g.beginPath();t.poly.forEach(([x,y],i)=>i?g.lineTo(x*s,y*s):g.moveTo(x*s,y*s));g.closePath();g.fillStyle=t.type==='area'?'#2f6b3a55':t.mv==='impassable'?'#3d3535':'#7a6a5a';g.fill();g.strokeStyle=t.mv==='impassable'?'#d55':'#cbb';g.stroke();
  if(t.mv==='difficult'||t.mv==='impassable'){g.save();g.clip();g.strokeStyle=t.mv==='difficult'?'#e8c36a99':'#d5555599';g.lineWidth=1;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;t.poly.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});for(let k=x0-(y1-y0);k<x1;k+=1.2){g.beginPath();g.moveTo(k*s,y1*s);g.lineTo((k+(y1-y0))*s,y0*s);g.stroke()}g.restore()}
  if(t.type==='obstacle'&&t.h&&!t.barricade){let cx=0,cy=0;t.poly.forEach(([x,y])=>{cx+=x;cy+=y});cx/=t.poly.length;cy/=t.poly.length;g.fillStyle='#fff';g.font=Math.max(9,s*0.9)+'px sans-serif';g.textAlign='center';g.fillText('h'+Math.max(1,Math.ceil(t.h/6-1e-9)),cx*s,cy*s)}}
 if(this.tghost&&root.Terrain){const T=root.Terrain,gh=this.tghost,P=T.rot(T.CAT_BY[gh.key].hull,gh.x,gh.y,gh.ang);g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x*s,y*s):g.moveTo(x*s,y*s));g.closePath();g.fillStyle=gh.bad?'#ff444466':'#44ff6666';g.fill();g.lineWidth=2;g.strokeStyle=gh.bad?'#f44':'#4f6';g.stroke()}
 // rastro de la última jugada del rival (debajo de las fichas): camino, origen, destino y objetivo
 {const T=this.trace;if(T&&!this.hideMinis){const pulse=0.5+0.5*Math.sin(Date.now()/220);g.save();g.lineCap='round';
   if(T.from&&T.to&&(Math.abs(T.from[0]-T.to[0])+Math.abs(T.from[1]-T.to[1])>0.2)){const pts=T.path&&T.path.length>1?T.path:[T.from,T.to];g.setLineDash([8,6]);g.lineWidth=Math.max(3,s*0.35);g.strokeStyle='#ffd23ccc';g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0]*s,q[1]*s):g.moveTo(q[0]*s,q[1]*s));g.stroke();g.setLineDash([]);
    g.fillStyle='#ffd23c55';g.beginPath();g.arc(T.from[0]*s,T.from[1]*s,1.2*s,0,7);g.fill();g.strokeStyle='#ffd23c';g.lineWidth=2;g.stroke();
    const a=Math.atan2(T.to[1]-pts[pts.length-2][1]*0-T.from[1],T.to[0]-T.from[0]),ex=T.to[0]*s,ey=T.to[1]*s,k=Math.max(8,s*0.9);g.fillStyle='#ffd23c';g.beginPath();g.moveTo(ex+Math.cos(a)*k,ey+Math.sin(a)*k);g.lineTo(ex+Math.cos(a+2.5)*k,ey+Math.sin(a+2.5)*k);g.lineTo(ex+Math.cos(a-2.5)*k,ey+Math.sin(a-2.5)*k);g.fill()}
   const glow=(q,col)=>{if(!q)return;g.beginPath();g.arc(q[0]*s,q[1]*s,(2+pulse)*s*0.9,0,7);g.fillStyle=col+'33';g.fill();g.lineWidth=3;g.strokeStyle=col;g.stroke()};
   glow(T.to,'#ffd23c');if(T.tp&&T.tgt!==T.uid){glow(T.tp,'#ff5a4d');if(T.to&&T.a==='attack'){g.setLineDash([3,5]);g.lineWidth=2;g.strokeStyle='#ff5a4dcc';g.beginPath();g.moveTo(T.to[0]*s,T.to[1]*s);g.lineTo(T.tp[0]*s,T.tp[1]*s);g.stroke();g.setLineDash([])}}
   g.restore();if(!this._trq){this._trq=1;requestAnimationFrame(()=>{this._trq=0;if(this.trace&&!this.v3)this.draw()})}}}
 const SU=this._animUnits(S);
 for(const id in SU){const u=SU[id];if(!u.deployed)continue;const def=D.units[u.def],key=Geo.baseKey(def);
  u.minis.forEach((m,i)=>{if(m.dead)return;const sh=Geo.baseShape(key,m.x,m.y,m.ang);g.beginPath();
   if(sh.t==='c')g.arc(m.x*s,m.y*s,sh.r*s,0,7);else{sh.pts.forEach(([x,y],k)=>k?g.lineTo(x*s,y*s):g.moveTo(x*s,y*s));g.closePath()}
   g.fillStyle=u.activated?COL[u.owner]+'66':COL[u.owner];g.fill();g.lineWidth=(id===this.sel||this.hl.has(id))?4:1.5;g.strokeStyle=id===this.sel?'#fff':this.hl.has(id)?'#6f6':'#000';g.stroke();
   if(i===0){g.fillStyle='#000';g.font=Math.max(9,s*0.9)+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText((def.name||'?')[0],m.x*s,m.y*s)}});
  const t=u.tokens;const badge=(t.suppression?'S'+t.suppression+' ':'')+(t.aim?'A ':'')+(t.dodge?'D ':'')+(t.standby?'⏸':'')+(t.observation?'👁'+t.observation+' ':'')+(t.ploy?'🕸'+t.ploy+' ':'')+(u.vanguard?'V ':'')+(u.intel?'I ':'')+(u.marked?'◎ ':'')+((u.holds&&u.holds.length)?'📦'+u.holds.length+' ':'');
  if(badge&&!u.minis[0].dead){g.fillStyle='#fff';g.font=Math.max(9,s*0.8)+'px system-ui';g.textAlign='center';g.fillText(badge,u.minis[0].x*s,(u.minis[0].y-1.6)*s)}}
 if(this._gh&&S.units[this._gh.uid]){const gu=S.units[this._gh.uid],gdef=D.units[gu.def],gk=Geo.baseKey(gdef);g.save();g.setLineDash([5,4]);g.lineWidth=2.5;
  this._gh.pos.forEach((p,i)=>{if(gu.minis[i].dead)return;const sh=Geo.baseShape(gk,p.x,p.y,p.ang||0);g.beginPath();if(sh.t==='c')g.arc(p.x*s,p.y*s,sh.r*s,0,7);else{sh.pts.forEach(([x,y],k)=>k?g.lineTo(x*s,y*s):g.moveTo(x*s,y*s));g.closePath()}
   g.fillStyle=i===this._gh.sel?'#ffe06688':'#ffffff22';g.fill();g.strokeStyle=i===0?'#6f6':i===this._gh.sel?'#ffe066':'#fff';g.stroke();g.fillStyle='#fff';g.font=Math.max(9,s*0.8)+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(String(i+1),p.x*s,p.y*s)});g.restore()}
};
// Selección con popup de apilamiento (estilo Combat Commander): 0 -> nada; 1 -> directa; >1 -> popup con fichas reales y "Elegir"
Board.prototype.pickAt=function(wx,wy){const S=this.get();const c=candidates(this.D,S,wx,wy,this.filter);
 if(!c.length)return;if(c.length===1){this.onPick(c[0]);return}this.showPopup(c)};
Board.prototype.showPopup=function(ids,info){const S=this.get(),D=this.D;this.closePopup();
 const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:#000b;z-index:50;display:flex;align-items:center;justify-content:center';
 const box=document.createElement('div');box.style.cssText='background:#141a26;border-radius:12px;padding:10px;max-width:96vw;max-height:92vh;overflow:auto;position:relative';
 const x=document.createElement('button');x.textContent='✕';x.style.cssText='position:sticky;float:right;top:0;font-size:20px';x.onclick=e=>{e.stopPropagation();this.closePopup()};box.appendChild(x);
 ids.forEach(id=>{const u=S.units[id],def=D.units[u.def];const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;align-items:center;margin:8px 0';
  const im=document.createElement('img');im.src=def.img;im.style.cssText='width:200px;border-radius:6px';im.onclick=e=>{e.stopPropagation();if(window.zoom)window.zoom(def.img)};
  const b=document.createElement('button');b.textContent='Elegir';b.style.cssText='padding:10px 16px;font-size:16px';if(info&&this.filter&&!this.filter(Object.assign({uid:id},u)))b.style.display='none';b.onclick=e=>{e.stopPropagation();this.closePopup();this.onPick(id)};
  const t=document.createElement('div');t.innerHTML='<b>'+def.name+'</b><br><small>'+def.rank+(u.tokens.suppression?' · S'+u.tokens.suppression:'')+'</small>';
  row.append(im,t,b);box.appendChild(row)});
 ov.appendChild(box);
 // no deja pasar el toque al mapa: se cierra SOLO con la ✕
 ['pointerdown','pointerup','click','touchstart','touchend','wheel'].forEach(ev=>ov.addEventListener(ev,e=>e.stopPropagation()));
 document.body.appendChild(ov);this.popup=ov};
// Doble toque: desglosa todas las unidades de la casilla (sin filtrar por elegibilidad)
Board.prototype.stackAt=function(wx,wy){const S=this.get();const c=candidates(this.D,S,wx,wy,null,1.2);const ids=[...new Set(c.map(x=>x.id!==undefined?x.id:x))].filter(id=>S.units[id]);if(ids.length)this.showPopup(ids,true)};
Board.prototype.closePopup=function(){if(this.popup){this.popup.remove();this.popup=null}};
Board.prototype._bind=function(){const c=this.c;c.style.touchAction='none';
 c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);this.ptr.set(e.pointerId,[e.clientX,e.clientY]);this.moved=false;this._pd=[e.clientX,e.clientY]});
 c.addEventListener('pointermove',e=>{if(!this.ptr.has(e.pointerId))return;const p=this.ptr.get(e.pointerId);
  if(this.v3){if(this.ptr.size>1||Math.hypot(e.clientX-this._pd[0],e.clientY-this._pd[1])>6)this.moved=true;this.ptr.set(e.pointerId,[e.clientX,e.clientY]);return}
  if(this.ptr.size===1){const k=c.width/c.getBoundingClientRect().width;this.ox+=(e.clientX-p[0])*k;this.oy+=(e.clientY-p[1])*k;if(Math.hypot(e.clientX-this._pd[0],e.clientY-this._pd[1])>6)this.moved=true;this.draw()}
  else if(this.ptr.size===2){const o=[...this.ptr.entries()].find(([id])=>id!==e.pointerId)[1];const d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);this._zoom(d1/d0,(e.clientX+o[0])/2,(e.clientY+o[1])/2);this.moved=true}
  this.ptr.set(e.pointerId,[e.clientX,e.clientY])});
 const up=e=>{if(this.ptr.size===1&&!this.moved){const r=c.getBoundingClientRect();const [wx,wy]=this.toWorld(e.clientX-r.left,e.clientY-r.top);this.pickAt(wx,wy)}this.ptr.delete(e.pointerId)};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',e=>this.ptr.delete(e.pointerId));
 c.addEventListener('wheel',e=>{if(this.v3)return;e.preventDefault();this._zoom(e.deltaY<0?1.1:0.91,e.clientX,e.clientY)},{passive:false})};
// Vista 3D opcional (three.js, carga diferida); el motor y los toques siguen siendo los de 2D
Board.prototype.set3D=async function(on){
 if(!on){if(this.v3){this._v3=this.v3;this.v3=null;this._v3.hide()}this.draw();return}
 if(!this._v3){const M=await import('./view3d.js');this._v3=new M.View3D(this.c,this.D,this.get,this,Geo)}
 this.v3=this._v3;this.v3.show();this.draw()};
Board.prototype._zoom=function(f,cx,cy){const r=this.c.getBoundingClientRect(),k=this.c.width/r.width;const px=(cx-r.left)*k,py=(cy-r.top)*k;
 const ns=Math.max(4,Math.min(80,this.s*f));const wx=(px-this.ox)/this.s,wy=(py-this.oy)/this.s;this.s=ns;this.ox=px-wx*ns;this.oy=py-wy*ns;this.draw()};
const API={Board,candidates,COL};
if(typeof module!=='undefined')module.exports=API;else root.BoardUI=API;
})(this);
