// Peanas de las miniaturas: el mod de TTS pinta cada peana de un color arbitrario (rojo, amarillo, morado…)
// solo para distinguir unidades en la mesa virtual. En el juego real la peana es de piedra gris y, en los Rebeldes,
// con el borde rojo. prepBase() marca (una vez por modelo) los vértices de la peana; tintBase() (por miniatura clonada)
// reemplaza en el shader la textura de esa zona por piedra gris procedural + color de borde según la facción.
import * as THREE from '../vendor/three.module.js';
const RIM={REBEL:[1.55,0.17,0.14]};            // resto de facciones: peana gris neutra
const TOP=0.215;                              // grosor de la peana (unidades del modelo)
export function prepBase(root){
 root.updateMatrixWorld(true);
 const ms=[];root.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position&&o.geometry.attributes.normal)ms.push(o)});
 const v=new THREE.Vector3(),n=new THREE.Vector3(),pts=[];
 for(const m of ms){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);if(v.y<0.02)pts.push(v.x,v.z)}}
 if(pts.length<12)return false;
 let cx=0,cz=0;for(let i=0;i<pts.length;i+=2){cx+=pts[i];cz+=pts[i+1]}cx/=pts.length/2;cz/=pts.length/2;
 let R=0;for(let i=0;i<pts.length;i+=2)R=Math.max(R,Math.hypot(pts[i]-cx,pts[i+1]-cz));
 if(R<0.3)return false;
 for(const m of ms){const g=m.geometry;if(g.attributes.bz)continue;const p=g.attributes.position,nr=g.attributes.normal,nm=new THREE.Matrix3().getNormalMatrix(m.matrixWorld);
  const a=new Float32Array(p.count);let any=0;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);if(v.y>0.32)continue;n.fromBufferAttribute(nr,i).applyMatrix3(nm).normalize();const r=Math.hypot(v.x-cx,v.z-cz);
   if(v.y<=TOP&&r>0.8*R&&n.y<0.35){a[i]=2;any=1}else if((n.y>0.7&&v.y>0.03)||(v.y<=0.19&&n.y>-0.7)){a[i]=1;any=1}}
  g.setAttribute('bz',new THREE.BufferAttribute(a,1));m.userData.hasBase=any}
 return true}
export function tintBase(root,faction){
 const rim=RIM[faction]||[1,1,1];
 root.traverse(o=>{if(!o.isMesh||!o.userData.hasBase||!o.geometry.attributes.bz)return;const m=o.material;if(!m||!m.isMeshLambertMaterial)return;
  const mat=m.clone();mat.map=m.map;const u={value:new THREE.Vector3(rim[0],rim[1],rim[2])};
  mat.onBeforeCompile=sh=>{sh.uniforms.uRim=u;
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float bz;varying float vBz;varying vec3 vBp;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvBz=bz;vBp=position;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vBz;varying vec3 vBp;uniform vec3 uRim;\nfloat bh(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\nfloat bn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(bh(i),bh(i+vec3(1,0,0)),f.x),mix(bh(i+vec3(0,1,0)),bh(i+vec3(1,1,0)),f.x),f.y),mix(mix(bh(i+vec3(0,0,1)),bh(i+vec3(1,0,1)),f.x),mix(bh(i+vec3(0,1,1)),bh(i+vec3(1,1,1)),f.x),f.y),f.z);}')
    .replace('#include <map_fragment>','#include <map_fragment>\nif(vBz>0.5){float n=bn(vBp*26.)*.55+bn(vBp*71.)*.45;vec3 st=vec3(.30+.20*n);if(vBz>1.5)st*=uRim;diffuseColor.rgb=st;}')};
  mat.customProgramCacheKey=()=>'basefix1';mat.needsUpdate=true;o.material=mat})}

// Texturas del mod: las zonas UV sin pintar (capas, peanas, escudos…) vienen rellenas de amarillo/verde/rojo puros de
// "relleno". cleanTex() detecta esas manchas planas y grandes y las pasa a gris oscuro neutro; los detalles pequeños
// (ojos, luces) no se tocan. Devuelve un canvas (o la imagen original si no había nada que limpiar).
export function cleanTex(im){
 try{
  const w=im.width||im.naturalWidth,h=im.height||im.naturalHeight;if(!w||!h||w*h>16e6)return im;
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
  const d=x.getImageData(0,0,w,h),p=d.data,n=w*h,m=new Uint8Array(n);let hits=0;
  for(let i=0,j=0;i<n;i++,j+=4){const r=p[j],g=p[j+1],b=p[j+2];
   if((b<70&&r>205&&g>195)||(g>170&&r<80&&b<80)||(r>170&&g<70&&b<70)){m[i]=1;hits++}}
  if(hits<w*h*0.004)return im;
  const R=Math.max(4,Math.round(w/100)),W1=w+1,S=new Int32Array(W1*(h+1));
  for(let y=0;y<h;y++){let s=0;for(let xx=0;xx<w;xx++){s+=m[y*w+xx];S[(y+1)*W1+xx+1]=S[y*W1+xx+1]+s}}
  const box=(x0,y0,x1,y1)=>S[y1*W1+x1]-S[y0*W1+x1]-S[y1*W1+x0]+S[y0*W1+x0];
  const o=new Uint8Array(n);let cnt=0;
  for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){if(!m[y*w+xx])continue;const x0=Math.max(0,xx-R),x1=Math.min(w,xx+R+1),y0=Math.max(0,y-R),y1=Math.min(h,y+R+1);
   if(box(x0,y0,x1,y1)>=0.92*(x1-x0)*(y1-y0)){o[y*w+xx]=1;cnt++}}
  if(cnt<w*h*0.003)return im;
  const D=Math.max(4,Math.round(w/110)),o2=new Uint8Array(o);
  for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){if(!o[y*w+xx])continue;for(let dy=-D;dy<=D;dy++)for(let dx=-D;dx<=D;dx++){const X=xx+dx,Y=y+dy;if(X>=0&&Y>=0&&X<w&&Y<h)o2[Y*w+X]=1}}
  for(let i=0,j=0;i<n;i++,j+=4)if(o2[i]){const g=84+((i*2654435761>>>24)&7);p[j]=g;p[j+1]=g;p[j+2]=g+4}
  x.putImageData(d,0,0);return c}catch(e){return im}}
