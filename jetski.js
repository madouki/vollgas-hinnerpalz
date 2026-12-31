// Jetski uffm Geltermoor: Verleih am Bootssteg, Bojenrennen gegen drei Gegner, zwei Sprungschanzen und danach freie Fahrt.
import * as THREE from 'three';
import {Geo,hyp,clamp,lerp,angd,pick,kontur} from './util.js';
import * as M from './map.js';
import {SPEC} from './cars.js';
import {boje} from './wandel.js';
const {H,LAKE}=M,N='Jetski uffm Geltermoor',WY=()=>LAKE.y-.6;let X,G,K=null,frei=null,RA=null;
export const SJ={...SPEC.rakete,rocket:0,n:'Wellekracher 300',l:2.9,w:1.15,acc:22,max:31,turn:2.75,hp:300,off:1,boot:1,jet:1};
// Am Steg beim Bootsverleih
export const STEG=()=>[LAKE.x+Math.cos(-.62)*(LAKE.a+7),LAKE.z+Math.sin(-.62)*(LAKE.b+7)];
const ABLEGEN=()=>[LAKE.x+44,LAKE.z-3];
export function initJetski(x){X=x;G=x.G}

/* ---------- Modell ---------- */
// Querschnitte [z, Kiel, Bordkante, halbe Breite unten, halbe Breite oben] zu einer glatten Schale verbinden
function schale(st,K=10){const n=st.length-1,P=[],I=[],f=[[0,0],[.55,.12],[.92,.42],[1,.78],[.97,1],[0,1.05]];const Z=24;for(let i=0;i<=Z;i++){const u=i/Z*n,k=Math.min(n-1,u|0),t=u-k,q=t*t*(3-2*t),s=[0,1,2,3].map(j=>lerp(st[k][j],st[k+1][j],j?q:t));for(const m of[1,-1]){const l=m>0?f:[...f].reverse().slice(1,-1);for(const[a,b]of l)P.push(m*a*s[3],s[1]+(s[2]-s[1])*b,s[0])}}
  const W=f.length*2-2;for(let i=0;i<Z;i++)for(let j=0;j<W;j++){const a=i*W+j,b=i*W+(j+1)%W,c=a+W,d=b+W;I.push(a,b,c,b,d,c)}for(const[i,r]of[[0,1],[Z,0]]){const o=P.length/3;P.push(0,(st[i?n:0][1]+st[i?n:0][2])/2,st[i?n:0][0]);for(let j=0;j<W;j++){const a=i*W+j,b=i*W+(j+1)%W;r?I.push(o,b,a):I.push(o,a,b)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
let RU,SI;const GE=new Map();let lack;
function modell(farbe){if(GE.has(farbe))return GE.get(farbe);const g=new Geo();
  g.add(schale([[-1.42,.12,.46,.46],[-1.1,-.02,.5,.56],[0,-.06,.52,.58],[.8,.02,.6,.5],[1.3,.24,.7,.28],[1.58,.52,.76,.07]]),0xfff8ea);
  g.add(schale([[-1.36,.44,.56,.44],[-1,.46,.62,.5],[0,.48,.66,.5],[.55,.52,.92,.42],[1.05,.6,.96,.3],[1.5,.7,.8,.08]]),farbe);
  g.add(schale([[-1.12,.58,.86,.17],[-.8,.58,.98,.21],[-.1,.6,.96,.19],[.28,.6,.88,.13]]),0x23292d);
  for(const q of[-1,1]){g.beam([q*.6,.42,-1.2],[q*.53,.6,.75],.045,0x23292d);g.beam([q*.53,.6,.75],[q*.12,.78,1.5],.045,0x23292d,.03);g.beam([0,1.12,.42],[q*.36,1.2,.3],.032,0x23292d);g.beam([q*.24,1.17,.34],[q*.4,1.21,.29],.045,0xf7c600);g.ball(q*.2,.78,1.2,.07,0xfff3c0,.8,1);g.beam([q*.36,.98,.72],[q*.44,1.08,.62],.05,farbe);g.ball(q*.47,1.09,.6,.07,0x9fd0dc,.8,1)}
  g.beam([0,.86,.62],[0,1.14,.4],.07,0x59636a);g.box(0,.9,.78,.5,.3,.07,0,0x9fd0dc,0,1,true,.72);g.beam([0,.2,-1.35],[0,.2,-1.6],.13,0x59636a,.1);g.box(0,.5,-1.28,.72,.05,.28,0,0xf7c600);
  const b=g.build();GE.set(farbe,b);return b}
const mat=()=>lack??=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.3,metalness:.08,clearcoat:.8,clearcoatRoughness:.12,side:2,envMapIntensity:1.2,userData:{low:'robo'}});
function fahrerin(c,h){const g=new Geo();g.ball(0,1.32,-.32,.2,c,1.35,2);g.ball(0,1.74,-.2,.155,0xe8b893,1.1,2);g.ball(0,1.8,-.23,.165,h,.9,2);g.box(0,1.71,-.06,.24,.07,.05,0,0x23292d);for(const q of[-1,1]){g.beam([q*.18,1.45,-.28],[q*.33,1.22,.28],.06,0xe8b893,.05);g.beam([q*.12,1.02,-.4],[q*.36,.82,.05],.09,0x23292d,.08);g.beam([q*.36,.82,.05],[q*.36,.56,-.2],.08,0x23292d,.06)}return g.build()}
function ruest(c,farbe){for(const o of[...c.b.children])c.b.remove(o);for(const w of c.wh)c.g.remove(w.p);if(c.sb){c.g.remove(c.sb)}c.jm=new THREE.Mesh(modell(farbe),mat());c.jm.castShadow=true;kontur(c.jm);c.b.add(c.jm);c.s=SJ;c.jet=1}

/* ---------- Strecke ---------- */
const PU=[[36,10],[12,23],[-14,15],[-40,24],[-64,8],[-62,-12],[-40,-24],[-16,-12],[8,-26],[33,-6]],RAMP=[[24,17,1],[-51,-18.5,5]];let S=null;
function strecke(){if(S)return S;const cv=new THREE.CatmullRomCurve3(PU.map(p=>new THREE.Vector3(LAKE.x+p[0],0,LAKE.z+p[1])),true,'centripetal'),D=[],n=240;for(let i=0;i<n;i++){const v=cv.getPointAt(i/n);D.push({x:v.x,z:v.z})}D.forEach((p,i)=>{const b=D[(i+1)%n];p.yaw=Math.atan2(b.x-p.x,b.z-p.z)});const nah=(x,z)=>{let b=0,d=1e9;D.forEach((p,i)=>{const e=hyp(p.x-x,p.z-z);if(e<d){d=e;b=i}});return b};
  const q=PU.map(p=>{const i=nah(LAKE.x+p[0],LAKE.z+p[1]);return{x:LAKE.x+p[0],z:LAKE.z+p[1],i,yaw:D[i].yaw}});return S={D,q,d:cv.getLength()/n,R:RAMP.map(r=>{const i=nah(LAKE.x+r[0],LAKE.z+r[1]);return{x:D[i].x,z:D[i].z,yaw:D[i].yaw,i}})}}
function rampen(){if(RA)return;const g=new Geo(),L=6,B=2.6,Ho=1.75;const P=(x,y,z)=>[x,y,z];for(let i=0;i<8;i++){const a=i/8,b=(i+1)/8,c=i%2?0xfff8ea:0xe8752e;g.quad(P(-B,-.05+a*a*Ho,-L/2+a*L),P(B,-.05+a*a*Ho,-L/2+a*L),P(B,-.05+b*b*Ho,-L/2+b*L),P(-B,-.05+b*b*Ho,-L/2+b*L),c)}for(const q of[-1,1]){for(let i=0;i<8;i++){const a=i/8,b=(i+1)/8;g.quad(P(q*B,-.4,-L/2+a*L),P(q*B,-.4,-L/2+b*L),P(q*B,b*b*Ho,-L/2+b*L),P(q*B,a*a*Ho,-L/2+a*L),0x2a7f86)}for(let i=0;i<3;i++)g.ball(q*(B+.15),0,-2+i*2.2,.42,i%2?0xfff8ea:0xe0352b,.9,1);g.beam([q*B,Ho,L/2],[q*B,Ho+2.4,L/2],.06,0xdfe5e8);g.tri([q*B,Ho+2.4,L/2],[q*B,Ho+1.5,L/2],[q*(B+1),Ho+1.95,L/2],0xf7c600)}g.quad(P(-B,-.4,L/2),P(B,-.4,L/2),P(B,Ho,L/2),P(-B,Ho,L/2),0x2a7f86);
  const o=g.build(),m=new THREE.MeshLambertMaterial({vertexColors:true,side:2});RA=strecke().R.map(r=>{const e=new THREE.Mesh(o,m);e.position.set(r.x,WY(),r.z);e.rotation.y=r.yaw;e.castShadow=true;X.scene.add(e);return e})}
const GEG=[['Bärbel',0xf07ea8,.97,2.6,0xfff1d6],['Von Protz',0x7446c4,.93,-2.6,0x161414],['Schorle-Schorsch',0x2f8a4c,.885,0,0x8a5a2e]],RD=2;
function geraet(x,z,yaw,farbe){const c=X.wandelauto(x,z,yaw);ruest(c,farbe);c.y=WY()+.12;c.hp=300;return c}
export function los(){if(G.fp?.wahr)G.fp.ende();X.spassAus();const s=strecke(),i0=(s.q[0].i-26+240)%240,a=s.D[i0];rampen();const c=geraet(a.x,a.z,a.yaw,0xe8752e);frei=c;
  K={c,i:0,r:0,t:0,st:0,an:0,l:null,g:new THREE.Group()};const[bg,ml,mf]=boje();K.m=s.q.map(q=>{const e=new THREE.Mesh(bg,ml);e.position.set(q.x,WY(),q.z);e.rotation.y=q.yaw;e.scale.setScalar(.74);K.g.add(e);return e});K.ml=ml;K.mf=mf;
  K.F=GEG.map(([n,f,v,o,h],j)=>{const g=new THREE.Group(),m=new THREE.Mesh(modell(f),mat()),d=new THREE.Mesh(fahrerin(f,h),mat());m.castShadow=d.castShadow=true;kontur(m);kontur(d);g.add(m,d);K.g.add(g);return{n,g,v,o,p:i0+3+j*3,z:0,sp:0,ro:0,h:0}});X.scene.add(K.g);
  G.fp={n:N,wahr:1,auto:1,mu:()=>'wannel-wasser',ende:()=>ende('Rennen abgebroche'),text,zeit:()=>(K?K.t+K.st:0).toFixed(1)};X.kamera(a.yaw);weiter();X.big('Jetski!','Zwei Runde dorch die Boje. Leertaste legt dich in die Kurv, Schanze gebbe Turbo',4200)}
const spiel=()=>K.r*240+((K.pi??0)),platz=()=>1+K.F.filter(f=>f.z||f.p>spiel()).length;
const text=()=>K?`Rund ${Math.min(RD,K.r+1)}/${RD} · Boje ${K.i+1}/${S.q.length} · Platz ${platz()}/4`:'';
function weiter(){const n=S.q.length;K.m.forEach((e,j)=>{const d=(j-K.i+n)%n;e.material=d?K.ml:K.mf;e.visible=d<5});const q=S.q[K.i];X.weg(q.x,q.z);if(G.way)G.way.pts=null;K.l=null}
export function ende(t){if(!K)return;X.scene.remove(K.g);K=null;G.fp=null;X.weg();if(t)X.toast(t)}
// Zurück an Land: der Jetski bleibt am Steg
export function anLand(){const c=frei,P=X.P();ende();if(!c)return;X.runter(c);frei=null;const[x,z]=STEG();P.x=x;P.z=z;P.y=H(x,z)+.1}
export const amSteg=P=>{const[x,z]=STEG();return hyp(P.x-x,P.z-z)};
export const faehrt=()=>X?.P()?.car?.jet?X.P().car:null;
export const nahSteg=()=>{const c=faehrt();if(!c||K)return false;const[x,z]=STEG();return hyp(c.x-x,c.z-z)<17&&hyp(c.vx,c.vz)<9};
const V=new THREE.Vector3();
// Ringe im Wasser hinter jedem Jetski: ein gemeinsames Netz, jeder Ring wächst und verblasst
const RN=96,rl=Array.from({length:RN},()=>({t:9,x:0,z:0,s:1})),rM=new THREE.Matrix4(),rC=new THREE.Color();let rm=null,ri=0;
function ring(o,x,z,yaw,v,takt){if(Math.abs(v)<4||(o.riT||0)>G.t&&o.riT<G.t+1)return;o.riT=G.t+takt;const q=rl[ri=(ri+1)%RN];q.t=0;q.x=x-Math.sin(yaw)*1.3;q.z=z-Math.cos(yaw)*1.3;q.s=.7+Math.min(1,Math.abs(v)/32)}
function ringe(dt){if(!rm){const g=new THREE.RingGeometry(.86,1,30,4);g.setAttribute('color',new THREE.Float32BufferAttribute(Array.from({length:5*31},(_,i)=>[0,.6,1,.45,0][i/31|0]).flatMap(v=>[v,v,v]),3));g.rotateX(-Math.PI/2);rm=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),RN);rm.frustumCulled=false;rm.renderOrder=3;X.scene.add(rm)}
  const y=WY()+.07;rl.forEach((q,i)=>{q.t+=dt;const k=Math.min(1,q.t/1.6),g=k>=1?0:q.s*(.3+1.9*Math.sqrt(k));rM.makeScale(g,1,g).setPosition(q.x,y,q.z);rm.setMatrixAt(i,rM);rm.setColorAt(i,rC.setScalar(.06*(1-k)*(1-k)))});rm.instanceMatrix.needsUpdate=true;rm.instanceColor.needsUpdate=true}
function gischt(x,y,z,yaw,v,st,dt,hell){if(Math.abs(v)<6)return;const s=Math.sin(yaw),k=Math.cos(yaw),n=Math.min(3,Math.abs(v)*dt*(hell?7:2.4)+Math.random());for(let i=0;i<(n|0);i++){const e=Math.random()<.5?-1:1;X.puff(x-s*1.5+k*e*.35,y+.12,z-k*1.5-s*e*.35,-s*3+k*e*(1.5+Math.random()*2.5),2+Math.random()*2.6,-k*3-s*e*(1.5+Math.random()*2.5),.55,.22,.85,0xe8f8ff,.75,1)}
  if(hell&&Math.abs(st)>.45){const e=st>0?-1:1;for(let i=0;i<2;i++)X.puff(x+k*e*.7,y+.1,z-s*e*.7,k*e*(4+Math.random()*4),2.4+Math.random()*3,-s*e*(4+Math.random()*4),.6,.2,1,0xffffff,.8,1)}}
export function jetStep(dt){const P=X?.P();if(!P)return;const c=faehrt();if(frei&&!c){ende();X.runter(frei,true);frei=null;if(rm)rm.visible=false;return}if(!c){if(rm)rm.visible=false;return}ringe(dt);rm.visible=true;const s=strecke(),w=WY();rampen();c.hp=300;P.hp=Math.max(P.hp,60);
  // Wellen, Schanzen, Rolle in der Luft
  const t=G.t,v=c.vf||0;if(!c.air){const we=(Math.sin(t*2.3+c.x*.16+c.z*.11)+.6*Math.sin(t*3.7-c.z*.23))*.13*clamp(Math.abs(v)/14,.3,1);c.g.position.y=c.y+we;c.b.rotation.x-=clamp(Math.abs(v)/31,0,1)*.07+Math.cos(t*2.3+c.x*.16)*.03;c.jr=0}else{c.jr=(c.jr||0)-c.inp.s*dt*6.4;c.b.rotation.z+=c.jr;c.b.rotation.x=clamp(-c.vy*.035,-.35,.3)}
  for(const r of s.R){const dx=c.x-r.x,dz=c.z-r.z,sn=Math.sin(r.yaw),cs=Math.cos(r.yaw),l=dx*sn+dz*cs,u=dx*cs-dz*sn;if(Math.abs(u)>2.7||c.air)continue;const vr=c.vx*sn+c.vz*cs;if(l>-3&&l<3&&vr>5){const a=(l+3)/6;c.y=w+.12+a*a*1.75;c.g.position.y=c.y;c.b.rotation.x=-.1-a*.32;c.jauf=1}else if(l>=3&&l<4.6&&c.jauf&&vr>5){c.jauf=0;c.air=1;c.vy=6.2+vr*.17;c.y=w+1.9;const q=Math.min(1.16,34/Math.max(1,hyp(c.vx,c.vz)));if(q>1){c.vx*=q;c.vz*=q}X.sfx.platsch();X.wackel(.25)}}
  if(c.air)c.jl=1;else if(c.jl){c.jl=0;const n=Math.round(Math.abs(c.jr0||0)/6.283);if(n>0)X.trick(n>1?'Doppelroll!':'Fassroll!',60*n);X.sfx.platsch();X.wackel(.2);for(let i=0;i<22;i++){const a=i/22*6.283;X.puff(c.x+Math.cos(a),w+.2,c.z+Math.sin(a),Math.cos(a)*5,3+Math.random()*3,Math.sin(a)*5,.7,.3,1.1,0xe8f8ff,.8,1)}}c.jr0=c.jr;
  if(!c.air)ring(c,c.x,c.z,c.yaw,v,.07);if(!c.air)gischt(c.x,w,c.z,c.yaw,v,c.steer*(c.inp.hb?1.6:1)*clamp(Math.abs(v)/16,0,1),dt,1);
  RA.forEach((e,i)=>{e.position.y=w+Math.sin(t*1.5+i*2)*.06});if(!K)return;
  if(!K.an){if(c.inp.t>.1){K.an=1;X.sfx.tor()}}else K.t+=dt;{let b=0,d=1e9;const D=s.D;for(let i=0;i<240;i+=2){const e=hyp(D[i].x-c.x,D[i].z-c.z);if(e<d){d=e;b=i}}const st=s.q[0].i;K.pi=((b-st+240)%240)+st;if(K.i===0&&K.pi>st+150)K.pi-=240}
  for(const f of K.F){const n=240;if(K.an){const vor=f.p-spiel(),z=(f.z?17:23.5)*f.v*(vor>26?.76:vor>9?.9:vor<-14?1.12:1);f.sp=lerp(f.sp,z,Math.min(1,dt*1.4));f.p+=f.sp*dt/s.d;if(!f.z&&f.p>=s.q[0].i-4+n*RD)f.z=K.t}
    const u=((f.p%n)+n)%n,i=u|0,a=s.D[i],b=s.D[(i+1)%n],e=u-i,o=f.o+Math.sin(t*.7+f.o)*.7,g=f.g,x=lerp(a.x,b.x,e)-Math.cos(a.yaw)*o,z=lerp(a.z,b.z,e)+Math.sin(a.yaw)*o;let y=w+.12+Math.sin(t*2.3+f.o)*.1;if(Math.abs(o)<2.6)for(const r of s.R){const q=((u-r.i+n*1.5)%n-n/2)*s.d;if(q>-3&&q<3)y+=((q+3)/6)**2*1.75;else if(q>=3&&q<16)y+=1.75+(q-3)*.42-(q-3)**2*.043*1.0}y=Math.max(y,w+.05);
    const dr=angd(a.yaw-g.rotation.y);g.rotation.order='YXZ';g.rotation.y+=dr*Math.min(1,dt*7);g.rotation.z=lerp(g.rotation.z,clamp(dr*5,-.45,.45),dt*5);g.rotation.x=lerp(g.rotation.x,-.06-f.sp*.004-clamp((y-g.position.y)/Math.max(dt,.001)*.03,-.3,.4),dt*8);g.position.set(x,y,z);if(y<w+.4)ring(f,x,z,g.rotation.y,f.sp,.16);if(y<w+.4)gischt(x,w,z,g.rotation.y,f.sp,0,dt,0);
    const d=hyp(x-c.x,z-c.z);if(d<1.7&&Math.abs(y-c.y)<1.2&&!(f.h>t)){f.h=t+.9;c.vx+=(c.x-x)/(d||1)*5;c.vz+=(c.z-z)/(d||1)*5;f.sp*=.8;X.sfx.clonk(1.5)}}
  const q=s.q[K.i];K.m.forEach((e,j)=>{e.position.y=w+Math.sin(t*1.8+j)*.12;e.scale.setScalar(j===K.i?.74+Math.sin(t*7)*.02:.74)});
  const dx=c.x-q.x,dz=c.z-q.z,sn=Math.sin(q.yaw),cs=Math.cos(q.yaw),l=dx*sn+dz*cs,u=dx*cs-dz*sn;if(K.l!=null&&K.l<0&&l>=0&&Math.abs(u)<22||l>14&&hyp(dx,dz)<34){if(Math.abs(u)<5.9){X.sfx.tor();X.trick(pick(['Durch!','Sauwer!','Basst!','Nass un schnell!']),15);if(hyp(c.vx,c.vz)<34){c.vx*=1.06;c.vz*=1.06}}else{K.st+=2;X.sfx.clonk(2);X.toast('Danewe! +2 Sekunde',1200)}
    if(++K.i>=S.q.length){K.i=0;if(++K.r>=RD)return fertig();X.big('Letschti Rund!',`Platz ${platz()} von 4`,1600)}weiter();return}K.l=l}
function fertig(){const p=1+K.F.filter(f=>f.z).length,t=Math.round((K.t+K.st)*10)/10,b=G.best[N],neu=!b||t<b;if(neu)G.best[N]=t;const lohn=[280,160,90,50][p-1];ende();G.joy=G.t+4;p===1?(X.sfx.fanfare(),X.sfx.jubel()):X.sfx.good();X.pay(lohn);X.big(p===1?'Gewonne!':`Platz ${p}`,`${String(t).replace('.',',')} s${neu?' · neie Bestzeit':` · Bestzeit ${String(b).replace('.',',')} s`} · +${lohn} €`,5200);setTimeout(()=>X.toast('Freie Fahrt! Am Bootssteg kannsch absteige',5200),5400);X.save()}
export const dbg=()=>({K,S:strecke(),frei});
