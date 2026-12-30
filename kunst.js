// Eigene Skulpturen der Spielwelt: fünfzehn Fische mit Charakter, der Gockelbrunnen und die große Funzel
import * as THREE from 'three';
const ort=(x,y,z,an,k=1)=>{const c=Math.cos(an),s=Math.sin(an);return(a,b,o=0)=>[x+(c*a+s*o)*k,y+b*k,z+(-s*a+c*o)*k]};
const WEISS=0xfcfaf5,SCHWARZ=0x17191b,HOLZ=0x8a5a3a,GOLD=0xf2b81f;
// Name, Rücken, Bauch, Flossen, Muster, Beiwerk
export const FISCHE=[
 ['Karpfe-Karl',0xe0703a,0xffe2b0,0xc4452f,0,'koch'],['Hecht-Herbert',0x3f7f5a,0xe6f0c8,0x2a5a40,1,'zylinder'],['Forelle-Frieda',0xe88aa8,0xfff0ea,0xc05a80,2,'stroh'],
 ['Schorle-Stör',0x5a7fa8,0xe8eef4,0x35567a,0,'schorle'],['Zander-Zenzi',0x8a62b4,0xf0e4fa,0x5f3f8a,1,'schirm'],['Doktor Dorsch',0x4aa8c8,0xf4fbff,0x2a7a9a,3,'doktor'],
 ['Wels mit Wumms',0x4a4f58,0xd8d2c4,0x2b2f36,3,'boxer'],['Makrele mit Mütz',0x2f8f9a,0xe4f6f2,0x1f6470,1,'muetz'],['Ritter Rollmops',0x9aa6b0,0xeef2f4,0x6a7680,0,'ritter'],
 ['Kapitän Kabeljau',0x2f5fa0,0xf4efe3,0x1f3f70,2,'kapitaen'],['DJ Flunder',0xf08a1e,0xfff3c4,0xe0452a,2,'dj'],['König Karpfe',0xc43a4a,0xffe0d0,0x8a2030,0,'krone'],
 ['Hai-Di',0x7f98ac,0xffffff,0x5a7086,3,'zopf'],['Professor Plattfisch',0x7a9a4a,0xf2f4d4,0x56702f,2,'prof'],['Goldfisch Günter',0xf7b81a,0xfff3b8,0xf08a1e,0,'blumen']];
const BEI={
 koch(g,W,k,an){g.cyl(...W(0,2.18),.3*k,.32*k,.24*k,14,WEISS);for(const[a,o]of[[-.2,0],[.2,0],[0,.18],[0,-.18],[0,0]])g.ball(...W(a,2.52,o),.24*k,WEISS,.85,1);g.beam(W(.78,1.1,.28),W(.95,1.95,.4),.045*k,HOLZ);g.ball(...W(.97,2.05,.41),.13*k,HOLZ,1.3,1)},
 zylinder(g,W,k,an){g.cyl(...W(0,2.16),.5*k,.5*k,.06*k,18,SCHWARZ);g.cyl(...W(0,2.2),.32*k,.36*k,.55*k,18,SCHWARZ);g.cyl(...W(0,2.24),.345*k,.345*k,.12*k,18,0xc4352b);const t=new THREE.TorusGeometry(.2*k,.03*k,6,18);t.rotateY(an);t.translate(...W(.24,1.72,.58));g.add(t,GOLD);g.beam(W(.42,1.62,.56),W(.5,1.1,.5),.015*k,GOLD)},
 stroh(g,W,k){g.cyl(...W(0,2.14),.72*k,.68*k,.05*k,20,0xf0d48a);g.cyl(...W(0,2.18),.36*k,.3*k,.3*k,16,0xf0d48a);g.cyl(...W(0,2.2),.37*k,.36*k,.09*k,16,0xe0452a);for(const u of[-1,1])g.ball(...W(u*.24,1.72,.66),.19*k,SCHWARZ,.8,1);g.beam(W(-.1,1.76,.74),W(.1,1.76,.74),.03*k,SCHWARZ)},
 schorle(g,W,k){g.cyl(...W(.86,1.2,.36),.15*k,.2*k,.55*k,12,0xf4e58a);g.cyl(...W(.86,1.75,.36),.2*k,.2*k,.07*k,12,WEISS);for(let i=0;i<8;i++){const a=i*.785;g.ball(...W(.86+Math.cos(a)*.18,1.36+(i%2)*.2,.36+Math.sin(a)*.18),.045*k,0xfff8d0,1,0)}g.ball(...W(0,2.16),.3*k,0xc4352b,.4,1);g.beam(W(0,2.2),W(0,2.34),.03*k,0xc4352b)},
 schirm(g,W,k){g.beam(W(.8,.9,.32),W(.8,2.95,.32),.03*k,SCHWARZ);for(let i=0;i<8;i++){const a=i*.7854,b=a+.7854,P=q=>W(.8+Math.cos(q)*.85,2.6,.32+Math.sin(q)*.85);g.tri(P(a),W(.8,3.02,.32),P(b),i%2?0xf7c600:0xe0452a);g.tri(P(b),W(.8,3.02,.32),P(a),0xb08a00)}},
 doktor(g,W,k,an){g.cyl(...W(0,2.12),.34*k,.36*k,.2*k,14,WEISS);for(const[w,h]of[[.26,.08],[.08,.26]])g.box(...W(0,2.22-h/2,.36),w*k,h*k,.05*k,an,0xe0352b);let v=null;for(let i=0;i<=10;i++){const t=i/10*Math.PI,p=W(-Math.cos(t)*.36,1.3-Math.sin(t)*.38,.6);if(v)g.beam(v,p,.03*k,0x2b2f36);v=p}g.ball(...W(0,.92,.64),.09*k,0xc9d3d8,1,1);g.box(...W(-.52,.85,.42),.36*k,.13*k,.05*k,an-.7,0xf0c9a0)},
 boxer(g,W,k){for(const u of[-1,1]){g.ball(...W(u*.82,1.35,.45),.27*k,0xd8232f,1,2);g.cyl(...W(u*.78,1.04,.36),.14*k,.15*k,.12*k,10,WEISS);for(const q of[0,1])g.beam(W(u*.2,1.42-q*.05,.62),W(u*(.85+q*.05),1.5-q*.34,.86),.02*k,0x2b2f36,.008)}g.cyl(...W(0,1.98),.4*k,.36*k,.1*k,16,0xf7c600)},
 muetz(g,W,k){g.ball(...W(0,2.08),.42*k,0xe0452a,.85,2);g.cyl(...W(0,2),.46*k,.44*k,.15*k,16,WEISS);g.ball(...W(0,2.5),.15*k,WEISS,1,1);g.cyl(...W(0,1.14),.72*k,.68*k,.2*k,18,0xf7c600);g.beam(W(.3,1.2,.62),W(.38,.6,.78),.1*k,0xe0452a)},
 ritter(g,W,k,an){g.ball(...W(0,2.02,-.03),.46*k,0xb8c2c8,.95,2);g.box(...W(0,1.92,.4),.62*k,.1*k,.1*k,an,0x6a7680);g.beam(W(0,2.4,0),W(0,2.72,-.12),.05*k,0xd8232f);g.beam(W(0,2.72,-.12),W(0,2.4,-.6),.13*k,0xd8232f,.03);g.box(...W(-.86,.85,.42),.56*k,.7*k,.07*k,an,0xf7c600);g.box(...W(-.86,1.08,.47),.5*k,.18*k,.05*k,an,0xb05a3a);g.beam(W(.84,.95,.36),W(.96,2.35,.5),.035*k,0xc9d3d8);g.beam(W(.7,1.2,.38),W(1.05,1.17,.4),.04*k,HOLZ)},
 kapitaen(g,W,k,an){g.cyl(...W(0,2.08),.4*k,.4*k,.14*k,18,0x1c2c4a);g.cyl(...W(0,2.2),.42*k,.54*k,.16*k,18,WEISS);g.box(...W(0,2.06,.46),.6*k,.05*k,.24*k,an,SCHWARZ);g.ball(...W(0,2.2,.46),.08*k,GOLD,1,1);g.beam(W(.16,1.4,.68),W(.42,1.3,.95),.035*k,HOLZ);g.cyl(...W(.44,1.28,.96),.06*k,.08*k,.16*k,8,HOLZ);g.ball(...W(.46,1.62,.96),.08*k,0xe8eaec,1,1)},
 dj(g,W,k){let v=null;for(let i=0;i<=10;i++){const t=i/10*Math.PI,p=W(-Math.cos(t)*.66,1.72+Math.sin(t)*.62);if(v)g.beam(v,p,.06*k,SCHWARZ);v=p}for(const u of[-1,1]){g.ball(...W(u*.62,1.68),.23*k,0x6a3fa0,1.1,2);g.ball(...W(u*.7,1.68),.13*k,0x4ad0ff,1.1,1)}g.cyl(...W(.86,1.12,.4),.3*k,.3*k,.03*k,20,SCHWARZ);g.cyl(...W(.86,1.14,.4),.1*k,.1*k,.03*k,12,0xe0452a)},
 krone(g,W,k){g.cyl(...W(0,2.08),.34*k,.38*k,.2*k,16,GOLD);for(let i=0;i<6;i++){const a=i*1.047;g.cyl(...W(Math.cos(a)*.33,2.26,Math.sin(a)*.33),.1*k,.01*k,.26*k,6,GOLD);g.ball(...W(Math.cos(a)*.33,2.54,Math.sin(a)*.33),.05*k,0xe0352b,1,0)}g.cyl(...W(0,1.02),.74*k,.7*k,.16*k,18,WEISS);for(let i=0;i<9;i++){const a=i*.698;g.ball(...W(Math.cos(a)*.73,1.1,Math.sin(a)*.62),.045*k,SCHWARZ,1,0)}},
 zopf(g,W,k){g.ball(...W(0,2.05,-.08),.42*k,0xf2c84a,.6,2);for(const u of[-1,1]){for(let i=0;i<4;i++)g.ball(...W(u*(.5+i*.05),1.85-i*.2,.08),(.15-i*.012)*k,0xf2c84a,1.1,1);g.ball(...W(u*.68,1.1,.08),.09*k,0xe0352b,1,1)}for(let i=0;i<5;i++)g.cyl(...W(-.2+i*.1,1.36,.63),.001,.045*k,.1*k,4,WEISS);g.tri(W(-.1,1.7,-.5),W(.1,1.2,-.55),W(0,2.1,-1),0x5a7086);g.tri(W(.1,1.2,-.55),W(-.1,1.7,-.5),W(0,2.1,-1),0x5a7086)},
 prof(g,W,k,an){g.cyl(...W(0,2.06),.34*k,.34*k,.18*k,14,SCHWARZ);g.box(...W(0,2.24),.92*k,.05*k,.92*k,an+.785,SCHWARZ);g.beam(W(0,2.3),W(.5,2.26,.2),.015*k,GOLD);g.beam(W(.5,2.26,.2),W(.5,1.95,.2),.03*k,GOLD);for(const u of[-1,1]){const t=new THREE.TorusGeometry(.19*k,.025*k,6,16);t.rotateY(an);t.translate(...W(u*.24,1.72,.6));g.add(t,SCHWARZ)}g.box(...W(.84,1.1,.42),.42*k,.5*k,.12*k,an,0x7a2a22);g.box(...W(.86,1.13,.42),.42*k,.44*k,.08*k,an,WEISS)},
 blumen(g,W,k){for(let i=0;i<7;i++){const a=i*.9,p=W(.86+Math.cos(a)*.2*(i?1:0),1.75+(i%3)*.1,.42+Math.sin(a)*.2*(i?1:0));g.beam(W(.84,1.02,.38),p,.018*k,0x3f8a3a);g.ball(...p,.1*k,[0xe0355a,0xffffff,0x8a62d0,0xff8a3a][i%4],1,1);}g.cyl(...W(.84,1,.38),.05*k,.17*k,.32*k,10,WEISS);g.ball(...W(0,1.12,.64),.09*k,0xd8232f,1,1);for(const u of[-1,1])g.ball(...W(u*.17,1.12,.62),.13*k,0xd8232f,.75,1)}
};
// Ein Fisch steht aufrecht auf seinem Fass. g sammelt, an ist die Blickrichtung, k die Größe
export function fisch(g,x,y,z,an,i,k=1){const[,R,B,F,m,bei]=FISCHE[i%FISCHE.length],T=ort(x,y,z,an,k),fass=.8;
  for(const[h,r0,r1,hh]of[[-.2,.5,.62,.5],[.3,.62,.54,.5]])g.cyl(...T(0,h),r0*k,r1*k,hh*k,16,HOLZ);for(const h of[-.02,.27,.6])g.cyl(...T(0,h),.63*k,.63*k,.07*k,16,0x4a5054);
  const W=(a,b,o=0)=>T(a,b+fass-.12,o);
  const f=new THREE.SphereGeometry(1,30,24),p=f.attributes.position;for(let q=0;q<p.count;q++){const a=p.getX(q),b=p.getY(q),o=p.getZ(q),h=(b+1)/2,w=(.62+.42*Math.sin(h*2.5))*(.72+.0*h);p.setXYZ(q,a*w*.94*k,(1.12+b*(b>0?1.16:1.02))*k,o*w*.86*k)}f.computeVertexNormals();f.rotateY(an);const M=W(0,0);f.translate(...M);
  const k0=g.p.length;g.add(f,0xffffff);const cr=new THREE.Color(R),cb=new THREE.Color(B),cf=new THREE.Color(F),c=Math.cos(an),s=Math.sin(an),P=g.p,C=g.c;
  for(let q=k0;q<P.length;q+=9){let X=0,Y=0,Z=0;for(let e=0;e<9;e+=3){X+=P[q+e]/3;Y+=P[q+e+1]/3;Z+=P[q+e+2]/3}X-=M[0];Y=(Y-M[1])/k;Z-=M[2];const a=(X*c-Z*s)/k,o=(X*s+Z*c)/k,bauch=o>.22&&(a/.44)**2+((Y-.74)/.54)**2<1,mu=m===0?(Math.floor(Y*7)+Math.floor(Math.atan2(a,o)*3.2))%2===0&&Y<1.5:m===1?Math.sin(Y*13)>.45:m===2?Math.sin(a*11)*Math.sin(Y*10+o*6)>.42:Y>1.62,F0=bauch?cb:mu?cf:cr;for(let e=0;e<9;e+=3){C[q+e]=F0.r;C[q+e+1]=F0.g;C[q+e+2]=F0.b}}
  const bl=(a,b,d,col)=>{g.tri(a,b,d,col);g.tri(b,a,d,col)};
  // Schwanzflosse als zwei Füße, Rückenflosse, Seitenflossen als Arme
  for(const u of[-1,1]){g.ball(...W(u*.34,.16,.2),.27*k,F,.45,2);g.ball(...W(u*.46,.14,.42),.17*k,F,.5,1);g.ball(...W(u*.72,1.06,.2),.2*k,F,1,1);g.ball(...W(u*.82,1.1,.33),.15*k,F,1,1)}
  for(let e=0;e<4;e++)bl(W(0,.7+e*.27,-.52),W(0,.98+e*.27,-.52),W(0,.98+e*.24,-.92),e%2?R:F);
  for(const u of[-1,1]){bl(W(0,.62,-.42),W(u*1.02,.92,-.62),W(u*.62,.42,-.6),F);bl(W(0,.62,-.42),W(u*.62,.42,-.6),W(u*.98,.12,-.62),F)}
  // Gesicht: große Augen, Backen, breiter Mund
  if(bei!=='stroh')for(const u of[-1,1]){g.ball(...W(u*.24,1.72,.5),.2*k,WEISS,1.12,2);g.ball(...W(u*.22,1.72,.655),.09*k,SCHWARZ,1.2,1);g.ball(...W(u*.22+.03,1.77,.725),.03*k,WEISS,1,0)}
  for(const u of[-1,1])g.ball(...W(u*.45,1.44,.44),.1*k,0xff9a9a,.7,1);
  if(bei!=='zopf'){let v=null;for(let e=0;e<=8;e++){const t=(e/8-.5)*2,q=W(t*.26,1.36+t*t*.11,.66-t*t*.05);if(v)g.beam(v,q,.045*k,0xb03a3a);v=q}}
  BEI[bei]?.(g,W,k,an)}

// Gockelbrunnen: Fassrunde mit Zapfhähnen, darauf ein Riesen-Dubbeglas, ganz oben kräht der Gockel
export function gockel(g,x,y,z){const W=ort(x,y,z,.5);
  for(let i=0;i<6;i++){const a=i*1.047,q=W(Math.cos(a)*1.75,0,Math.sin(a)*1.75);g.cyl(...q,.62,.78,.8,14,HOLZ);g.cyl(q[0],q[1]+.8,q[2],.78,.62,.8,14,HOLZ);for(const h of[.18,.74,1.3])g.cyl(q[0],q[1]+h,q[2],.8,.8,.1,14,0x4a5054);
    const p=W(Math.cos(a)*2.5,1,Math.sin(a)*2.5),r=W(Math.cos(a)*2.9,.95,Math.sin(a)*2.9),e=W(Math.cos(a)*3.35,.1,Math.sin(a)*3.35);g.beam(p,r,.08,GOLD);g.beam([p[0],p[1],p[2]],[p[0],p[1]+.32,p[2]],.05,0xd8232f);g.beam(r,e,.075,0xd8f2ff,.05)}
  g.cyl(x,y+1.6,z,2.1,2.1,.22,24,0xc98a64);
  // Dubbeglas: Schorle, Tupfen, heller Rand
  g.cyl(x,y+1.82,z,1.02,1.34,2.5,24,0xf3df7a);g.cyl(x,y+4.32,z,1.4,1.4,.22,24,0xf6fbff);g.cyl(x,y+1.8,z,1.12,1.06,.2,24,0xe8f4fa);
  for(let r=0;r<4;r++)for(let i=0;i<12;i++){const a=(i+r%2*.5)*.5236,R=1.06+(.32*(.35+r*.6))/2.5;g.ball(x+Math.sin(a)*R,y+2.2+r*.58,z+Math.cos(a)*R,.19,0xfff6c4,1,1)}
  // Gockel
  const G=(a,b,o=0)=>W(a,b+4.5,o),RO=0xd8632a,DU=0x8a2f1f;for(const u of[-1,1]){g.beam(G(u*.28,0),G(u*.26,.8),.08,GOLD);for(const q of[-.22,0,.22])g.beam(G(u*.28,.05),G(u*.28+q,.03,.38),.05,GOLD,.03)}
  g.ball(...G(0,1.3,0),.78,RO,.95,3);g.ball(...G(0,1.32,.36),.56,0xf2a83a,1,2);g.beam(G(0,1.6,.36),G(0,2.7,.62),.42,0xf2b84a,.27);g.ball(...G(0,2.85,.66),.34,0xf2b84a,1.05,2);
  for(let i=0;i<4;i++)g.ball(...G(0,3.2+(i===1||i===2?.1:0),.92-i*.17),.14,0xe0202a,1.3,1);for(const u of[-1,1]){g.ball(...G(u*.1,2.52,.95),.11,0xe0202a,1.4,1);g.ball(...G(u*.24,2.95,.86),.1,WEISS,1,1);g.ball(...G(u*.29,2.95,.92),.05,SCHWARZ,1,0);g.ball(...G(u*.74,1.35,-.08),.42,DU,.8,2);for(let i=0;i<3;i++)g.beam(G(u*.8,1.45-i*.18,-.1),G(u*(.86-i*.03),1.1-i*.12,-.85),.13,[0x2f7a5a,DU,0xf2a83a][i],.03)}
  g.beam(G(0,2.92,.95),G(0,3.08,1.36),.11,GOLD,.02);g.beam(G(0,2.76,.95),G(0,2.68,1.28),.09,0xd89a1a,.02);
  const FE=[0x1f6b52,0x2f5fa0,0xd8232f,0xf2b81f,0x6a3fa0,0x2f9f8a,0xe0703a];FE.forEach((c,i)=>{const u=(i-3)*.17;let v=G(u*.5,1.5,-.55);for(let j=1;j<=6;j++){const t=j/6,q=G(u*(1+t*2.2),1.5+Math.sin(t*2.35)*(1.75-Math.abs(i-3)*.13),-.55-t*1.55);g.beam(v,q,.17-t*.05,c,.16-t*.055);v=q}});
  // rot-weißes Halstuch und drei Küken am Beckenrand
  g.cyl(...G(0,1.98,.44),.44,.38,.2,16,0xd8232f);g.cyl(...G(0,2.1,.46),.4,.37,.08,16,WEISS);
  for(const a of[.4,2.3,4.6]){const p=[x+Math.sin(a)*1.9,y+1.82,z+Math.cos(a)*1.9],dx=Math.sin(a),dz=Math.cos(a);g.ball(p[0],p[1]+.22,p[2],.24,0xffd84a,.95,2);g.ball(p[0]+dx*.1,p[1]+.52,p[2]+dz*.1,.16,0xffd84a,1,1);g.beam([p[0]+dx*.22,p[1]+.52,p[2]+dz*.22],[p[0]+dx*.38,p[1]+.5,p[2]+dz*.38],.05,0xf08a1e,.01);for(const u of[-1,1])g.ball(p[0]+dx*.2+dz*u*.09,p[1]+.58,p[2]+dz*.2-dx*u*.09,.03,SCHWARZ,1,0)}}

// Funzel: große Handlaterne mit Kerze, mitten im Wasser
export function funzel(g,x,y,z){const E=0x2f3a40;g.cyl(x,y,z,1.0,.8,.5,8,0xd2cabb);g.cyl(x,y+.5,z,.3,.22,2.7,10,E);g.cyl(x,y+3.2,z,.5,1.25,.35,8,E);g.cyl(x,y+3.55,z,1.25,1.25,.14,8,GOLD);
  for(let i=0;i<8;i++){const a=i*.7854,s=Math.sin(a)*1.14,c=Math.cos(a)*1.14;g.beam([x+s,y+3.6,z+c],[x+s*.86,y+5.9,z+c*.86],.06,E)}g.cyl(x,y+3.69,z,.4,.36,1.15,14,0xfff3d6);g.ball(x+.3,y+4.72,z,.12,0xfff3d6,1.4,1);g.beam([x,y+4.84,z],[x,y+4.98,z],.03,0x17191b);
  g.ball(x,y+5.22,z,.24,0xf08a1e,1.5,2);g.ball(x,y+5.22,z,.2,0xffd23a,1.95,2);g.cyl(x,y+5.85,z,1.12,1.12,.12,8,GOLD);g.cyl(x,y+5.97,z,1.3,.3,.75,8,E);g.cyl(x,y+6.7,z,.34,.34,.2,8,GOLD);const t=new THREE.TorusGeometry(.55,.07,8,24);t.translate(x,y+7.35,z);g.add(t,E)}
