// Eigene Skulpturen der Spielwelt: fünfzehn Fische mit Charakter, der Elwedritsche-Brunnen und die große Funzel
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

// Elwedritsch, eigener Entwurf: runder Vogel mit Entenschnabel, Geweih, Kulleraugen und Prachtschwanz. W liefert Punkte, k die Größe
// F: Bauch, Rücken, Hals, Flügel, Schwanzfarben; gross: hält ein Dubbeglas hoch
export function elwe(g,W,k,F,gross){const[BA,RU,HA,FL,...SW]=F,b=(a,h,o,r,c,sy=1,d=2)=>g.ball(...W(a,h,o),r*k,c,sy,gross?Math.min(d,r<.16?1:r<.5?2:3):r<.1?0:Math.min(d,r<.3?1:2)),s=(p,q,r,c,r2=r)=>g.beam(W(...p),W(...q),r*k,c,r2*k),OR=0xf39a1e;
  const zug=(P,r,c,r2=r)=>{if(!gross&&P.length>4)P=P.filter((_,i)=>i%2===0);for(let i=1;i<P.length;i++){const a=(i-1)/(P.length-1),e=i/(P.length-1);s(P[i-1],P[i],r+(r2-r)*a,c,r+(r2-r)*e);if(gross&&i<P.length-1&&r>.1)b(...P[i],r+(r2-r)*e,c,1,1)}};
  // Beine mit Schwimmhäuten
  for(const u of[-1,1]){s([u*.3,.1,0],[u*.28,.75,0],.085,OR);b(u*.3,.1,.04,.12,OR,.7,1);for(const q of[-1,0,1]){s([u*.3,.07,.05],[u*.3+q*.24,.05,.5],.055,OR,.04);if(q<1){const p=W(u*.3,.08,.05),e=W(u*.3+q*.24,.05,.5),f=W(u*.3+(q+1)*.24,.05,.5);g.tri(p,e,f,0xffb84a);g.tri(p,f,e,0xffb84a)}}}
  // Rumpf, heller Bauch mit Federschuppen, Hals
  b(0,1.35,-.08,.82,RU,.98,3);b(0,1.28,.16,.7,BA,.98,3);if(gross)for(let r=0;r<4;r++)for(let i=0;i<5-r%2;i++){const a=(i-(4-r%2)/2)*.3,h=1.66-r*.22,o=.16+Math.sqrt(Math.max(.02,.49-a*a-(h-1.28)**2));b(a,h,o,.075,r%2?FL:HA,.75,1)}
  zug([[0,1.8,.12],[0,2.15,.24],[0,2.5,.34],[0,2.85,.4]],.44,HA,.3);for(let i=0;i<9;i++){const a=i*.698;b(Math.sin(a)*.42,1.95,.2+Math.cos(a)*.42,.15,i%2?0xffffff:0xd8232f,.8,1)}
  // Kopf, breiter Entenschnabel mit Grinsen, Backen, Augen
  b(0,3.1,.42,.42,HA,1.02,3);b(0,3.0,.86,.2,OR,.5,2);for(const u of[-1,1])b(u*.12,2.98,.98,.19,OR,.42,2);b(0,2.95,1.1,.2,OR,.4,2);b(0,2.85,.95,.2,0xd87a12,.35,2);for(const u of[-1,1]){b(u*.07,3.06,1.02,.025,0x8a4a0a,1,0);b(u*.2,3.28,.68,.17,0xffffff,1.15,2);b(u*.18,3.28,.82,.08,SCHWARZ,1.2,1);b(u*.18+.03,3.33,.885,.028,0xffffff,1,0);b(u*.34,3,.66,.1,0xff8f8f,.7,1);s([u*.08,3.55,.72],[u*.34,3.5,.66],.035,RU,.02)}
  // Geweih mit runden Enden
  for(const u of[-1,1]){zug([[u*.16,3.42,.36],[u*.36,3.78,.3],[u*.66,4.02,.26],[u*.86,4.38,.3]],.085,0xe8cf9a,.05);zug([[u*.38,3.8,.3],[u*.32,4.12,.36],[u*.4,4.36,.42]],.06,0xe8cf9a,.045);zug([[u*.66,4.02,.26],[u*1,4.06,.3],[u*1.18,4.22,.36]],.055,0xe8cf9a,.04);for(const e of[[.86,4.38,.3],[.4,4.36,.42],[1.18,4.22,.36]])b(u*e[0],e[1],e[2],.065,0xfff0cc,1,1)}
  // Schopf
  for(let i=0;i<3;i++)zug([[0,3.48,.34-i*.1],[(i-1)*.08,3.72,.22-i*.12],[(i-1)*.14,3.84,.02-i*.14]],.07,SW[i%SW.length],.03);
  // Flügel: links in die Hüfte, rechts hoch mit Glas oder ausgebreitet
  const feder=(P,n,c)=>{for(let i=0;i<n;i++){const t=i/(n-1),q=P(t);zug(q,.13-t*.03,c[i%c.length],.05)}};
  feder(t=>[[-.7,1.72,-.02],[-1.02-t*.1,1.42-t*.2,.08],[-1.0+t*.12,1.02-t*.24,.28-t*.2]],4,[FL,RU,FL]);
  if(gross){zug([[.68,1.75,.05],[1.12,2.0,.2],[1.36,2.5,.32],[1.4,2.9,.36]],.18,FL,.13);for(let i=0;i<4;i++)zug([[1.0+i*.11,1.95+i*.2,.14+i*.03],[1.28+i*.1,1.66+i*.23,.02],[1.42+i*.09,1.42+i*.28,-.12]],.1,i%2?RU:SW[1],.035);
    for(const q of[-.13,0,.13])s([1.4+q,2.88,.38],[1.4+q*1.6,3.14,.56],.07,FL,.05);const G=W(1.42,3.0,.4);g.cyl(...G,.2*k,.29*k,.74*k,18,0xf6e27a);g.cyl(G[0],G[1]+.74*k,G[2],.31*k,.31*k,.1*k,18,0xffffff);for(let r=0;r<3;r++)for(let i=0;i<8;i++){const a=(i+r%2*.5)*.785,R=(.225+r*.03)*k;g.ball(G[0]+Math.sin(a)*R,G[1]+(.13+r*.21)*k,G[2]+Math.cos(a)*R,.05*k,0xfff6c4,1,0)}}
  else feder(t=>[[.7,1.72,-.02],[1.02+t*.1,1.42-t*.2,.08],[1.0-t*.12,1.02-t*.24,.28-t*.2]],4,[FL,RU,FL]);
  // Prachtschwanz: Fächer aus geschwungenen Federn mit Augenflecken
  for(let i=0;i<9;i++){const u=(i-4)*.2,h=1.75-Math.abs(i-4)*.14,c=SW[i%SW.length];const P=[];for(let j=0;j<=6;j++){const q=j/6;P.push([u*(.6+q*2.6),1.45+Math.sin(q*1.9)*h,-.55-q*1.15+q*q*.25])}zug(P,.12,c,.09);const e=P[6];b(...e,.2,c,1,2);b(e[0],e[1],e[2]+.1,.12,0xffd84a,1,1);b(e[0],e[1],e[2]+.18,.065,0x2f5fa0,1,1)}}

export const BUNT=[[0xffe2a0,0x1f8f7a,0x2fb59a,0x17705f,0xe0452a,0xf7b81a,0x2f6fc0,0x8a4ac0,0x2fb59a],[0xfff0d8,0xd8583a,0xf08a4a,0xb03a28,0xf7c81a,0x2f8fd0,0xe0452a],[0xf4eaff,0x7a4ac0,0xa070e0,0x5a30a0,0xff8ab0,0xf7c81a,0x4ad0c0],[0xeaf6ff,0x2f6fc0,0x5a9ae8,0x1f4f98,0xf08a1e,0xffe05a,0xe0452a],[0xfff6d0,0xd89a1a,0xf7c84a,0xa8700a,0x3fa060,0xe0452a,0x2f8fd0]];
// Elwedritsche-Brunnen: Fassrunde mit Zapfhähnen, Muschelschale mit Überlauf, obendrauf die große Elwedritsch, vier Kleine speien vom Rand
export function elwebrunnen(g,x,y,z){const W=ort(x,y,z,.35),SA=0xd9a888,HE=0xf2d8c0,WA=0x9fe4f4,rund=(a,r,h)=>[x+Math.sin(a)*r,y+h,z+Math.cos(a)*r],bogen=(p,q,h,r,n=6)=>{let v=p;for(let i=1;i<=n;i++){const t=i/n,e=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+Math.sin(t*Math.PI)*h,p[2]+(q[2]-p[2])*t];g.beam(v,e,r*(1-t*.25),0xd8f6ff,r*(1-(t+1/n)*.25));v=e}for(let i=0;i<5;i++){const a=i*1.257;g.ball(q[0]+Math.sin(a)*.2,q[1]+.05,q[2]+Math.cos(a)*.2,.1,0xffffff,.6,0)}};
  // Beckenrand: heller Kranz mit Blumenkästen
  for(let i=0;i<32;i++){const a=i/32*6.2832,e=a+.1964;g.beam(rund(a,5.42,.7),rund(e,5.42,.7),.2,HE)}
  for(let i=0;i<8;i++){const a=i*.7854+.39;for(let j=-3;j<=3;j++){const p=rund(a+j*.055,5.5,.92);g.ball(...p,.2,0x3f8f3a,.8,0);g.ball(p[0],p[1]+.16,p[2],.13,[0xe0355a,0xffffff,0xf7c81a,0xe06ac0][(i+j+8)%4],1,0)}}
  // Fässer mit Zapfhähnen
  for(let i=0;i<6;i++){const a=i*1.047,q=rund(a,1.7,0);g.cyl(...q,.6,.76,.75,16,HOLZ);g.cyl(q[0],q[1]+.75,q[2],.76,.6,.75,16,HOLZ);for(const h of[.16,.7,1.24])g.cyl(q[0],q[1]+h,q[2],.78,.78,.09,16,0xc9962a);const p=rund(a,2.42,.98),r=rund(a,2.8,.94);g.beam(p,r,.08,GOLD);g.beam(p,[p[0],p[1]+.3,p[2]],.05,0xd8232f);g.ball(p[0],p[1]+.34,p[2],.09,0xd8232f,1,1);bogen(r,rund(a,3.35,.52),.12,.07,3)}
  // Muschelschale mit Wasserspiegel und Überlauf
  g.cyl(x,y+1.5,z,1.2,2.5,.7,28,SA);g.cyl(x,y+2.2,z,2.62,2.62,.14,28,HE);for(let i=0;i<20;i++){const a=i*.31416;g.beam(rund(a,1.24,1.55),rund(a,2.52,2.2),.1,HE,.13);g.ball(...rund(a,2.62,2.3),.2,HE,.75,1)}g.cyl(x,y+2.34,z,2.36,2.36,.04,28,WA);
  for(let i=0;i<10;i++){const a=i*.6283+.157;bogen(rund(a,2.6,2.36),rund(a,3.7,.52),.35,.06,4)}
  // Sockel und große Elwedritsch
  g.cyl(x,y+2.3,z,1.15,.95,.5,20,SA);g.cyl(x,y+2.8,z,1.12,1.12,.16,24,GOLD);for(let i=0;i<12;i++)g.ball(...rund(i*.5236,1.1,2.88),.1,0xd8232f,1,1);
  const V=(a,b,o=0)=>W(a*1.15,2.96+b*1.15,o*1.15);elwe(g,V,1.15,BUNT[0],true);
  // das Dubbeglas läuft über
  for(const[a,o]of[[1.9,.9],[2.15,.1],[1.5,1.25]])bogen(V(1.42+(a-1.42)*.25,3.78,.4+(o-.4)*.25),W(a,2.4,o),.25,.06,8);
  // vier Kleine auf dem Rand speien in die Schale
  for(let i=0;i<4;i++){const a=i*1.5708+.785,p=rund(a,5.42,.86),an=a+Math.PI,K=ort(p[0],p[1],p[2],an,.42);g.cyl(p[0],p[1]-.1,p[2],.44,.36,.14,14,SA);elwe(g,K,.42,BUNT[i+1]);bogen(K(0,2.95,1.28),rund(a,2,2.4),1.15,.06,10)}}

// Funzel: große Handlaterne mit Kerze, mitten im Wasser
export function funzel(g,x,y,z){const E=0x2f3a40;g.cyl(x,y,z,1.0,.8,.5,8,0xd2cabb);g.cyl(x,y+.5,z,.3,.22,2.7,10,E);g.cyl(x,y+3.2,z,.5,1.25,.35,8,E);g.cyl(x,y+3.55,z,1.25,1.25,.14,8,GOLD);
  for(let i=0;i<8;i++){const a=i*.7854,s=Math.sin(a)*1.14,c=Math.cos(a)*1.14;g.beam([x+s,y+3.6,z+c],[x+s*.86,y+5.9,z+c*.86],.06,E)}g.cyl(x,y+3.69,z,.4,.36,1.15,14,0xfff3d6);g.ball(x+.3,y+4.72,z,.12,0xfff3d6,1.4,1);g.beam([x,y+4.84,z],[x,y+4.98,z],.03,0x17191b);
  g.ball(x,y+5.22,z,.24,0xf08a1e,1.5,2);g.ball(x,y+5.22,z,.2,0xffd23a,1.95,2);g.cyl(x,y+5.85,z,1.12,1.12,.12,8,GOLD);g.cyl(x,y+5.97,z,1.3,.3,.75,8,E);g.cyl(x,y+6.7,z,.34,.34,.2,8,GOLD);const t=new THREE.TorusGeometry(.55,.07,8,24);t.translate(x,y+7.35,z);g.add(t,E)}
