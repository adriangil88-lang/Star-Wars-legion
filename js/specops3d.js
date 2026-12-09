// Vista 3D de «Operaciones Especiales» (three.js, local/offline). Solo lectura del estado S del motor SpecOps:
// el motor, la IA y la entrada siguen siendo los de la vista 2D. El suelo es el propio canvas 2D (zonas, objetivos, fichas,
// peanas) como textura; encima van las miniaturas del mod (models3d/), el terreno y las etiquetas.
// Convenciones: unidades en pulgadas; X = x del motor, Z = y del motor, Y arriba; u.face = dirección de frente (0 = +x);
// los modelos miran a -Z, por lo que rotation.y = -face - PI/2.
import * as THREE from '../vendor/three.module.js';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {MeshoptDecoder} from '../vendor/meshopt_decoder.module.js';

const BASE='models3d/',W=36,H=36,COL=[0x4aa3e0,0xe05a4a];
// ---- carga de rutas: paquetes binarios pack/idx2.json si existen (modo sin conexión), si no el archivo suelto
let IDX=null;const BP={},UR={};
const idx=()=>IDX||(IDX=fetch('pack/idx2.json').then(r=>r.ok?r.json():{}).catch(()=>({})));
const R3=p=>UR[p]?Promise.resolve(UR[p]):idx().then(x=>{const e=x[p];if(!e)return p;
 const f=BP[e[0]]||(BP[e[0]]=fetch('pack/'+e[0]).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}));
 return f.then(b=>UR[p]=URL.createObjectURL(new Blob([new Uint8Array(b,e[1],e[2])])))}).catch(()=>p);

// ---- unidad de Spec-Ops -> miniatura del mod. {up:'CLAVE'} = modelo de mejora/arma; {u:'CLAVE',from:n} = n-ésima miniatura de la carta
// (las repeticiones de una misma etiqueta rotan por el resto de miniaturas de esa carta).
const MAP=[
 [/^Rebel Trooper Captain/,{up:'REBEL TROOPER CAPTAIN'}],[/^Rebel Trooper, DLT-20A/,{up:'DLT-20A TROOPER'}],[/^Rebel Trooper/,{u:'REBEL TROOPERS',from:0}],
 [/^Rebel Pathfinder/,{u:'REBEL PATHFINDERS',from:0}],[/^Astromech/,{up:'ASTROMECH'}],
 [/^Ewok Hunting Leader/,{u:'EWOK SKIRMISHERS',from:0,n:1}],[/^Ewok Trapper/,{up:'EWOK TRAPPER'}],[/^Ewok Hunter, Stone Axe/,{up:'AXE EWOK'}],
 [/^Ewok Hunter, Sling/,{u:'EWOK SLINGERS',from:1}],[/^Ewok Hunter, Spear/,{u:'EWOK SKIRMISHERS',from:1}],
 [/^Rebel Commando Captain/,{u:'REBEL COMMANDOS',from:0,n:1}],[/^Rebel Commando, Saboteur/,{up:'DIOXIS MINE SABOTEUR'}],[/^Rebel Commando, DH-447/,{up:'DH-447 SNIPER'}],
 [/^Rebel Commando/,{u:'REBEL COMMANDOS',from:1}],[/^Wookiee Warrior, Bowcaster/,{up:'BOWCASTER WOOKIEE'}],[/^Wookiee Warrior/,{u:'WOOKIEE WARRIORS FREEDOM FIGHTERS',from:0}],
 [/^ARC Trooper, Captain/,{up:'CLONE CAPTAIN'}],[/^ARC Trooper, DC-15x/,{up:'DC-15X ARC TROOPER SNIPER'}],[/^ARC Trooper, Jet Pack/,{u:'ARC TROOPERS',from:1}],[/^ARC Trooper/,{u:'ARC TROOPERS',from:0}],
 [/^Clone Commander/,{u:'CLONE COMMANDER TRAINED FOR LEADERSHIP',from:0,n:1}],[/^Clone Trooper, Z6/,{up:'Z-6 CLONE TROOPER'}],[/^Clone Trooper, Medic/,{up:'CLONE MEDIC'}],
 [/^Clone Trooper/,{u:'CLONE TROOPER INFANTRY',from:0}],
 [/^Tactical Droid/,{u:'T-SERIES TACTICAL DROID PROGRAMMED FOR STRATEGY',from:0,n:1}],[/^B1 Battle Droid, E-5C/,{up:'E-5C B1 BATTLE DROID'}],[/^B1 Battle Droid/,{u:'B1 BATTLE DROIDS',from:0}],
 [/^B2 Super Battle Droid/,{u:'B2 SUPER BATTLE DROIDS',from:0}],[/^Worker Droid/,{up:'PK-SERIES WORKER DROID'}],
 [/^BX-Series Droid Commando, Command/,{u:'BX-SERIES DROID COMMANDOS',from:0,n:1}],[/^BX-Series Droid Commando/,{u:'BX-SERIES DROID COMMANDOS',from:1}],
 [/^IG-100 MagnaGuard/,{u:'IG-100 MAGNAGUARD',from:0}],
 [/^Imperial Officer/,{up:'IMPERIAL OFFICER'}],[/^Stormtrooper, DLT-19/,{up:'DLT-19 STORMTROOPER'}],[/^Stormtrooper/,{u:'STORMTROOPERS',from:0}],
 [/^Death Trooper/,{u:'IMPERIAL DEATH TROOPERS',from:0}],[/^FX-9/,{up:'FX-9 MEDICAL DROID'}],
 [/^Imperial Special Forces, Captain/,{u:'IMPERIAL SPECIAL FORCES',from:0,n:1}],[/^Imperial Special Forces/,{u:'IMPERIAL SPECIAL FORCES',from:1}],
 [/^Scout Trooper, DLT-19x/,{up:'DLT-19X SNIPER'}],[/^Scout Trooper/,{u:'SCOUT TROOPERS',from:0}],[/^ID10/,{up:"IDEN'S ID10 SEEKER DROID"}],
 [/^Mandalorian Super Commando, Captain/,{u:'MANDALORIAN SUPER COMMANDOS',from:0,n:1}],[/^Mandalorian Super Commando, Gunslinger/,{up:'SUPER COMMANDO GUNSLINGER'}],
 [/^Mandalorian Super Commando, Marksman/,{up:'SUPER COMMANDO MARKSMAN'}],[/^Mandalorian Super Commando/,{u:'MANDALORIAN SUPER COMMANDOS',from:1}]];

export class SpecOps3D{
 constructor(cv,get){
  this.cv=cv;this.get=get;this.on=false;this.models=new Map();this.texs=new Map();this.q=[];this.busy=0;this.units=new Map();this.sprites=new Map();this.map=null;this.rot=new Map();
  const c=this.c3=document.createElement('canvas');c.style.cssText='position:absolute;pointer-events:none;border-radius:10px;z-index:1;display:none';
  cv.parentNode.style.position='relative';cv.parentNode.insertBefore(c,cv);cv.style.position='relative';cv.style.zIndex='2';
  const ua=navigator.userAgent||'',touch=('ontouchstart' in window)||navigator.maxTouchPoints>0;
  this.Q=(touch&&!(window.HQ&&window.HQ.on()))?{pr:2.5,sh:2048,an:8}:{pr:3,sh:4096,an:16};
  this.r=new THREE.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance',stencil:false});
  this.r.setClearColor(0x0b0e14);this.r.shadowMap.enabled=true;this.r.shadowMap.type=THREE.PCFSoftShadowMap;
  this.sc=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(42,1,0.5,400);
  this.sc.add(new THREE.HemisphereLight(0xeef2ff,0x50505a,1.05));
  const dl=new THREE.DirectionalLight(0xfff4e6,1.35);dl.position.set(-6,40,36);dl.target.position.set(W/2,0,H/2);this.sc.add(dl,dl.target);dl.castShadow=true;dl.shadow.mapSize.set(this.Q.sh,this.Q.sh);
  const sc=dl.shadow.camera;sc.left=-32;sc.right=32;sc.top=32;sc.bottom=-32;sc.near=1;sc.far=140;
  this.ctl=new OrbitControls(this.cam,cv);this.ctl.maxPolarAngle=1.5;this.ctl.minDistance=4;this.ctl.maxDistance=110;this.ctl.zoomSpeed=1.0;
  this.ctl.addEventListener('change',()=>this.req());
  this.rc=new THREE.Raycaster();this.dyn=new THREE.Group();this.sc.add(this.dyn);this.terrG=new THREE.Group();this.sc.add(this.terrG);this.tkey='';
  // suelo: el canvas 2D como textura
  this.gt=new THREE.CanvasTexture(cv);this.gt.colorSpace=THREE.SRGBColorSpace;this.gt.anisotropy=Math.min(this.Q.an,this.r.capabilities.getMaxAnisotropy());
  const gm=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:this.gt}));gm.rotation.x=-Math.PI/2;gm.position.set(W/2,0,H/2);this.sc.add(gm);
  const sp=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.ShadowMaterial({opacity:0.38}));sp.rotation.x=-Math.PI/2;sp.position.set(W/2,0.03,H/2);sp.receiveShadow=true;sp._sh=1;this.sc.add(sp);
  const fr=new THREE.Mesh(new THREE.PlaneGeometry(W+24,H+24),new THREE.MeshBasicMaterial({color:0x0b0e14}));fr.rotation.x=-Math.PI/2;fr.position.set(W/2,-0.05,H/2);this.sc.add(fr);
  this.ldr=new GLTFLoader();this.ldr.setMeshoptDecoder(MeshoptDecoder);this.tl=new THREE.TextureLoader();
  this.mapP=fetch(BASE+'map.json').then(r=>r.json()).then(m=>{this.map=m;this.sync()}).catch(()=>{this.map={u:{},up:{},m:{},t:{}}});
  this.ro=new ResizeObserver(()=>this.fit());this.ro.observe(cv);
  this.down=null;cv.addEventListener('pointerdown',e=>{this.down=[e.clientX,e.clientY]},true);
  this.fit();this.view('tilt');
 }
 // un toque tras arrastrar la cámara no cuenta como toque en el tablero
 dragged(e){return !!(this.on&&this.down&&Math.hypot(e.clientX-this.down[0],e.clientY-this.down[1])>8)}
 fit(){const cv=this.cv,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const c=this.c3;
  c.style.left=cv.offsetLeft+'px';c.style.top=cv.offsetTop+'px';c.style.width=w+'px';c.style.height=h+'px';
  this.r.setPixelRatio(Math.min(devicePixelRatio||1,this.Q.pr));this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.req()}
 view(n){this.vn=n;const t=this.ctl.target;t.set(W/2,0,H/2);const vf=this.cam.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*this.cam.aspect);
  const need=Math.max((W/2)/Math.tan(hf/2),(H/2)/Math.tan(vf/2))*1.08;const el=n==='top'?1.5:n==='side'?0.32:0.85;const d=n==='side'?(W/2)/Math.tan(hf/2)*1.05:need;
  this.cam.position.set(W/2,Math.sin(el)*d,H/2+Math.cos(el)*d);this.cam.lookAt(t);this.ctl.update();this.req()}
 zoomBy(f){const t=this.ctl.target,v=this.cam.position.clone().sub(t),d=Math.min(this.ctl.maxDistance,Math.max(this.ctl.minDistance,v.length()*f));v.setLength(d);this.cam.position.copy(t).add(v);this.cam.lookAt(t);this.ctl.update();this.req()}
 focus(x,y,dist){const t=this.ctl.target,v=this.cam.position.clone().sub(t).normalize();t.set(x,0,y);this.cam.position.copy(t).addScaledVector(v,dist||18);this.cam.lookAt(t);this.ctl.update();this.req()}
 req(){if(this._raf||!this.on)return;this._raf=requestAnimationFrame(()=>{this._raf=0;this.sc.traverse(o=>{if(o.isMesh&&!o._sh){o._sh=1;const m=o.material;if(!o.userData.noShadow&&!(m&&(m.transparent||m.isMeshBasicMaterial))){o.castShadow=true;o.receiveShadow=true}}});this.r.render(this.sc,this.cam)})}
 show(){this.on=true;this.cv.style.opacity='0';this.c3.style.display='';this.fit();this.sync()}
 hide(){this.on=false;this.c3.style.display='none';this.cv.style.opacity='1'}
 // toque -> coordenadas del motor: primero miniaturas (devuelve su centro), luego el suelo
 toWorld(px,py){const w=this.cv.clientWidth,h=this.cv.clientHeight;this.rc.setFromCamera(new THREE.Vector2(px/w*2-1,-(py/h*2-1)),this.cam);
  const objs=[];this.units.forEach(o=>objs.push(o.g));const hit=this.rc.intersectObjects(objs,true)[0];
  if(hit){let o=hit.object;while(o&&!o.userData.xy)o=o.parent;if(o)return o.userData.xy}
  const p=new THREE.Vector3();if(this.rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),p))return [p.x,p.z];return [-99,-99]}
 // ---- modelos
 specFor(u,S){const lab=u.label||u.name||'';const row=MAP.find(([re])=>re.test(lab));if(!row)return null;const sp=row[1];
  if(sp.up){const L=this.map.up[sp.up];return L&&L.length?[L[0]]:null}
  const L=this.map.u[sp.u];if(!L||!L.length)return null;const k=u.owner+'|'+lab;const n=this.rot.get(k)||[];if(!n.includes(u.id))n.push(u.id);this.rot.set(k,n);
  const i=n.indexOf(u.id);const j=sp.n?sp.from:Math.min(L.length-1,sp.from+i);return L[Math.min(j,L.length-1)]}
 loadModel(id){let p=this.models.get(id);if(p)return p;p=new Promise((ok,no)=>{this.q.push({id,ok,no});this.pump()});this.models.set(id,p);return p}
 pump(){while(this.busy<3&&this.q.length){const j=this.q.shift();this.busy++;
  R3(BASE+'g/'+j.id+'.glb').then(u=>this.ldr.loadAsync(u)).then(gl=>{const root=gl.scene,def=(this.map.t[j.id]||[])[0];
   root.traverse(o=>{if(o.isMesh){const ud=o.material.userData||{},h=ud.tex||def,c=ud.col;let mat;
    if(ud.glow)mat=new THREE.MeshBasicMaterial({color:c?new THREE.Color(c[0],c[1],c[2]):0xffffff,transparent:true,opacity:0.9});
    else mat=new THREE.MeshLambertMaterial({color:c?new THREE.Color(c[0],c[1],c[2]):h?0xffffff:0xc8d0c8});
    if(h)mat.map=this.tex(h);o.material=mat}});
   const bb=new THREE.Box3().setFromObject(root);root.userData.h=bb.max.y;j.ok(root)}).catch(e=>j.no(e)).finally(()=>{this.busy--;this.pump()})}}
 tex(h){let t=this.texs.get(h);if(!t){t=new THREE.Texture();const ok=im=>{t.image=im.image;t.needsUpdate=true;this.req();if(window.HQ&&window.HQ.on())window.HQ.get('t/'+h+'.jpg').then(u=>u&&this.tl.load(u,im2=>{try{t.dispose()}catch(e){}t.image=im2.image;t.needsUpdate=true;this.req()}))};R3(BASE+'t/'+h+'.jpg').then(u=>this.tl.load(u,ok,undefined,()=>{}));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(this.Q.an,this.r.capabilities.getMaxAnisotropy());this.texs.set(h,t)}return t}
 label(txt){let s=this.sprites.get(txt);if(!s){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.font='bold 40px system-ui';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle='#000';g.strokeText(txt,128,32);g.fillStyle='#fff';g.fillText(txt,128,32);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;s=new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true});this.sprites.set(txt,s)}return s}
 // ---- terreno: discos de cobertura bajos (no bloquean LOS en Spec-Ops)
 buildTerrain(S){const key=JSON.stringify(S.terrain||[]);if(key===this.tkey)return;this.tkey=key;this.terrG.clear();
  for(const t of S.terrain||[]){const heavy=t.cover==='heavy',h=heavy?0.7:0.35;const m=new THREE.Mesh(new THREE.CylinderGeometry(t.r,t.r*1.05,h,28),new THREE.MeshLambertMaterial({color:heavy?0x6a5a48:0x4a6a48,transparent:true,opacity:0.88}));m.position.set(t.x,h/2,t.y);this.terrG.add(m)}}
 // ---- sincronización con el estado
 sync(){if(!this.on)return;const S=this.get();if(!S||!S.units)return;if(!this.map){if(!this._mw){this._mw=1;this.mapP.then(()=>{this._mw=0;this.sync()})}}
  this.gt.needsUpdate=true;this.buildTerrain(S);const seen=new Set();
  for(const id in S.units){const u=S.units[id];if(u.dead||u.net||u.dep===true||u.x===undefined||u.x===null)continue;seen.add(id);let o=this.units.get(id);
   if(!o){const g=new THREE.Group(),mg=new THREE.Group();g.add(mg);o={g,mg,mid:null,model:null,lab:null,tried:false};this.units.set(id,o);this.dyn.add(g)}
   if(!o.tried&&this.map){o.tried=true;const ids=u.vehicle?null:this.specFor(u,S);
    if(ids){o.mid=ids[0];this.loadModel(ids[0]).then(root=>{if(this.units.get(id)!==o)return;const mm=root.clone(true);const of=(this.map.m[o.mid]||{}).o;if(of)mm.position.set(-of[0],-of[1],-of[2]);mm.userData.h=root.userData.h-(of?of[1]:0);o.model=mm;o.mg.add(mm);this.req()}).catch(()=>{})}
    else{ // sin miniatura en el mod (vehículos, unidades de misión): pilar con el color del bando
     const r=u.vehicle?1.6:0.5,h=u.vehicle?1.1:1.4;const m=new THREE.Mesh(u.vehicle?new THREE.BoxGeometry(r*2,h,r*3.2):new THREE.CylinderGeometry(r*0.8,r,h,14),new THREE.MeshLambertMaterial({color:u.vehicle?0x6a7a8a:COL[u.owner]}));m.position.y=h/2;m.userData.h=h;o.model=m;o.mg.add(m)}}
   o.g.userData.xy=[u.x,u.y];o.g.position.set(u.x,0,u.y);o.mg.rotation.y=-(u.face||0)-Math.PI/2;
   const b=((u.sup>0?'S'+u.sup+' ':'')+(u.w!==undefined&&u.max?u.w+'/'+u.max:'')+(u.acted||u.act?' ✓':'')).trim();
   if(b){if(!o.lab){o.lab=new THREE.Sprite(this.label(b));o.lab.scale.set(3.2,0.8,1);o.g.add(o.lab)}if(o.lk!==b){o.lab.material=this.label(b);o.lk=b}o.lab.position.y=((o.model&&o.model.userData.h)||2)+0.9;o.lab.visible=true}else if(o.lab)o.lab.visible=false}
  for(const [k,o] of this.units)if(!seen.has(k)){this.dyn.remove(o.g);this.units.delete(k)}
  this.req()}
 reset(){for(const [k,o] of this.units)this.dyn.remove(o.g);this.units.clear();this.rot.clear();this.tkey=''}
}
