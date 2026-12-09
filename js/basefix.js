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
