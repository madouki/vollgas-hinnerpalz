// Umfahrbares Zeug am Straßenrand: Mülltonnen, Blumenkübel, Hütchen, Schatzkisten
import * as THREE from 'three';
import {Geo,rng,hyp,lerp,Hash} from './util.js';
import {H,edges,along,roadDist,inSolid} from './map.js';
const list=[],hash=new Hash(16),act=new Set();let ms;const O=new THREE.Object3D();
const setM=p=>{O.position.set(p.x,p.y,p.z);O.rotation.set(p.rx||0,p.yaw,p.rz||0);O.updateMatrix();ms[p.k].setMatrixAt(p.i,O.matrix);ms[p.k].instanceMatrix.needsUpdate=true};
export function initProps(scene,mat){const r=rng(616),g=[0,1,2,3].map(()=>new Geo()),n=[0,0,0,0];
  g[0].box(0,.08,0,.62,.95,.66,0,0x3f6b46,0,1,true,1.1);g[0].box(0,1.02,.02,.74,.09,.78,0,0xf7c600);g[0].box(0,.95,-.4,.6,.07,.1,0,0x222222);for(const q of[-1,1])g[0].ball(q*.28,.1,-.3,.1,0x1c1c1c);
  g[1].cyl(0,0,0,.42,.56,.55,10,0xb5604a);g[1].cyl(0,.5,0,.6,.6,.1,10,0x9d4f3d);g[1].ball(0,.75,0,.46,0x4f8a3a,.7);[0xe0355a,0xf7c600,0xffffff,0xe0355a,0xf2a0b6].forEach((c,i)=>g[1].ball(Math.cos(i*1.26)*.33,.95,Math.sin(i*1.26)*.33,.12,c,1,0));
  g[2].box(0,0,0,.52,.06,.52,0,0x222222);g[2].cyl(0,.05,0,.2,.13,.33,10,0xf0641e);g[2].cyl(0,.38,0,.13,.09,.18,10,0xffffff);g[2].cyl(0,.56,0,.09,.03,.2,10,0xf0641e);
  g[3].box(0,0,0,.95,.6,.66,0,0x8a5a2e);g[3].box(0,.6,0,1,.16,.72,0,0x6d4522);for(const q of[-.3,.3])g[3].box(q,-.01,0,.09,.8,.74,0,0xf7c600);g[3].box(0,.46,.35,.18,.2,.06,0,0xf7c600);
  const add=(x,z,k,yaw)=>{if(inSolid(x,z,H(x,z)+.3))return;const p={x,z,hx:x,hz:z,hy:yaw,yaw,k,i:n[k]++,y:H(x,z)+(roadDist(x,z)<.5?.13:.02),t:0};list.push(p);hash.add(p,x,z,1)};
  for(const e of edges){if(e.type==='bab'||e.osm&&e.len<30)continue;const c=e.type==='city'||e.type==='fuzo';for(let s=24;s<e.len-14;s+=e.osm?16+r()*30:c?9+r()*16:60+r()*90){const q=r()<.5?1:-1,k=r()<.07?3:c?r()<.62?0:r()<.7?1:2:2,m=c&&k===0?1+(r()*3|0):1;for(let i=0;i<m;i++){const p=along(e,s+i*.95,q*(e.T?e.T/2-.55:e.w/2+(c?1.5:.9)),1);add(p.x,p.z,k,p.yaw+(q>0?-1.57:1.57))}}}
  ms=g.map((q,k)=>{const m=new THREE.InstancedMesh(q.build(),mat,n[k]);m.castShadow=true;m.frustumCulled=false;scene.add(m);return m});list.forEach(setM)}
export const propList=list;
export function propStep(dt,G,P,cb){for(const c of G.cars){const v=hyp(c.vx,c.vz);if(v<1.5||c.s.fly||c.mode==='traffic'||hyp(c.x-P.x,c.z-P.z)>120)continue;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);for(const p of hash.at(c.x+s*c.s.l*.4,c.z+k*c.s.l*.4).concat(hash.at(c.x-s*c.s.l*.4,c.z-k*c.s.l*.4))){if(p.t)continue;const dx=p.x-c.x,dz=p.z-c.z;if(Math.abs(dx*s+dz*k)<c.s.l/2+.4&&Math.abs(dx*k-dz*s)<c.s.w/2+.35){p.t=.001;p.vx=c.vx*1.15+(Math.random()-.5)*7;p.vz=c.vz*1.15+(Math.random()-.5)*7;p.vy=5+v*.22+Math.random()*3;p.sx=(Math.random()-.5)*22;p.sz=(Math.random()-.5)*22;p.rx=p.rz=0;act.add(p);if(c===P.car){c.vx*=.985;c.vz*=.985;cb(p,v)}}}}
  for(const p of act){p.t+=dt;if(p.t<9){if(!p.still){p.vy-=20*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.rx+=p.sx*dt;p.rz+=p.sz*dt;const g=H(p.x,p.z)+.2;if(p.y<g){p.y=g;p.vy=Math.abs(p.vy)*.42;p.vx*=.6;p.vz*=.6;p.sx*=.5;p.sz*=.5;if(p.vy<1.2)p.still=1}setM(p)}}else if(p.t>45&&hyp(p.hx-P.x,p.hz-P.z)>70){Object.assign(p,{x:p.hx,z:p.hz,yaw:p.hy,rx:0,rz:0,t:0,still:0});p.y=H(p.x,p.z)+.13;act.delete(p);setM(p)}else if(p.t<9.1){p.y=-50;setM(p)}}}
