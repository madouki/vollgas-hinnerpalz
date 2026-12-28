// Knappe Geräte (Xbox): alles kommt häppchenweise auf den Grafikchip, weit Entferntes wird wieder abgeräumt
import * as THREE from 'three';
import {karg} from './speicher.js';
const zu=new Set(),gG=new Set(),gM=new Set(),gT=new Set(),fr=new THREE.Frustum(),pm=new THREE.Matrix4(),v=new THREE.Vector3(),KARTEN=['map','emissiveMap','alphaMap','roughnessMap','bumpMap','normalMap'];
let sc,ren,ruhe=0,mb=0;export const torStand=()=>({zu:zu.size,mb:Math.round(mb/1e6),shader:gM.size});
const gb=g=>{let b=g.index?g.index.count*g.index.array?.BYTES_PER_ELEMENT||0:0;for(const k in g.attributes){const a=g.attributes[k];b+=a.count*a.itemSize*(a.array?.BYTES_PER_ELEMENT||4)}return b};
const tb=t=>{const i=t.image;return i?.width?i.width*i.height*5.3:0};
const mats=o=>Array.isArray(o.material)?o.material:o.material?[o.material]:[];
export function initTor(scene,renderer){sc=scene;ren=renderer;scene.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine){o.layers.mask=0;zu.add(o)}})}
const da=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
// Ein Häppchen freigeben: höchstens zwei neue Farbprogramme und menge MB. Liefert, wie viel im Blickfeld noch wartet
export function torSchritt(cam,menge=2){if(!sc||!zu.size)return 0;if(ruhe>0){ruhe--;return 0}
  cam.updateMatrixWorld();fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const L=[];
  for(const o of zu){if(!o.geometry||!da(o))continue;if(o.isInstancedMesh&&!o.count)continue;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();v.copy(o.isInstancedMesh&&o.boundingSphere?o.boundingSphere.center:g.boundingSphere.center).applyMatrix4(o.matrixWorld);if(o.frustumCulled&&!fr.intersectsObject(o))continue;L.push([v.distanceToSquared(cam.position)-(o.renderOrder<-9?1e9:0),o])}
  if(!L.length){ruhe=6;return 0}L.sort((a,b)=>a[0]-b[0]);let b=menge*1e6,n=2,k=0;
  for(const[,o]of L){let c=0,s=0;const M=mats(o);if(!gG.has(o.geometry))c+=gb(o.geometry);for(const m of M){if(!gM.has(m.customProgramCacheKey()+m.type+m.side+!!m.map+m.vertexColors+(o.isInstancedMesh?1:0)))s++;for(const q of KARTEN){const t=m[q];if(t&&!gT.has(t.source))c+=tb(t)}}
    if(k&&(c>b||s>n))continue;b-=c;n-=s;mb+=c;k++;gG.add(o.geometry);for(const m of M){gM.add(m.customProgramCacheKey()+m.type+m.side+!!m.map+m.vertexColors+(o.isInstancedMesh?1:0));for(const q of KARTEN)if(m[q])gT.add(m[q].source)}o.layers.mask=1;zu.delete(o);if(b<=0||n<0)break}
  return L.length-k}
// Kacheln weit hinter der Sichtgrenze vom Chip nehmen; die Zahlen bleiben im Hauptspeicher und kommen bei Bedarf wieder
export function torRaus(chunks,x,z){if(!sc)return;for(const m of chunks){if(m.visible||zu.has(m)||!gG.has(m.geometry))continue;const u=m.userData;if(Math.hypot(u.x-x,u.z-z)-u.r<(karg.stufe>1?420:640))continue;mb-=gb(m.geometry);gG.delete(m.geometry);m.geometry.dispose();m.layers.mask=0;zu.add(m)}}
// Große Bilder vor dem Hochladen verkleinern
export function kleiner(scene){const S=new Set();let v0=0,n0=0;scene.traverse(o=>{for(const m of mats(o))for(const q of KARTEN){const t=m[q];if(!t||S.has(t.source))continue;S.add(t.source);const c=t.source.data;if(!(c instanceof HTMLCanvasElement)||t.isDataTexture)continue;const l=Math.max(c.width,c.height);v0+=c.width*c.height;if(l<1024||c.immer){n0+=c.width*c.height;continue}const f=karg.stufe>1&&l>=2048?.25:.5,n=document.createElement('canvas');n.width=Math.max(1,c.width*f|0);n.height=Math.max(1,c.height*f|0);const g=n.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,n.width,n.height);n0+=n.width*n.height;t.source.data=n;t.source.needsUpdate=true;if(!c.behalten)c.width=c.height=1}});return[v0*4/1e6|0,n0*4/1e6|0]}
