// Galería de miniaturas 3D: revisa cómo se renderiza cada unidad (y mejora) y señala las que no tienen modelo.
// Carga diferida desde el botón «Galería 3D» del menú principal. Usa los mismos modelos/texturas que la vista 3D (paquetes, HQ si está instalado).
import * as THREE from '../vendor/three.module.js';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {MeshoptDecoder} from '../vendor/meshopt_decoder.module.js';
import {prepBase,tintBase,cleanTex} from './basefix.js';
const BASE='models3d/',R3=u=>window.PK3?window.PK3(u):Promise.resolve(u);
let ST=null;
const el=(t,css,txt)=>{const e=document.createElement(t);if(css)e.style.cssText=css;if(txt!==undefined)e.textContent=txt;return e};
export async function openGallery(D){
 if(ST){ST.root.style.display='flex';return}
 const M=await (await fetch(BASE+'map.json')).json();
 const ldr=new GLTFLoader();ldr.setMeshoptDecoder(MeshoptDecoder);const tl=new THREE.TextureLoader();
 const models=new Map(),texs=new Map();
 const loadImg=u=>new Promise((ok,no)=>tl.load(u,ok,undefined,no));
 async function tex(h){let p=texs.get(h);if(p)return p;
  p=(async()=>{const t=new THREE.Texture();t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;let done=false;
   if(window.HQ&&window.HQ.on()){const u=await window.HQ.get('t/'+h+'.jpg');if(u){try{t.image=cleanTex((await loadImg(u)).image);done=true}catch(e){}}}
   if(!done){try{t.image=cleanTex((await loadImg(await R3(BASE+'t/'+h+'.jpg'))).image)}catch(e){return null}}
   t.needsUpdate=true;return t})();texs.set(h,p);return p}
 function model(id){let p=models.get(id);if(p)return p;
  p=(async()=>{const gl=await ldr.loadAsync(await R3(BASE+'g/'+id+'.glb')),root=gl.scene,def=(M.t[id]||[])[0],jobs=[];
   root.traverse(o=>{if(!o.isMesh)return;const ud=o.material.userData||{},h=ud.tex||def,c=ud.col;let mat;
    if(ud.glow)mat=new THREE.MeshBasicMaterial({color:c?new THREE.Color(c[0],c[1],c[2]):0xffffff,transparent:true,opacity:0.9});
    else mat=new THREE.MeshLambertMaterial({color:c?new THREE.Color(c[0],c[1],c[2]):h?0xffffff:0xc8d0c8});
    if(h){jobs.push(tex(h).then(t=>{if(t){mat.map=t;mat.needsUpdate=true}}));if(String(id).startsWith('S_')){mat.color.multiplyScalar(5.5);mat.emissive=new THREE.Color(0x242424)}}
    o.material=mat});
   await Promise.all(jobs);try{prepBase(root)}catch(e){}return root})();models.set(id,p);return p}
 const lights=s=>{s.add(new THREE.HemisphereLight(0xeef2ff,0x50505a,1.15));const d=new THREE.DirectionalLight(0xfff4e6,1.5);d.position.set(3,6,4);s.add(d)};
 function frame(cam,root,id,ctl){const m=M.m[id]||{h:1.6,w:1.2,o:[0,0,0]},of=m.o||[0,0,0];root.position.set(-of[0],-of[1],-of[2]);const bb=new THREE.Box3().setFromObject(root),sz=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3());
  const r=Math.max(sz.x,sz.y,sz.z,0.6)*0.5,d=r/Math.tan(cam.fov*Math.PI/360)*1.35;cam.position.set(c.x+d*0.55,c.y+d*0.35,c.z+d*0.78);cam.lookAt(c);if(ctl){ctl.target.copy(c);ctl.update()}}
 // render de miniaturas
 const S=288,cv=el('canvas');cv.width=cv.height=S;
 const rd=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});rd.setSize(S,S,false);rd.setClearColor(0x141a26,1);
 const sc=new THREE.Scene();lights(sc);const cam=new THREE.PerspectiveCamera(32,1,0.05,100);
 let chain=Promise.resolve();
 const thumb=(id,fac)=>chain=chain.then(async()=>{const root=(await model(id)).clone(true);tintBase(root,fac);sc.add(root);frame(cam,root,id);rd.render(sc,cam);const u=cv.toDataURL('image/jpeg',0.88);sc.remove(root);return u}).catch(e=>{throw e});
 // interfaz
 const root=el('div','position:fixed;inset:0;z-index:9999;background:#0b0e14;color:#e8ecf4;display:flex;flex-direction:column;font:14px system-ui');
 const hd=el('div','display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;border-bottom:1px solid #243;background:#101624');
 const tt=el('b','font-size:16px','🗿 Galería 3D');const q=el('input','flex:1;min-width:120px;padding:6px 8px;border-radius:8px;border:1px solid #345;background:#0b1220;color:#fff');q.placeholder='Buscar unidad…';
 const fs=el('select','padding:6px;border-radius:8px;background:#0b1220;color:#fff;border:1px solid #345');
 const mode=el('select','padding:6px;border-radius:8px;background:#0b1220;color:#fff;border:1px solid #345');[['u','Unidades'],['up','Mejoras'],['bad','Sin modelo']].forEach(a=>{const o=el('option',null,a[1]);o.value=a[0];mode.append(o)});
 const cnt=el('span','opacity:.8;font-size:12px');const x=el('button','padding:6px 12px;border-radius:8px;border:0;background:#c33;color:#fff;font-size:16px','✕');
 hd.append(tt,q,fs,mode,cnt,x);
 const grid=el('div','flex:1;overflow:auto;padding:10px;display:grid;grid-template-columns:repeat(auto-fill,150px);justify-content:center;gap:8px;align-content:start;grid-auto-rows:max-content;-webkit-overflow-scrolling:touch');
 root.append(hd,grid);document.body.append(root);
 ST={root};x.onclick=()=>{root.style.display='none'};
 const items=[];
 for(const k in D.units){const d=D.units[k],ids=(M.u[d.key]||[])[0];items.push({t:'u',name:d.name+(d.title?' · '+d.title:''),fac:d.faction,mid:ids&&ids[0],sub:d.type})}
 for(const k in D.upgrades){const d=D.upgrades[k],nm=(d.name||'').toUpperCase();let ids=null;for(const c of [nm,nm.replace(/\s*\([^)]*\)\s*$/,''),nm.split(',')[0].trim()])if(M.up[c]){ids=M.up[c];break}
  if(ids&&ids.length)items.push({t:'up',name:d.name,fac:'',mid:ids[0],sub:d.type||''})}
 const facs=[...new Set(items.filter(i=>i.t==='u').map(i=>i.fac))].sort();const o0=el('option',null,'Todas las facciones');o0.value='';fs.append(o0);facs.forEach(f=>{const o=el('option',null,f);o.value=f;fs.append(o)});
 // el 'bad' lista unidades sin modelo
 const io=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;const c=e.target;io.unobserve(c);const it=c._it;if(!it.mid)return;thumb(it.mid,it.fac).then(u=>{c._img.src=u;c._img.style.display='block';c._ph.style.display='none';it.ok=true}).catch(()=>{c._ph.textContent='⚠ error al renderizar';c._ph.style.color='#f88';it.err=true})})},{root:grid,rootMargin:'200px'});
 function modal(it){const m=el('div','position:fixed;inset:0;z-index:10000;background:rgba(5,8,14,.96);display:flex;flex-direction:column;align-items:center');const c=el('canvas','flex:1;width:100%;min-height:0;touch-action:none');const cap=el('div','padding:8px;text-align:center',it.name);const b=el('button','position:absolute;top:calc(10px + env(safe-area-inset-top));right:10px;padding:8px 14px;border:0;border-radius:8px;background:#c33;color:#fff;font-size:18px','✕');m.append(c,cap,b);document.body.append(m);
  const r=new THREE.WebGLRenderer({canvas:c,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio||1,3));r.setClearColor(0x141a26);const s=new THREE.Scene();lights(s);const cm=new THREE.PerspectiveCamera(36,1,0.05,100);const ctl=new OrbitControls(cm,c);ctl.enableDamping=true;ctl.autoRotate=true;ctl.autoRotateSpeed=2;
  const fit=()=>{const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cm.aspect=w/h;cm.updateProjectionMatrix()};let on=true;
  model(it.mid).then(rt=>{const g=rt.clone(true);tintBase(g,it.fac);s.add(g);fit();frame(cm,g,it.mid,ctl)});
  const loop=()=>{if(!on)return;ctl.update();fit();r.render(s,cm);requestAnimationFrame(loop)};loop();
  b.onclick=()=>{on=false;ctl.dispose();r.dispose();m.remove()}}
 function build(){io.disconnect();grid.innerHTML='';const t=q.value.trim().toLowerCase(),f=fs.value,md=mode.value;let n=0,ok=0,bad=0;
  for(const it of items){if(md==='up'&&it.t!=='up')continue;if((md==='u'||md==='bad')&&it.t!=='u')continue;if(md==='bad'&&it.mid)continue;if(f&&it.t==='u'&&it.fac!==f)continue;if(t&&!it.name.toLowerCase().includes(t))continue;n++;
   const c=el('div','height:215px;background:#141a26;border-radius:10px;overflow:hidden;border:1px solid '+(it.mid?'#243049':'#a33')+';cursor:'+(it.mid?'pointer':'default'));
   const box=el('div','position:relative;width:150px;height:150px;background:#0f1520');const img=el('img','display:none;position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;margin:0;max-width:none');const ph=el('div','position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;font-size:12px;opacity:.7;padding:6px;text-align:center;box-sizing:border-box',it.mid?'Renderizando…':'⚠ Sin modelo 3D');if(!it.mid)ph.style.color='#f88';
   box.append(img,ph);c.append(box,el('div','padding:5px 6px;font-size:12px;line-height:1.2',it.name),el('div','padding:0 6px 6px;font-size:10px;opacity:.6',it.sub||''));c._it=it;c._img=img;c._ph=ph;
   if(it.mid){c.onclick=()=>modal(it);io.observe(c)}else bad++;grid.append(c)}
  cnt.textContent=n+' mostradas'+(bad?' · '+bad+' sin modelo':'')};
 [q,fs,mode].forEach(e=>e.addEventListener('input',build));build();
 ST.items=items;ST.build=build;
}
