// Vista 3D (three.js, local/offline). Solo lectura del estado: el motor y la entrada siguen siendo los de la vista 2D.
// Convenciones: unidades en pulgadas; X=x del motor, Z=y del motor, Y arriba; ang del motor = dirección de frente (0 = +x).
// Los modelos miran a -Z, por lo que rotation.y = -ang - PI/2.
import * as THREE from '../vendor/three.module.js';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {prepBase,tintBase,cleanTex} from './basefix.js';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {MeshoptDecoder} from '../vendor/meshopt_decoder.module.js';

const COL=[0xe0b84a,0x4aa3e0];
const BASE='models3d/';
const HGRIDS=['6b236b6db7','b7b7214ce1'];
const BSPIDS=['03ed963a86','1a384002e1','2938aa9b0d','8d9e7f0146','a4b225673d','bfd00b7a14','d206188e1c','d5651b6724','e7b20db0e8','fb601a49e0'];
const R3=u=>window.PK3?window.PK3(u):Promise.resolve(u);

export class View3D{
 constructor(cv,D,get,board,Geo){
  this.cv=cv;this.D=D;this.get=get;this.bd=board;this.Geo=Geo;this.Terr=window.Terrain;
  const c=this.c3=document.createElement('canvas');
  c.style.cssText='position:absolute;pointer-events:none;border-radius:10px;z-index:1';
  cv.parentNode.style.position='relative';cv.parentNode.insertBefore(c,cv);
  cv.style.position='relative';cv.style.zIndex='2';cv.style.opacity='0';
  const ua=navigator.userAgent||'',touch=('ontouchstart' in window)||navigator.maxTouchPoints>0,tablet=touch&&(Math.min(screen.width,screen.height)>=700||/iPad/.test(ua)),phone=touch&&!tablet;
  let ql='';try{ql=localStorage.getItem('swl_q3d')||''}catch(e){}
  const QT={max:{pr:3,sh:4096,an:16},alta:{pr:2.5,sh:4096,an:8},media:{pr:2,sh:2048,an:4},baja:{pr:1.25,sh:1024,an:2}};
  if(!QT[ql])ql=(window.HQ&&window.HQ.on())?'max':(phone?'alta':(tablet?'alta':'max'));
  this.ql=ql;this.Q=QT[ql];
  this.r=new THREE.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance',stencil:false});
  this.r.setClearColor(0x0b0e14);this.r.shadowMap.enabled=true;this.r.shadowMap.type=THREE.PCFSoftShadowMap;
  this.sc=new THREE.Scene();
  this.cam=new THREE.PerspectiveCamera(42,2,0.5,600);
  this.sc.add(new THREE.HemisphereLight(0xeef2ff,0x50505a,1.05));
  const dl=new THREE.DirectionalLight(0xfff4e6,1.35);dl.position.set(8,70,52);dl.target.position.set(36,0,18);this.sc.add(dl,dl.target);dl.castShadow=true;dl.shadow.mapSize.set(this.Q.sh,this.Q.sh);const sc=dl.shadow.camera;sc.left=-52;sc.right=52;sc.top=40;sc.bottom=-40;sc.near=10;sc.far=140;dl.shadow.bias=-0.0006;dl.shadow.normalBias=0.04;dl.shadow.radius=3;
  this.ctl=new OrbitControls(this.cam,cv);
  this.ctl.maxPolarAngle=1.5;this.ctl.minDistance=4;this.ctl.maxDistance=170;this.ctl.zoomSpeed=1.0;
  this.ctl.addEventListener('change',()=>this.req());this.ctl.addEventListener('change',()=>{if(!this._pv)this.auto=false});
  this.rc=new THREE.Raycaster();
  this.units=new Map();this.dyn=new THREE.Group();this.sc.add(this.dyn);
  this.terrG=new THREE.Group();this.sc.add(this.terrG);this.fixG=new THREE.Group();this.sc.add(this.fixG);
  this.tkey='';this.gkey='';this.models=new Map();this.texs=new Map();this.q=[];this.busy=0;this.map=null;this.sprites=new Map();
  this.ldr=new GLTFLoader();this.ldr.setMeshoptDecoder(MeshoptDecoder);this.tl=new THREE.TextureLoader();
  this.mapP=fetch(BASE+'map.json').then(r=>r.json()).then(m=>{this.map=m;this.req()}).catch(()=>{this.map={u:{},up:{},m:{},t:{}}});
  this.ro=new ResizeObserver(()=>this.fit());this.ro.observe(cv);
  this.fit();this.view('tilt');this.sync();
 }
 fit(){const cv=this.cv,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const c=this.c3;
  c.style.left=cv.offsetLeft+'px';c.style.top=cv.offsetTop+'px';c.style.width=w+'px';c.style.height=h+'px';
  this.r.setPixelRatio(Math.min(devicePixelRatio||1,this.Q.pr));this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();if(this.auto&&this.vn&&this._fw!==w+'x'+h){this._fw=w+'x'+h;this.view(this.vn)}this.req()}
 field(){const [W,H]=this.Geo.FIELD[(this.get()||{}).format||'standard'];return [W,H]}
 view(n){this.vn=n;this.auto=true;const [W,H]=this.field(),t=this.ctl.target;t.set(W/2,0,H/2);
  const vf=this.cam.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*this.cam.aspect);
  const need=Math.max((W/2)/Math.tan(hf/2),(H/2)/Math.tan(vf/2))*1.08;
  const el=n==='top'?1.5:n==='side'?0.32:0.85; // elevación sobre el plano (rad)
  const d=n==='side'?(W/2)/Math.tan(hf/2)*1.05:need;
  this.cam.position.set(W/2,Math.sin(el)*d,H/2+Math.cos(el)*d);
  this.cam.lookAt(t);this._pv=true;this.ctl.update();this._pv=false;this.auto=true;this.req()}
 zoomBy(f){const t=this.ctl.target,v=this.cam.position.clone().sub(t),d=Math.min(this.ctl.maxDistance,Math.max(this.ctl.minDistance,v.length()*f));v.setLength(d);this.cam.position.copy(t).add(v);this.cam.lookAt(t);this.ctl.update();this.auto=false;this.req()}
 rotBy(deg){const t=this.ctl.target,v=this.cam.position.clone().sub(t),a=deg*Math.PI/180,c=Math.cos(a),n=Math.sin(a);this.cam.position.set(t.x+v.x*c+v.z*n,this.cam.position.y,t.z-v.x*n+v.z*c);this.cam.lookAt(t);this.ctl.update();this.auto=false;this.req()}
 panBy(r,f){const t=this.ctl.target,[W,H]=this.field(),fw=new THREE.Vector3().subVectors(t,this.cam.position);fw.y=0;if(fw.lengthSq()<1e-6)fw.set(0,0,-1);fw.normalize();const rt=new THREE.Vector3(-fw.z,0,fw.x),st=Math.max(3,this.cam.position.distanceTo(t)*0.22),d=new THREE.Vector3().addScaledVector(rt,r*st).addScaledVector(fw,f*st);
  const nx=Math.min(W,Math.max(0,t.x+d.x)),nz=Math.min(H,Math.max(0,t.z+d.z));d.set(nx-t.x,0,nz-t.z);t.add(d);this.cam.position.add(d);this.cam.lookAt(t);this.ctl.update();this.auto=false;this.req()}
 focusSmooth(x,y,dist,ms){const t=this.ctl.target,c=this.cam.position,v=c.clone().sub(t).normalize(),t0=t.clone(),t1=new THREE.Vector3(x,0,y),d0=c.distanceTo(t),d1=dist||d0,st=performance.now(),id=this._fs=(this._fs||0)+1,T=Math.max(50,ms||650);const f=()=>{if(this._fs!==id)return;const k=Math.min(1,(performance.now()-st)/T),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;t.lerpVectors(t0,t1,e);c.copy(t).addScaledVector(v,d0+(d1-d0)*e);this.cam.lookAt(t);this.ctl.update();this.auto=false;this.req();if(k<1)requestAnimationFrame(f)};f()}
 focus(x,y,dist){const t=this.ctl.target,v=this.cam.position.clone().sub(t).normalize();t.set(x,0,y);this.cam.position.copy(t).addScaledVector(v,dist||16);this.cam.lookAt(t);this.ctl.update();this.auto=false;this.req()}
 req(){if(this._raf||this.off)return;this._raf=requestAnimationFrame(()=>{this._raf=0;this.sc.traverse(o=>{if(o.isMesh&&!o._sh){o._sh=1;const m=o.material;if(!o.userData.noShadow&&!(m&&(m.transparent||m.isMeshBasicMaterial))){o.castShadow=true;o.receiveShadow=true}}});this.r.render(this.sc,this.cam)})}
 show(){this.off=false;this.h0=this.cv.style.height;this.cv.style.height='min(64vh,92vw)';this.c3.style.display='';this.cv.style.opacity='0';this.sync()}
 hide(){this.off=true;if(this.h0!==undefined)this.cv.style.height=this.h0;this.c3.style.display='none';this.cv.style.opacity='1'}
 dispose(){this.hide();this.ro.disconnect();this.ctl.dispose();this.c3.remove();this.r.dispose()}
 // toque -> coordenadas del motor. Primero modelos (devuelve el centro de la miniatura), luego suelo.
 toWorld(px,py){const w=this.cv.clientWidth,h=this.cv.clientHeight;const v=new THREE.Vector2(px/w*2-1,-(py/h*2-1));this.rc.setFromCamera(v,this.cam);
  const objs=[];this.units.forEach(o=>objs.push(o.g));const hit=this.rc.intersectObjects(objs,true)[0];
  if(hit){let o=hit.object;while(o&&!o.userData.mini)o=o.parent;if(o)return [o.userData.mini.x,o.userData.mini.y]}
  const pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),p=new THREE.Vector3();if(this.rc.ray.intersectPlane(pl,p))return [p.x,p.z];return [-99,-99]}
 // ---- suelo
 buildGround(S){const [W,H]=this.field();const gk=window.G3OVR||S.ground||'desert',sk=S.ground||'desert';const key=(S.format||'')+JSON.stringify(S.mission&&S.mission.t||'')+gk+'|'+sk;if(key===this.gkey)return;this.gkey=key;
  this.fixG.clear();
  // suelo con la textura del campo de batalla del mod (2:1 = 6'x3')
  const base=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:this.tex('G_'+((window.Maps&&window.Maps.MAPS[gk]||{}).g||gk)),color:gk==='bespin'?new THREE.Color(1.2,1.13,1.02):(window.Maps&&window.Maps.MAPS[gk]?new THREE.Color(1.45,1.45,1.45):0xffffff)}));base.material.map.anisotropy=8;base.rotation.x=-Math.PI/2;base.position.set(W/2,0,H/2);this.fixG.add(base);
  // rejilla de 6" y zonas de despliegue encima, translúcidas
  const K=16,cv=document.createElement('canvas');cv.width=W*K;cv.height=H*K;const g=cv.getContext('2d');
  g.strokeStyle=gk==='bespin'?'#00000026':'#ffffff30';g.lineWidth=gk==='bespin'?1.5:2;
  for(let x=6;x<W;x+=6){g.beginPath();g.moveTo(x*K,0);g.lineTo(x*K,H*K);g.stroke()}for(let y=6;y<H;y+=6){g.beginPath();g.moveTo(0,y*K);g.lineTo(W*K,y*K);g.stroke()}
  if(S.mission)S.mission.t.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=r[i];if(c==='.')continue;g.fillStyle=(c==='B'?'#2a6fff':'#ff3a2a')+(gk==='bespin'?'44':'55');g.fillRect(i*3*K,j*3*K,3*K,3*K)}});
  g.strokeStyle='#e8e8f0';g.lineWidth=5;g.strokeRect(0,0,cv.width,cv.height);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=Math.min(this.Q.an,this.r.capabilities.getMaxAnisotropy());
  const ov=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));ov.rotation.x=-Math.PI/2;ov.position.set(W/2,0.02,H/2);this.fixG.add(ov);
  {const sp=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.ShadowMaterial({opacity:0.38}));sp.rotation.x=-Math.PI/2;sp.position.set(W/2,0.03,H/2);sp.receiveShadow=true;sp._sh=1;this.fixG.add(sp)}
  // marco exterior
  const fr=new THREE.Mesh(new THREE.PlaneGeometry(W+24,H+24),new THREE.MeshBasicMaterial({color:0x0b0e14}));fr.rotation.x=-Math.PI/2;fr.position.set(W/2,-0.05,H/2);this.fixG.add(fr);
  if(sk==='hangar')this.bespinScenery(key,'hangar','HGR_',HGRIDS);
  if(sk==='bespin')this.bespinScenery(key,'bespin','BSP_',BSPIDS);
  {const m=window.Maps&&window.Maps.MAPS[sk];if(m)this.mapScenery(key,sk,m)}}
 mapScenery(key,id,m){for(const k of m.tex){R3(BASE+'maps/'+id+'/M_'+k+'.glb').then(u=>this.ldr.loadAsync(u)).then(gl=>{if(this.gkey!==key)return;const t=new THREE.Texture();t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(this.Q.an,this.r.capabilities.getMaxAnisotropy());R3(BASE+'maps/'+id+'/t_'+k+'.jpg').then(u=>this.tl.load(u,im=>{t.image=im.image;t.needsUpdate=true;this.req();this.hqUp(t,'maps/'+id+'/t_'+k+'.jpg')}));gl.scene.traverse(o=>{if(o.isMesh)o.material=new THREE.MeshLambertMaterial({map:t,color:new THREE.Color(1.8,1.8,1.8),emissive:0x2a2a2a,side:THREE.DoubleSide})});{const [FW,FH]=this.field();gl.scene.updateMatrixWorld(true);const cut=[];gl.scene.traverse(o=>{if(o.isMesh){const bb=new THREE.Box3().setFromObject(o);if(bb.isEmpty())return;const c=bb.getCenter(new THREE.Vector3());if(c.y>12||c.x<-6||c.x>FW+6||c.z<-6||c.z>FH+6)cut.push(o)}});cut.forEach(o=>o.parent&&o.parent.remove(o))}this.fixG.add(gl.scene);this.req()}).catch(()=>{})}}
 // Bespin: mallas y texturas reales del mod (TS_Save), ya colocadas con su transformada exacta
 bespinScenery(key,dir,pre,ids){for(const k of ids){R3(BASE+dir+'/'+pre+k+'.glb').then(u=>this.ldr.loadAsync(u)).then(gl=>{if(this.gkey!==key)return;const t=new THREE.Texture();t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(this.Q.an,this.r.capabilities.getMaxAnisotropy());R3(BASE+dir+'/t_'+k+'.jpg').then(u=>this.tl.load(u,im=>{t.image=im.image;t.needsUpdate=true;this.req()}));gl.scene.traverse(o=>{if(o.isMesh)o.material=new THREE.MeshLambertMaterial({map:t,color:new THREE.Color(1.8,1.8,1.8),emissive:0x2a2a2a,side:THREE.DoubleSide})});this.fixG.add(gl.scene);this.req()}).catch(()=>{})}}
 // Hangar Imperial: muros y pilares alrededor del campo (las mallas del mod no se entregaron: se generan con su misma disposición)
 hangarWalls(W,H){const mt=new THREE.MeshLambertMaterial({map:this.tex('G_hangar'),color:0xb8c0d0}),pm=new THREE.MeshLambertMaterial({color:0x6a7180});
  const wg=new THREE.BoxGeometry(5,4.2,0.7),pg=new THREE.BoxGeometry(0.8,5,0.9);
  for(const side of [0,1]){const z=side?H+0.5:-0.5;for(let x=2.5;x<W;x+=5.1){const w=new THREE.Mesh(wg,mt);w.position.set(x,2.1,z);this.fixG.add(w);const p=new THREE.Mesh(pg,pm);p.position.set(x+2.55,2.5,z+(side?-0.1:0.1));this.fixG.add(p)}}}
 // ---- terreno
 buildTerrain(S){const key=JSON.stringify(S.terrain||[])+(this.map?'m':'');if(key===this.tkey)return;this.tkey=key;this.terrG.clear();const tk=this.tk=(this.tk||0)+1;
  for(const t of S.terrain||[]){if(t.kind&&t.kind.startsWith('b_'))continue;if(t.key&&this.map&&this.map.m[t.key]){const mid=t.key,of=this.map.m[mid].o;this.loadModel(mid).then(root=>{if(this.tk!==tk)return;const mm=root.clone(true);if(of)mm.position.set(-of[0],-of[1],-of[2]);const g=new THREE.Group();g.add(mm);g.position.set(t.cx,0,t.cy);g.rotation.y=-(t.ang||0);this.terrG.add(g);this.req()}).catch(()=>{});continue}
   if(t.kind==='map'){const pts=t.poly.map(([x,y])=>new THREE.Vector3(x,0.05,y));const ln=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:t.mv==='impassable'?0xdd5555:t.mv==='difficult'?0xe8c36a:0xffffff,transparent:true,opacity:0.35}));this.terrG.add(ln);continue}
   const sh=new THREE.Shape();t.poly.forEach(([x,y],i)=>i?sh.lineTo(x,-y):sh.moveTo(x,-y));
   const area=t.type==='area',h=area?0.06:Math.max(0.3,t.h||0.5);
   const KC={b_wall:0xb9b2a0,b_plant:0x4f7a3a,b_bench:0x8a6a44,b_office:0xcfc9bd,b_park:0x3f8a3a};const col=KC[t.kind]||t.key==='S_pit'?(KC[t.kind]||0x15171c):area?0x2f6b3a:t.mv==='impassable'?0x4a3a3a:t.mv==='difficult'?0x8a7a5a:t.barricade?0x6a7a8a:0x7a6a5a;
   const geo=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false});geo.rotateX(-Math.PI/2);
   const mat=new THREE.MeshLambertMaterial({color:col,transparent:area&&t.key!=='S_pit',opacity:area&&t.key!=='S_pit'?0.6:1});const m=new THREE.Mesh(geo,mat);m.position.y=area?0.02:0;this.terrG.add(m);
   if(t.kind==='b_park'){const ca=Math.cos(t.ang||0),sa=Math.sin(t.ang||0),g2=new THREE.ShapeGeometry(sh),pa=g2.attributes.position,uv=[];for(let i=0;i<pa.count;i++){const px=pa.getX(i)-t.cx,py=-pa.getY(i)-t.cy,lx=px*ca+py*sa,ly=-px*sa+py*ca;uv.push(lx/8+0.5,0.5-ly/3.4)}g2.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));const gm=new THREE.Mesh(g2,new THREE.MeshLambertMaterial({map:this.tex('G_bgrass'),color:0xffffff}));gm.rotation.x=-Math.PI/2;gm.position.y=0.09;this.terrG.add(gm);
    const tm=new THREE.MeshLambertMaterial({color:0x2f6e2a}),tr=new THREE.MeshLambertMaterial({color:0x5a4630});for(const [dx,dz,r] of [[-2.4,0.1,1.0],[0,-0.3,1.3],[2.3,0.2,1.0]]){const X=t.cx+(dx*ca-dz*sa),Z=t.cy+(dx*sa+dz*ca);const c=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),tm);c.position.set(X,2.0,Z);this.terrG.add(c);const k=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.2,1.6,6),tr);k.position.set(X,0.8,Z);this.terrG.add(k)}}
   if(t.kind&&t.kind.startsWith('b_')&&t.kind!=='b_park'){const tp=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshLambertMaterial({color:t.kind==='b_plant'?0x2f6e2a:col,emissive:0x101010}));tp.rotation.x=-Math.PI/2;tp.position.y=h+0.01;this.terrG.add(tp)}
   if(t.mv==='difficult'||t.mv==='impassable'){const ln=new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:t.mv==='impassable'?0xdd5555:0xe8c36a}));ln.position.y=m.position.y;this.terrG.add(ln)}}}
 // ---- modelos
 upIds(name){const M=this.map,n=(name||'').toUpperCase();for(const k of [n,n.replace(/\s*\([^)]*\)\s*$/,''),n.split(',')[0].trim()])if(M.up[k])return M.up[k];return null}
 idsFor(u,i){const M=this.map;if(!M)return null;const def=this.D.units[u.def],m=u.minis[i];
  if(m&&m.up!==undefined&&m.up!==null){const up=this.D.upgrades[m.up];const ids=up&&this.upIds(up.name);if(ids&&ids.length){let k=0;for(let j=0;j<i;j++)if(u.minis[j].up===m.up)k++;return [ids[Math.min(k,ids.length-1)]]}}
  const L=M.u[def.key];if(!L||!L.length)return null;return L[Math.min(i,L.length-1)]}
 loadModel(id){let p=this.models.get(id);if(p)return p;
  p=new Promise((ok,no)=>{this.q.push({id,ok,no});this.pump()});this.models.set(id,p);return p}
 pump(){while(this.busy<3&&this.q.length){const j=this.q.shift();this.busy++;
  R3(BASE+'g/'+j.id+'.glb').then(u=>this.ldr.loadAsync(u)).then(gl=>{const root=gl.scene,def=(this.map.t[j.id]||[])[0];
    root.traverse(o=>{if(o.isMesh){const ud=o.material.userData||{},h=ud.tex||def,c=ud.col;let mat;
     if(ud.glow){mat=new THREE.MeshBasicMaterial({color:c?new THREE.Color(c[0],c[1],c[2]):0xffffff,transparent:true,opacity:0.9})}
     else{mat=new THREE.MeshLambertMaterial({color:c?new THREE.Color(c[0],c[1],c[2]):h?0xffffff:0xc8d0c8})}
     if(h)mat.map=this.tex(h);if(h&&String(j.id).startsWith('S_')){mat.color.multiplyScalar(5.5);mat.emissive=new THREE.Color(0x242424)};o.material=mat}});
    try{prepBase(root)}catch(e){}const bb=new THREE.Box3().setFromObject(root);root.userData.h=bb.max.y;j.ok(root)}).catch(e=>j.no(e)).finally(()=>{this.busy--;this.pump()})}}
 setQ(q){const ua=navigator.userAgent||'',touch=('ontouchstart' in window)||navigator.maxTouchPoints>0,tablet=touch&&(Math.min(screen.width,screen.height)>=700||/iPad/.test(ua));const QT={max:{pr:3,sh:4096,an:16},alta:{pr:2.5,sh:4096,an:8},media:{pr:2,sh:2048,an:4},baja:{pr:1.25,sh:1024,an:2}};if(!QT[q])q=touch&&!tablet?'alta':(tablet?'alta':'max');this.ql=q;this.Q=QT[q];const an=Math.min(this.Q.an,this.r.capabilities.getMaxAnisotropy());this.sc.traverse(o=>{const m=o.material;if(m)for(const mm of(Array.isArray(m)?m:[m]))if(mm.map){mm.map.anisotropy=an;mm.map.needsUpdate=true}if(o.isDirectionalLight&&o.shadow){o.shadow.mapSize.set(this.Q.sh,this.Q.sh);if(o.shadow.map){o.shadow.map.dispose();o.shadow.map=null}}});for(const t of this.texs.values())t.anisotropy=an;this.r.setPixelRatio(Math.min(devicePixelRatio||1,this.Q.pr));this.fit();this.req()}
 hqUp(t,path){if(!window.HQ||!window.HQ.on())return;window.HQ.get(path).then(u=>{if(!u)return;this.tl.load(u,im=>{try{t.dispose()}catch(e){}t.image=path.startsWith('t/')?cleanTex(im.image):im.image;t.needsUpdate=true;this.req()})})}
 tex(h){let t=this.texs.get(h);if(!t){t=new THREE.Texture();const ok=im=>{t.image=cleanTex(im.image);t.needsUpdate=true;this.req();this.hqUp(t,'t/'+h+'.jpg')},fb=()=>this.tl.load(BASE+'t/'+h+'.jpg?'+Date.now(),ok,undefined,()=>{});R3(BASE+'t/'+h+'.jpg').then(u=>this.tl.load(u,ok,undefined,fb),fb);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(this.Q.an,this.r.capabilities.getMaxAnisotropy());this.texs.set(h,t)}return t}
 label(txt){let s=this.sprites.get(txt);if(!s){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.font='bold 40px system-ui';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle='#000';g.strokeText(txt,128,32);g.fillStyle='#fff';g.fillText(txt,128,32);
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;s=new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true});this.sprites.set(txt,s)}return s}
 baseGeo(sh,ol){if(sh.t==='c')return ol?new THREE.RingGeometry(sh.r,sh.r+0.22,32):new THREE.CircleGeometry(sh.r,24);const s=new THREE.Shape();sh.pts.forEach(([x,y],k)=>k?s.lineTo(x-sh.x,-(y-sh.y)):s.moveTo(x-sh.x,-(y-sh.y)));return new THREE.ShapeGeometry(s)}
 // zonas válidas de colocación (verde translúcido)
 buildPZ(){const pz=this.bd&&this.bd.pz;const k=pz?pz.cells.length+':'+pz.cells.slice(0,3).join('|')+':'+pz.cells.slice(-3).join('|'):'';if(k===this.pzk)return;this.pzk=k;
  if(!this.pzG){this.pzG=new THREE.Group();this.sc.add(this.pzG)}
  for(const c of this.pzG.children.slice()){this.pzG.remove(c);if(c.material){if(c.material.map)c.material.map.dispose();c.material.dispose()}if(c.geometry)c.geometry.dispose()}
  if(!pz||!pz.cells.length){this.req();return}
  const [W,H]=this.field(),K=8,cv=document.createElement('canvas');cv.width=W*K;cv.height=H*K;const g=cv.getContext('2d');g.fillStyle='rgba(61,255,106,0.26)';for(const [x,y] of pz.cells)g.fillRect((x-0.5)*K,(y-0.5)*K,K,K);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(W/2,0.07,H/2);m.userData.noShadow=1;m._sh=1;m.renderOrder=3;this.pzG.add(m);this.req()}
 // ---- sincronización con el estado
 _mv(o,x,z){const g=o.g;if(!o._i){g.position.set(x,0,z);o._i=1;return}if(window.SWL_NOANIM){g.position.set(x,0,z);o.an=null;return}if(o.an&&o.an.x1===x&&o.an.z1===z)return;if(!o.an&&Math.abs(g.position.x-x)<0.05&&Math.abs(g.position.z-z)<0.05)return;o.an={x0:g.position.x,z0:g.position.z,x1:x,z1:z,t0:performance.now()};this._tickMv()}
 _tickMv(){if(this._mvq)return;this._mvq=1;const f=()=>{const now=performance.now();let any=false;this.units.forEach(o=>{const a=o.an;if(!a)return;const t=Math.min(1,(now-a.t0)/350),e=1-Math.pow(1-t,3);o.g.position.set(a.x0+(a.x1-a.x0)*e,0,a.z0+(a.z1-a.z0)*e);if(t>=1)o.an=null;else any=true});this.req();if(any)requestAnimationFrame(f);else this._mvq=0};requestAnimationFrame(f)}
 sync(){if(this.off)return;const S=this.get();if(!S||!S.units)return;this.buildGround(S);this.buildTerrain(S);this.buildPZ();const seen=new Set(),bd=this.bd,D=this.D,Geo=this.Geo;
  for(const id in S.units){const u=S.units[id];if(!u.deployed||u.defeated)continue;const def=D.units[u.def],key=Geo.baseKey(def);
   u.minis.forEach((m,i)=>{if(m.dead||m.x===null||m.x===undefined)return;const k=id+':'+i;seen.add(k);let o=this.units.get(k);
    if(!o){const g=new THREE.Group();const geo=this.baseGeo(Geo.baseShape(key,0,0,0),1);const ring=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:COL[u.owner],transparent:true,opacity:0.5,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=0.03;
     const mg=new THREE.Group();g.add(ring);g.add(mg);o={g,mg,ring,mid:null,model:null,lab:null,uid:id,i};this.units.set(k,o);this.dyn.add(g);
     }
    if(!o.mid&&this.map&&!o.tried){o.tried=1;const ids=this.idsFor(u,i);if(ids){o.mid=ids[0];this.loadModel(ids[0]).then(root=>{if(this.units.get(k)!==o)return;const mm=root.clone(true);try{tintBase(mm,(this.D.units[u.def]||{}).faction)}catch(e){}const of=this.map.m[o.mid].o;if(of)mm.position.set(-of[0],-of[1],-of[2]);o.model=mm;mm.userData.h=root.userData.h-(of?of[1]:0);o.mg.add(mm);this.req()}).catch(()=>{})}}
    if(!this.map&&!this._mw){this._mw=1;this.mapP.then(()=>{this._mw=0;this.sync()})}
    o.g.userData.mini=m;this._mv(o,m.x,m.y);o.g.visible=!bd.hideMinis;o.mg.rotation.y=-(m.ang||0)-Math.PI/2;
    {const sh=Geo.baseShape(key,0,0,m.ang||0);if(sh.t==='p'&&o.rk!==m.ang){o.ring.geometry.dispose();o.ring.geometry=this.baseGeo(sh,1);o.rk=m.ang}}
    o.ring.material.opacity=u.activated?0.25:0.55;
    const sel=id===bd.sel,hl=bd.hl&&bd.hl.has(id),tr=bd.trace&&(id===String(bd.trace.uid)?0xffd23c:id===String(bd.trace.tgt)?0xff5a4d:0);o.ring.material.color.setHex(sel?0xffffff:tr?tr:hl?0x66ff66:COL[u.owner]);if(tr)o.ring.material.opacity=0.95;
    // fichas sobre la miniatura líder
    if(i===0||(!u.minis.slice(0,i).some(q=>!q.dead&&q.x!==null))){const t=u.tokens||{};const b=(t.suppression?'S'+t.suppression+' ':'')+(t.aim?'A ':'')+(t.dodge?'D ':'')+(t.standby?'⏸ ':'')+(t.observation?'👁'+t.observation+' ':'')+(u.vanguard?'V ':'')+(u.intel?'I ':'')+(u.marked?'◎ ':'')+((u.holds&&u.holds.length)?'📦'+u.holds.length+' ':'');
     if(b.trim()){if(!o.lab){o.lab=new THREE.Sprite(this.label(b.trim()));o.lab.scale.set(3.2,0.8,1);o.g.add(o.lab)}if(o.lk!==b){o.lab.material=this.label(b.trim());o.lk=b}o.lab.position.y=((o.model&&o.model.userData.h)||2)+0.9;o.lab.visible=true}else if(o.lab)o.lab.visible=false}
    else if(o.lab)o.lab.visible=false})}
  for(const [k,o] of this.units)if(!seen.has(k)){this.dyn.remove(o.g);this.units.delete(k)}
  this.syncExtras(S);this.req()}
 syncExtras(S){if(this.ex)this.dyn.remove(this.ex);const g=this.ex=new THREE.Group();this.dyn.add(g);
  const disc=(x,y,r,col,hgt)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,hgt,24),new THREE.MeshLambertMaterial({color:col}));m.position.set(x,hgt/2,y);g.add(m);return m};
  if(S.mission)for(const q of S.mission.poi||[]){if(q.destroyed)continue;disc(q.x,q.y,1,0xe8f6ff,0.25);disc(q.x,q.y,0.4,0x112244,0.3)}
  for(const q of (S.cal&&S.cal.toks)||[]){const ring=new THREE.Mesh(new THREE.RingGeometry(5.8,6,48),new THREE.MeshBasicMaterial({color:0xe0a02a,transparent:true,opacity:.7,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(q.x,0.05,q.y);g.add(ring);disc(q.x,q.y,0.8,0xe0a02a,0.6)}
  const cols={'Scanner':0x44ddff,'Bomb':0xff8844,'Supply Cache':0xffcc44,'Prisoner':0xcc88ff,'Comms Relay':0x66ff66,'Data Core':0xff66cc,'Base':0xff5555,'Exchange':0xffffff,'Comms Scrambler':0xffaa00,'Ordnance':0xff3333,'Air Support':0x99ccff};
  for(const o of S.objs||[]){if(o.holder||o.x===undefined)continue;disc(o.x,o.y,Math.max(o.r||0,0.6),cols[o.name]||0xcccccc,0.5)}
  for(const q of S.smoke||[]){const m=new THREE.Mesh(new THREE.SphereGeometry(Math.max(q.r,0.6),20,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshLambertMaterial({color:0x9aa4ae,transparent:true,opacity:0.55}));m.position.set(q.x,0,q.y);g.add(m)}
  const tg=this.bd.tghost;if(tg&&this.Terr){const P=this.Terr.rot(this.Terr.CAT_BY[tg.key].hull,tg.x,tg.y,tg.ang);const sh=new THREE.Shape();P.forEach(([x,y],i)=>i?sh.lineTo(x,-y):sh.moveTo(x,-y));const gm=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:tg.bad?0xff4444:0x44ff66,transparent:true,opacity:0.5,side:THREE.DoubleSide}));gm.rotation.x=-Math.PI/2;gm.position.y=0.08;g.add(gm)}
  const gh=this.bd.ghost;if(gh&&S.units[gh.uid]){const gu=S.units[gh.uid],gk=this.Geo.baseKey(this.D.units[gu.def]);gh.pos.forEach((p,i)=>{if(gu.minis[i].dead)return;const sh=this.Geo.baseShape(gk,p.x,p.y,p.ang||0);
    const s=sh.t==='c'?new THREE.Mesh(new THREE.CircleGeometry(sh.r,24),new THREE.MeshBasicMaterial({color:i===gh.sel?0xffe066:0xffffff,transparent:true,opacity:0.6,side:THREE.DoubleSide})):new THREE.Mesh(this.baseGeo({t:'p',pts:sh.pts,x:p.x,y:p.y}),new THREE.MeshBasicMaterial({color:i===gh.sel?0xffe066:0xffffff,transparent:true,opacity:0.6,side:THREE.DoubleSide}));
    s.rotation.x=-Math.PI/2;s.position.set(sh.t==='c'?p.x:p.x,0.08,sh.t==='c'?p.y:p.y);g.add(s)})}}
}
