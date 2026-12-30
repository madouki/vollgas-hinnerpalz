// Die Bimmelbahn: Triebwagenzug mit Türen, Fensterreihen, Drehgestellen, Faltenbälgen, Fahrgästen und Laufschrift
import * as THREE from 'three';
import {Geo,canvas,tex} from './util.js';
const ROT=0xd8322c,DUNKEL=0xa3241f,CREME=0xf6eedb,GLAS=0x22323d,GRAU=0x9aa0a4,SCHW=0x23262a,GELB=0xf7c600;
const schrift=(t,w,h,bg,fg,f)=>{const[c,k]=canvas(w,h);if(bg){k.fillStyle=bg;k.fillRect(0,0,w,h)}k.fillStyle=fg;k.textAlign='center';k.textBaseline='middle';k.font=f;k.fillText(t,w/2,h/2+3);return tex(c,false)};
let S=null;const mats=()=>S||={name:new THREE.MeshStandardMaterial({map:schrift('BIMMELBAHN',1024,128,'','#fff6dc','900 italic 112px "Barlow Condensed",Impact,sans-serif'),transparent:true,roughness:.6}),
  ziel:new THREE.MeshBasicMaterial({map:schrift('KAISERSLEISE',512,72,'#14171a','#ffb52e','800 58px "Barlow Condensed",Arial,sans-serif'),toneMapped:false}),
  weiss:new THREE.MeshStandardMaterial({color:0xfff6dc,emissive:0xffe9b0,emissiveIntensity:1.6}),rot:new THREE.MeshStandardMaterial({color:0xff3a2a,emissive:0xff2010,emissiveIntensity:1.5})};
export function wagen(i,n,flat){const g=new Geo(),vorn=i===0?1:i===n-1?-1:0,L=15.4;
  // Rahmen, Kasten, Schürze und gewölbtes Dach
  g.box(0,.55,0,2.5,.35,L-.4,0,SCHW);g.box(0,.85,0,2.8,1.05,L,0,ROT);g.box(0,.85,0,2.84,.2,L+.02,0,DUNKEL);g.box(0,1.72,0,2.85,.13,L+.04,0,CREME);g.box(0,1.9,0,2.66,1.12,L-.16,0,GLAS);g.box(0,3.02,0,2.8,.3,L,0,ROT);g.box(0,3.3,0,2.62,.16,L-.1,0,GRAU);g.box(0,3.46,0,2.1,.13,L-.4,0,0xb4b9bc);g.box(0,3.59,0,1.3,.08,L-1,0,0xc3c8ca);
  // Fensterstege und Türen
  const tuer=[-4.2,4.2];for(const s of[-1,1]){for(let k=0;k<=8;k++){const z=-7+k*1.75;if(tuer.some(t=>Math.abs(t-z)<1))continue;g.box(s*1.36,1.88,z,.1,1.16,.2,0,ROT)}
    for(const t of tuer){g.box(s*1.4,.86,t,.08,2.2,1.75,0,CREME);for(const d of[-.42,.42])g.box(s*1.44,1.75,t+d,.05,1.05,.56,0,GLAS);g.box(s*1.45,.95,t,.03,2,.05,0,0xb9ae97);g.box(s*1.48,.62,t,.34,.1,1.7,0,GELB)}
    // Fahrgäste hinter den Scheiben
    for(let k=0;k<5;k++){const z=[-6.1,-2.4,-.7,1.1,6.1][k],h=[0xe8b48c,0xf0c8a0,0xc98a5c,0xf2d2b0,0xd9a074][(k+i*2)%5],c=[0x2f8f5b,0x3f6fd1,0xe08a1e,0x8a4fc0,0xf0ede6][(k*2+i)%5];if((k+i+(s>0))%3===0||(vorn&&z*vorn>5))continue;g.box(s*1.3,1.9,z,.09,.42,.62,0,c);g.ball(s*1.31,2.5,z,.21,h,1.1)}}
  // Drehgestelle, Räder, Puffer, Faltenbalg, Dachaufbauten
  for(const z of[-5,5]){g.box(0,.32,z,2.1,.34,3,0,0x33373b);for(const d of[-.95,.95])for(const s of[-1,1])g.beam([s*.98,.38,z+d],[s*1.12,.38,z+d],.38,0x4a4f54)}
  for(const e of[-1,1]){if(vorn!==e)g.box(0,.95,e*(L/2+.22),2.2,2.35,.5,0,0x2c2f33);for(const s of[-1,1])if(vorn===e)g.beam([s*.85,.95,e*L/2],[s*.85,.95,e*(L/2+.4)],.17,0x3a3e42)}
  g.box(0,3.62,2.4,1.5,.32,2.6,0,0x868c90);g.box(0,3.62,-3,1.2,.24,1.8,0,0x7b8185);
  const m=new THREE.Mesh(g.build(),flat);m.castShadow=true;const M=mats(),pl=(w,h,t,x,y,z,ry)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),t);q.position.set(x,y,z);q.rotation.y=ry;m.add(q);return q};
  for(const s of[-1,1])pl(4.6,.58,M.name,s*1.425,1.38,0,s*Math.PI/2);
  if(vorn){const e=vorn,z=e*L/2,k=new Geo();k.box(0,.7,z+e*.12,2.7,1.15,.34,0,ROT);k.box(0,.55,z+e*.3,2.5,.45,.2,0,GELB);k.box(0,1.86,z+e*.06,2.36,1.1,.2,0,GLAS);k.box(0,1.86,z+e*.1,.09,1.12,.2,0,ROT);for(const s of[-1,1])k.box(s*1.24,1.8,z+e*.06,.3,1.25,.22,0,ROT);k.box(0,2.98,z+e*.06,2.7,.42,.24,0,ROT);k.box(-.55,2.02,z+e*.14,.6,.05,.08,.3*e,0x111111);const f=new THREE.Mesh(k.build(),flat);f.castShadow=true;m.add(f);
    pl(1.9,.28,M.ziel,0,3.19,z+e*.2,e>0?0:Math.PI);const lam=new THREE.SphereGeometry(.15,10,8);m.userData.lampen=[];for(const[x,y]of[[-.95,1.4],[.95,1.4],[0,3.42]]){const l=new THREE.Mesh(lam,M.weiss);l.position.set(x,y,z+e*(y>3?.2:.32));l.scale.z=.6;m.add(l);m.userData.lampen.push(l)}m.userData.e=e}
  return m}
// Vorn weiß, hinten rot, je nach Fahrtrichtung
export const licht=(zug,d)=>{const M=mats();for(const w of zug)if(w.userData.e)for(const l of w.userData.lampen)l.material=w.userData.e===d?M.weiss:M.rot};
