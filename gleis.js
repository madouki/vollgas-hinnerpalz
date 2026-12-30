// Bahnübergänge mit Schienen in der Fahrbahn, Andreaskreuz und Schranke, dazu die Portale vom Burgtunnel
import * as THREE from 'three';
import {Geo,lerp,hyp,canvas,tex} from './util.js';
import {rail as R,roads,TYPES,TUNNEL as T,gleisY,H,addSolid} from './map.js';
export const SCHRANKEN=[];let rot=[];
const breit=q=>q.T||TYPES[q.type].w+(q.type==='b'?.6:0);
// Öffnungen im Gelände: der Bodenshader lässt dort alles unterhalb des Gewölbes weg, dahinter liegt die Röhre
export const MUND=[[T.a,-1],[T.b,1]].map(([i,d])=>{const p=R[i],o=R[i+d],yaw=Math.atan2(o.x-p.x,o.z-p.z);return{i,d,x:p.x,z:p.z,yaw,c:Math.cos(yaw),s:Math.sin(yaw),y:gleisY(i)}});
const BO=[[-2.9,-.4],[-2.9,1.6],[-2.9,3.3]];for(let k=0;k<=10;k++){const a=Math.PI-k/10*Math.PI;BO.push([Math.cos(a)*2.9,4.3+Math.sin(a)*2.2])}BO.push([2.9,3.3],[2.9,1.6],[2.9,-.4]);
const mix=(c,f,w=0)=>{const q=[c>>16,c>>8&255,c&255].map((v,i)=>Math.min(255,v*f+[255,190,110][i]*w)|0);return q[0]<<16|q[1]<<8|q[2]};
function tunnel({B,world}){
  // Röhre entlang der Trasse, innen gemauert, alle zwölf Meter eine Lampe
  const S=[];for(let u=T.a;u<=T.b;u+=.25){const i=Math.min(T.b-1,Math.floor(u)),t=u-i,p=R[i],q=R[i+1],e=R[i+2]||q,v=R[i-1]||p,g0=Math.atan2(q.x-v.x,q.z-v.z),g1=Math.atan2(e.x-p.x,e.z-p.z),w=g0+Math.atan2(Math.sin(g1-g0),Math.cos(g1-g0))*t;S.push({x:lerp(p.x,q.x,t),z:lerp(p.z,q.z,t),y:gleisY(u),c:Math.cos(w),s:Math.sin(w)})}
  const g=new Geo(),n=S.length-1,L=n*1.5,hell=k=>{const m=Math.min(k,n-k)*1.5,l=Math.abs(((k*1.5+6)%12)-6);return[.2+.62*Math.exp(-m/7),.3*Math.max(0,1-l/4.6)]},P=(q,a,h)=>[q.x+a*q.c,q.y+h,q.z-a*q.s];
  for(let k=0;k<n;k++){const A=S[k],C=S[k+1],[f,w]=hell(k);
    for(let j=0;j<BO.length-1;j++){const[a0,h0]=BO[j],[a1,h1]=BO[j+1],o=[0xb8705a,0xa9624d,0xc07a62,0xa35a47][(k*3+j*5+(k*j)%3)%4],r=k%4===0?.72:1,oben=Math.max(0,h0/6.5);g.quad(P(A,a0,h0),P(C,a0,h0),P(C,a1,h1),P(A,a1,h1),mix(o,f*r,w*(.35+oben*.5)));g.quad(P(A,a1,h1),P(C,a1,h1),P(C,a0,h0),P(A,a0,h0),mix(o,f*r,w*(.35+oben*.5)))}
    g.quad(P(A,-2.9,.02),P(C,-2.9,.02),P(C,2.9,.02),P(A,2.9,.02),mix(k%2?0x837a70:0x776f66,f,w*.25));g.quad(P(A,2.9,.02),P(C,2.9,.02),P(C,-2.9,.02),P(A,-2.9,.02),mix(k%2?0x837a70:0x776f66,f,w*.25));
    const M=[(A.x+C.x)/2,(A.y+C.y)/2,(A.z+C.z)/2],yw=Math.atan2(A.s,A.c);g.box(M[0],M[1]+.03,M[2],3,.07,.42,yw,mix(0x6d4a3a,f,w*.2));for(const q of[-1.24,1.24])g.box(M[0]+q*A.c,M[1]+.1,M[2]-q*A.s,.13,.1,1.56,yw,mix(0xe2e4e6,f*.95,w*.5));
    g.box(M[0]-2.72*A.c,M[1]+2.7,M[2]+2.72*A.s,.08,.08,1.56,yw,mix(0x2e3236,f,0));if(k%8===4)for(const q of[-1,1])g.box(M[0]+q*2.74*A.c,M[1]+3.5,M[2]-q*2.74*A.s,.18,.3,.55,yw,0xffdf9a)}
  const m=new THREE.Mesh(g.build(),new THREE.MeshBasicMaterial({vertexColors:true}));world.scene.add(m);world.tunnelIn=m;
  // Festes Gleisbett vor den Portalen: das Schotterband selbst schreibt keine Tiefe
  {const b=new Geo();for(const{i,d}of MUND)for(let k=0;k<12;k++){const Q=u=>{const j=Math.max(0,Math.min(R.length-2,Math.floor(u))),t=u-j,p=R[j],q=R[j+1],w=Math.atan2(q.x-p.x,q.z-p.z);return{x:lerp(p.x,q.x,t),z:lerp(p.z,q.z,t),y:gleisY(u),c:Math.cos(w),s:Math.sin(w)}};let A=Q(i+d*k*.25),C=Q(i+d*(k+1)*.25);if(d<0)[A,C]=[C,A];for(const[a0,h0,a1,h1]of[[-3.05,.03,3.05,.03],[3.05,.03,3.7,-1.6],[-3.7,-1.6,-3.05,.03]])b.quad(P(A,a1,h1),P(A,a0,h0),P(C,a0,h0),P(C,a1,h1),0x9c938a)}
    const m=new THREE.Mesh(b.build(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:2}));m.receiveShadow=true;m.renderOrder=-19.5;world.scene.add(m)}
  // Dämmerung: hauchdünne dunkle Schleier, hinter denen auch der Zug allmählich verschwindet
  const sh=new THREE.Shape(BO.map(([a,h])=>new THREE.Vector2(a,h))),sg=new THREE.ShapeGeometry(sh),sm=new THREE.MeshBasicMaterial({color:0x0b0706,transparent:true,opacity:.2,depthWrite:false,side:2});
  for(const e of[0,1])for(const t of[2,4,6.5,9,12,15.5,20,25]){const q=S[e?n-Math.round(t/1.5):Math.round(t/1.5)],h=new THREE.Mesh(sg,sm);h.position.set(q.x,q.y,q.z);h.rotation.y=Math.atan2(q.s,q.c);world.scene.add(h)}
  // Portale: Quader im Verband, Gewölbesteine mit Schlussstein, Gesims, Zinnen und gestaffelte Flügelmauern
  const[tc,tk]=canvas(768,128);tk.fillStyle='#efe2c4';tk.fillRect(0,0,768,128);tk.strokeStyle='#5a3a2c';tk.lineWidth=10;tk.strokeRect(9,9,750,110);tk.fillStyle='#3a241b';tk.textAlign='center';tk.textBaseline='middle';tk.font='800 82px "Barlow Condensed",Arial,sans-serif';tk.fillText('BURGTUNNEL',384,68);const tm=new THREE.MeshStandardMaterial({map:tex(tc,false),roughness:.8});
  for(const p of MUND){const{c,s,y,yaw}=p,g=B('flat',p.x,p.z),W=(a,h,b)=>[p.x+a*c+b*s,y+h,p.z-a*s+b*c],bx=(a,h,b,w,k,t,f)=>{const q=W(a,h,b);g.box(q[0],q[1],q[2],w,k,t,yaw,f)},ST=[0xb8674f,0xa95b45,0xc2745a,0xb06049,0x9f523e,0xbb7058],zu=(k,l)=>ST[Math.abs(k*7+l*13+(k*l)%5)%6];
    for(const q of[-1,1])bx(q*4.95,-1.5,0,4,9.6,1.7,0x8a4a38);bx(0,6.6,0,6,1.5,1.7,0x8a4a38);
    for(let r=0;r<12;r++){const h=-1.4+r*.8;for(let l=-6;l<=6;l++){const a=l*1.16+(r%2?.58:0);if(Math.abs(a)>6.5)continue;const mh=h+.4,in_=Math.abs(a)<(mh<4.3?3.55:mh<7?.45+3.05*Math.sqrt(Math.max(0,1-((mh-4.3)/2.75)**2)):0);if(in_)continue;bx(a,h+.02,.86+((r*5+l*3)%4)*.03,1.12,.76,.22,zu(r,l+9))}}
    for(const q of[-1,1])for(let r=0;r<6;r++)bx(q*3.2,-1+r*.9,.72,r%2?.78:.56,.86,.75,r%2?0xe0c3a2:0xd2b290);
    for(let k=0;k<11;k++){const w=(k+.5)/11*Math.PI,v0=k/11*Math.PI+.015,v1=(k+1)/11*Math.PI-.015,e=k===5?.35:0,q=(v,r,b)=>W(Math.cos(v)*(2.9+r),4.4+Math.sin(v)*(2.2+r),b),f=k%2?0xe0c3a2:0xd2b290,z=1.12+e*.5,A=q(v0,0,z),Bq=q(v0,.66+e,z),C=q(v1,.66+e,z),D=q(v1,0,z);g.quad(A,Bq,C,D,f);g.quad(q(v1,0,-.3),q(v0,0,-.3),A,D,0xa98a6c);g.quad(D,A,q(v0,0,-.3),q(v1,0,-.3),0xa98a6c);g.quad(Bq,q(v0,.66+e,.7),q(v1,.66+e,.7),C,0xc4a583)}
    bx(0,8.1,.15,13.6,.42,2.5,0xe0c3a2);bx(0,7.86,.25,13.2,.26,2.3,0xc2a07c);for(let k=-5;k<=5;k++)bx(k*1.22,8.52,.2,.74,.62,1.5,k%2?0xb06049:0xbb7058);
    for(const q of[-1,1])for(let k=0;k<4;k++){const h=8-k*1.75,b=-.7-k*.95;for(let r=0;r*.8<h;r++)for(const o of[-.62,.62])bx(q*(7.7+k*2.35)+o+(r%2?.12:-.12),-1.5+r*.8,b,1.16,.77,1.2+((r+k)%3)*.05,zu(r,k*3+(o>0)));bx(q*(7.7+k*2.35),-1.5+Math.ceil(h/.8)*.8,b,2.7,.28,1.6,0xe0c3a2)}
    for(const[a,h,r]of[[-6.1,8.4,.7],[-5.6,7.8,.55],[-6.4,7.3,.5],[-6.2,6.6,.4],[-5,8.6,.45],[6,8.5,.6],[6.3,7.8,.45],[8.2,6.6,.6],[8.8,6,.45]]){const q=W(a,h,1.05);g.ball(q[0],q[1],q[2],r,h>7?0x5fa045:0x6fb04e,.6,2)}
    const q=W(0,7.28,1.3),t=new THREE.Mesh(new THREE.PlaneGeometry(3.7,.62),tm);t.position.set(...W(0,7.42,1.34));t.rotation.y=yaw;world.scene.add(t);
    for(const e of[-1,1]){const l=W(e*4.6,4.6,1.1),v=W(e*4.6,4.4,1.7);g.beam(l,v,.06,0x23262a);const b=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),new THREE.MeshStandardMaterial({color:0xfff0c8,emissive:0xffd890,emissiveIntensity:.5}));b.position.set(...v);world.scene.add(b);world.emis?.push([b.material,.4,3])}
    for(const e of[-1,1])addSolid(p.x+c*e*4.9,p.z-s*e*4.9,3.9,2,yaw,8);addSolid(p.x-s*1.6,p.z-c*1.6,5.8,1,yaw,7)}
}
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
  tunnel({B,world});
  // Stützmauer am Hang hinter der Lackiererei
  {const x=119,z=698,g=B('flat',x,z);for(let i=0;i<9;i++){const u=x-16+i*4,h=Math.max(1.5,Math.min(7,H(u,z+3)+.7-.5));g.box(u,.4,z,4,h,1,0,i%2?0xa2978a:0x988d80);g.box(u,.4+h,z,4.1,.28,1.35,0,0xc4b9a8)}addSolid(x,z,36,1,0,5)}
}
export function schranken(dt,s,t,auf){for(const q of SCHRANKEN){const zu=!auf&&Math.abs(q.s-s)<210?1:0;q.zu+=Math.sign(zu-q.zu)*Math.min(Math.abs(zu-q.zu),dt*.55);for(const m of q.arme)m.rotation.z=lerp(1.35,0,q.zu*q.zu*(3-2*q.zu))}
  const a=!auf&&SCHRANKEN.some(q=>q.zu>.02),w=Math.floor(t*1.8)%2;rot.forEach((m,i)=>m.emissiveIntensity=a&&i===w?3:0)}
