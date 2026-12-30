// Bahnübergänge mit Schienen in der Fahrbahn, Andreaskreuz und Schranke, dazu die Portale vom Burgtunnel
import * as THREE from 'three';
import {Geo,lerp,hyp} from './util.js';
import {rail as R,roads,TYPES,TUNNEL as T,gleisY,H,addSolid} from './map.js';
export const SCHRANKEN=[];let rot=[];
const breit=q=>q.T||TYPES[q.type].w+(q.type==='b'?.6:0);
export function gleisbau({B,world}){
  // Schnittpunkte Gleis und Straße
  const X=[];for(let i=0;i<R.length-1;i++){if(i>=T.a&&i<=T.b)continue;const a=R[i],b=R[i+1],ux=b.x-a.x,uz=b.z-a.z;for(const q of roads){if(q.type==='bab')continue;for(let j=0;j<q.pts.length-1;j++){const c=q.pts[j],d=q.pts[j+1];if(Math.abs(c.x-a.x)>60&&Math.abs(d.x-a.x)>60)continue;const vx=d.x-c.x,vz=d.z-c.z,D=ux*vz-uz*vx;if(Math.abs(D)<1e-6)continue;const t=((c.x-a.x)*vz-(c.z-a.z)*vx)/D,w=((c.x-a.x)*uz-(c.z-a.z)*ux)/D;if(t<0||t>=1||w<0||w>1)continue;const x=a.x+ux*t,z=a.z+uz*t;if(X.some(e=>hyp(e.x-x,e.z-z)<9))continue;X.push({x,z,s:i+t,g:Math.atan2(ux,uz),y:Math.atan2(vx,vz),b:breit(q)})}}}
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6});rot=[0,1].map(()=>new THREE.MeshStandardMaterial({color:0x5a1010,emissive:0xff2010,emissiveIntensity:0,roughness:.4}));
  for(const e of X){const sn=Math.max(.3,Math.abs(Math.sin(e.g-e.y))),L=Math.min(24,(e.b/2+1)/sn+2.4),gx=Math.sin(e.g),gz=Math.cos(e.g),g=B('flat',e.x,e.z),V=(l,o,h)=>{const x=e.x+gx*l+gz*o,z=e.z+gz*l-gx*o;return[x,H(x,z)+h,z]},n=Math.ceil(L*2);
    for(let i=0;i<n;i++){const u=-L+i*2*L/n,v=u+2*L/n,F=(o0,o1,h,c)=>g.quad(V(u,o1,h),V(u,o0,h),V(v,o0,h),V(v,o1,h),c),k=i%2;for(const[p,q]of[[-2.1,-1.38],[-1.1,0],[0,1.1],[1.38,2.1]])F(p,q,.21,k?0x5d5a55:0x55524d);for(const o of[-1.24,1.24]){F(o-.14,o+.14,.2,0x2c2b2a);F(o-.06,o+.06,.25,0xd4d8da)}}
    const sx=Math.sin(e.y),sz=Math.cos(e.y),halt=3.4/sn+1.6,S={x:e.x,z:e.z,s:e.s*6,halt:halt+.8,zu:0,arme:[]};
    for(const q of[-1,1]){const o=e.b/2+1.1,P=(l,s)=>[e.x-sx*q*l+(-sz)*q*s,e.z-sz*q*l+sx*q*s],[px,pz]=P(halt,o),y=H(px,pz),ang=e.y+(q>0?Math.PI:0),c=Math.cos(ang),s=Math.sin(ang),f=B('flat',px,pz),W=(a,h,b)=>[px+a*c+b*s,y+h,pz-a*s+b*c];
      f.box(px,y-.4,pz,.55,1.5,.55,ang,0xd9dcdc);f.cyl(px,y+1,pz,.07,.07,2.7,8,0xc9cdce);for(const d of[-1,1]){f.beam(W(-.62,3.15-.38*d,.1),W(.62,3.15+.38*d,.1),.1,0xfafafa);f.beam(W(-.62,3.15-.38*d,.12),W(-.36,3.15-.22*d,.12),.105,0xd22a1e);f.beam(W(.36,3.15+.22*d,.12),W(.62,3.15+.38*d,.12),.105,0xd22a1e)}
      f.box(...W(0,2.05,.1),.95,.42,.12,ang,0x1d1f21);[-.24,.24].forEach((a,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8),rot[i]);m.position.set(...W(a,2.26,.18));world.scene.add(m)});
      // Haltelinie auf der rechten Spur
      for(let i=0;i<6;i++){const a=(t,l)=>{const[x,z]=P(l,.25+t*(e.b/2-.5));return[x,H(x,z)+.2,z]};f.quad(a(i/6,halt+1.3),a((i+1)/6,halt+1.3),a((i+1)/6,halt+.9),a(i/6,halt+.9),0xf4f4f0);f.quad(a(i/6,halt+.9),a((i+1)/6,halt+.9),a((i+1)/6,halt+1.3),a(i/6,halt+1.3),0xf4f4f0)}
      const G=new Geo(),l=e.b/2+.7;for(let i=0;i<8;i++)G.box((i+.5)*l/8,-.06,0,l/8,.13,.09,0,i%2?0xfafafa:0xd22a1e);G.box(-.45,-.16,0,.8,.34,.2,0,0x4a4e50);const m=new THREE.Mesh(G.build(),mat);m.castShadow=true;
      // Der Arm zeigt vom Pfosten zur Straßenmitte
      const[mx,mz]=P(halt,0);m.position.set(px,y+1.05,pz);m.rotation.order='YXZ';m.rotation.y=Math.atan2(-(mz-pz),mx-px);m.rotation.z=1.35;world.scene.add(m);S.arme.push(m);addSolid(px,pz,.5,.5,ang,3)}
    SCHRANKEN.push(S)}
  // Tunnelportale aus Bruchstein mit Flügelmauern
  for(const[i,d]of[[T.a,-1],[T.b,1]]){const p=R[i],o=R[i+d],yaw=Math.atan2(o.x-p.x,o.z-p.z),c=Math.cos(yaw),s=Math.sin(yaw),y=gleisY(i),g=B('flat',p.x,p.z),W=(a,h,b)=>[p.x+a*c+b*s,y+h,p.z-a*s+b*c],bx=(a,h,b,w,k,t,f)=>{const q=W(a,h,b);g.box(q[0],q[1],q[2],w,k,t,yaw,f)};
    for(const q of[-1,1]){bx(q*4.6,-1.5,0,3.4,9.5,2,0xb0604a);for(let k=0;k<4;k++)bx(q*(7.4+k*2.2),-1.5,-.8-k*.9,2.6,8.4-k*1.7,1.4,k%2?0xa85a45:0xb26650);bx(q*3.1,-1,.35,.6,5.6,2.2,0xd9b79a)}
    for(let k=0;k<9;k++){const u=k/8*Math.PI,v=(k+1)/8*Math.PI;if(k<8){const A=W(Math.cos(u)*3.1,4.4+Math.sin(u)*2.2,.5),C=W(Math.cos(v)*3.1,4.4+Math.sin(v)*2.2,.5);g.beam(A,C,.38,0xd9b79a)}}
    bx(0,6.5,0,6,1.5,2,0xb0604a);for(const q of[-1,1]){bx(q*2.7,5.4,0,.8,1.2,2,0xb0604a);bx(q*1.9,6,0,1,.6,2,0xb0604a)}bx(0,8,0,13.4,.6,2.5,0xd9b79a);bx(0,-.5,.75,6,7.1,.2,0x0b0a0a);for(const q of[-1,1])bx(q*3,-.5,-1.2,.2,6.6,2.4,0x171412);bx(0,.05,-1.1,6,.03,2.2,0x3b332d);
    const[u,v]=[p.x,p.z];for(const q of[-1,1])addSolid(u+c*q*4.7,v-s*q*4.7,3.4,2,yaw,8)}
  // Stützmauer am Hang hinter der Lackiererei
  {const x=119,z=698,g=B('flat',x,z);for(let i=0;i<9;i++){const u=x-16+i*4,h=Math.max(1.5,Math.min(7,H(u,z+3)+.7-.5));g.box(u,.4,z,4,h,1,0,i%2?0xa2978a:0x988d80);g.box(u,.4+h,z,4.1,.28,1.35,0,0xc4b9a8)}addSolid(x,z,36,1,0,5)}
}
export function schranken(dt,s,t,auf){for(const q of SCHRANKEN){const zu=!auf&&Math.abs(q.s-s)<210?1:0;q.zu+=Math.sign(zu-q.zu)*Math.min(Math.abs(zu-q.zu),dt*.55);for(const m of q.arme)m.rotation.z=lerp(1.35,0,q.zu*q.zu*(3-2*q.zu))}
  const a=!auf&&SCHRANKEN.some(q=>q.zu>.02),w=Math.floor(t*1.8)%2;rot.forEach((m,i)=>m.emissiveIntensity=a&&i===w?3:0)}
