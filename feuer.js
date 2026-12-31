// Feuerwerk über Kaisersleise: ein einziger Punktehaufen, alle Bahnen rechnet die Grafikkarte. Dazu zwölf Abschussrampen zum Drüberfahren
import * as THREE from 'three';
import {Geo,hyp,clamp,lerp,pick} from './util.js';
import * as M from './map.js';
import {world} from './world.js';
import {karg} from './speicher.js';
import {HI} from './missions.js';
import {sag,FEUER,NEUJAHR} from './sprueche.js';
const {H,LM}=M,TAU=6.2832,O=new THREE.Object3D(),C=new THREE.Color(),FL=new THREE.Color();
let X,G,pts,N,kopf=0,T=0,cam,blitz=0,RM,RN=[],warte=[],nxt=3,schau=0,gross=0,tagAlt=-1;const A={};
const BUNT=[0xff3b30,0xffc02e,0x38e07a,0x3fa9ff,0xd45cff,0xff6fb0,0xfff0c8,0xff8a2a];
// Zwischen den Jahren wird jede Nacht geschossen, sonst nur um Mitternacht
const heut=new Date(),mo=heut.getMonth(),tg=heut.getDate(),q=new URLSearchParams(location.search);
export const saison=q.has('silvester')||mo===11&&tg>=28||mo===0&&tg<=6;const jahr=heut.getFullYear()+(mo===11?1:0);
export function initFeuer(x){X=x;G=x.G;cam=x.cam;N=(karg.an?1500:7000)*(karg.an?1.6:2)|0;const g=new THREE.BufferGeometry();
  for(const[k,n]of[['position',3],['v0',3],['col',3],['zt',4],['art',2]]){const a=A[k]=new THREE.BufferAttribute(new Float32Array(N*n),n);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a)}for(let i=0;i<N;i++)A.zt.array[i*4]=-99;
  pts=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},h:{value:800},k:{value:1}},
    vertexShader:`uniform float t,h;attribute vec3 v0,col;attribute vec4 zt;attribute vec2 art;varying vec4 c;
void main(){float a=t-zt.x,u=a/zt.y;if(a<0.||u>1.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;c=vec4(0.);return;}
vec3 p=position+v0*(1.-exp(-zt.w*a))/zt.w;p.y-=art.x*a*a*.5;vec4 q=modelViewMatrix*vec4(p,1.);
float f=pow(1.-u,1.3)*min(1.,a*30.);f*=mix(1.,step(.45,fract(sin(dot(position.xz+v0.xy,vec2(12.9,78.2))+floor(t*14.)*3.7)*437.5))*1.6,art.y*smoothstep(.35,.6,u));
c=vec4(mix(col,col+vec3(.6),.75*exp(-u*12.)),f);gl_PointSize=max(zt.z*h/-q.z,1.7);gl_Position=projectionMatrix*q;}`,
    fragmentShader:`uniform float k;varying vec4 c;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=(1.-r)*(1.-r)+smoothstep(.45,.1,r)*.9;gl_FragColor=vec4(c.rgb*k,1.)*a*c.a;
#include <colorspace_fragment>
}`}));pts.frustumCulled=false;pts.renderOrder=5;pts.visible=false;x.scene.add(pts);(world.dreh??=[]).push((t,dt)=>bild(dt));
  if(saison)HI.push('E gudes Neies!','Proscht Neijohr!','Hasch schun Vorsätz? Ich net.','Guude Rutsch! Awwer net uff de Eis.');rampen()}
// Einen Stern mit Schweif ablegen; Bahn steht damit schon ganz fest
let dick=1,von=1e9,bis=-1;function stern(x,y,z,vx,vy,vz,c,t0,life,sz,drag,grav,fl,schweif){for(let j=0;j<=schweif;j++){const i=kopf;kopf=(kopf+1)%N;von=Math.min(von,i);bis=Math.max(bis,i);const w=j?.55-.4*j/(schweif+1):1;
    A.position.array.set([x,y,z],i*3);A.v0.array.set([vx,vy,vz],i*3);A.col.array.set([c.r*w,c.g*w,c.b*w],i*3);A.zt.array.set([t0+j*.05,life,sz*dick*(1-j*.13),drag],i*4);A.art.array.set([grav,fl],i*2)}}
const los=()=>{if(bis<0)return;for(const k in A){const a=A[k];a.addUpdateRange(von*a.itemSize,(bis-von+1)*a.itemSize);a.needsUpdate=true}von=1e9;bis=-1};
// Schrift und Bildchen: Leinwand abtasten
const FORMEN={};function form(s){if(FORMEN[s])return FORMEN[s];const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d',{willReadFrequently:true});g.font='900 54px "Arial Black",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(s,128,34,250);const d=g.getImageData(0,0,256,64).data,L=[],st=karg.an?6:4;for(let v=0;v<64;v+=st)for(let u=0;u<256;u+=st)if(d[(v*256+u)*4+3]>120)L.push([(u-128)/32,(32-v)/32]);return FORMEN[s]=L}
const herz=()=>{const L=[],n=karg.an?26:54;for(let i=0;i<n;i++){const a=i/n*TAU;L.push([Math.sin(a)**3*1.15,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/15])}return L};
const lach=()=>{const L=[],n=karg.an?24:44;for(let i=0;i<n;i++){const a=i/n*TAU;L.push([Math.sin(a),Math.cos(a)])}for(let i=0;i<=n/3;i++){const a=Math.PI*(.62+.76*i/(n/3));L.push([Math.sin(a)*.62,Math.cos(a)*.62])}for(const s of[-1,1])for(let i=0;i<5;i++)L.push([s*.36+Math.cos(i*1.26)*.07,.32+Math.sin(i*1.26)*.13]);return L};
// Eine Rakete: steigt auf, zerplatzt. sofort = ohne Aufstieg
export function rakete(x,y,z,o={}){const art=o.art||pick(['kugel','kugel','kugel','palme','palme','ring','doppel','herz','lach']),hoehe=o.h??lerp(62,112,Math.random()),R=o.R??lerp(24,42,Math.random()),up=o.sofort?0:.9+hoehe*.007,t=T+(o.in||0),f=C.set(o.c??pick(BUNT)).clone(),f2=C.set(pick(BUNT)).clone(),sw=karg.an?1:3,Y=y+hoehe,wx=(Math.random()-.5)*hoehe*.16,wz=(Math.random()-.5)*hoehe*.16,cx=x+wx,cz=z+wz,gold=C.set(0xffb85a).clone();
  if(up)for(let i=0,n=karg.an?10:24;i<n;i++){const u=i/n,e=1-(1-u)*(1-u);stern(x+wx*e,y+hoehe*e,z+wz*e,(Math.random()-.5)*1.4,-2,(Math.random()-.5)*1.4,gold,t+u*up,.55+Math.random()*.3,.85,2,2,0,0)}
  const t0=t+up,n=karg.an?34:art==='palme'?70:105;const kugel=(R,f,m,l=1.7,k=2.1,g=3.4,fl=0,s=sw,sz=2.3)=>{for(let i=0;i<m;i++){const u=1-2*(i+.5)/m,a=i*2.39996,w=Math.sqrt(1-u*u),v=R*k*(.93+Math.random()*.14);stern(cx,Y,cz,Math.cos(a)*w*v,u*v,Math.sin(a)*w*v,f,t0,l*(.85+Math.random()*.3),sz,k,g,fl,s)}};
  const flach=(L,f,S,l=2.4)=>{f=f.clone().multiplyScalar(dick>1?.8:.55);const a=Math.atan2(cam.position.x-cx,cam.position.z-cz),c=Math.cos(a),s=Math.sin(a),k=3.2;for(const[u,v]of L)stern(cx,Y,cz,u*S*c*k,v*S*k,-u*S*s*k,f,t0,l*(.92+Math.random()*.16),2.5,k,.7,.35,karg.an?0:1)};
  if(art==='kugel')kugel(R,f,n,1.8,2.1,3.4,Math.random()<.5?1:0);else if(art==='doppel'){kugel(R,f,n*.7|0);kugel(R*.5,f2,n*.45|0,1.5)}
  else if(art==='palme')kugel(R*.95,gold,n,3.1,1.5,5.2,1,karg.an?2:5,1.35);
  else if(art==='ring'){const a=Math.random()*TAU,b=.35+Math.random()*.5,k=2.1;for(let i=0,m=karg.an?26:56;i<m;i++){const w=i/m*TAU,u=Math.cos(w)*R*k,v=Math.sin(w)*R*k;stern(cx,Y,cz,u*Math.cos(a)-v*Math.sin(b)*Math.sin(a),v*Math.cos(b),u*Math.sin(a)+v*Math.sin(b)*Math.cos(a),f,t0,1.9,2.3,k,3,0,sw)}kugel(R*.42,f2,n*.4|0,1.4)}
  else if(art==='herz')flach(herz(),C.set(0xff3b55).clone(),R*.85);else if(art==='lach')flach(lach(),C.set(0xffd23a).clone(),R*.8);else if(art==='text')flach(form(o.s),f,o.S||13,o.l||3.6);
  if(warte.length<40&&!o.still){if(up)warte.push([t,0,x,y,z]);warte.push([t0,art==='palme'?2:1,cx,Y,cz,f,R])}los();pts.visible=true;A.ende=Math.max(A.ende||0,t0+5)}
Object.defineProperty(A,'ende',{enumerable:false,writable:true,value:0});
// Bodennahe Fontäne um einen Punkt
function fontaene(x,y,z){for(let i=0,n=karg.an?26:90;i<n;i++){const a=Math.random()*TAU,w=1.5+Math.random()*3;stern(x+Math.cos(a)*1.6,y+.3,z+Math.sin(a)*1.6,Math.cos(a)*w,9+Math.random()*9,Math.sin(a)*w,C.set(pick([0xffd27a,0xfff2c8,0xff8a3a])),T+Math.random()*.5,.7+Math.random()*.5,.28,1.4,9,1,karg.an?0:1)}los();pts.visible=true;A.ende=Math.max(A.ende,T+3)}
// Bild: läuft auch in der Pause weiter, Himmel flackert mit
function bild(dt){if(!pts)return;T+=dt;blitz*=Math.exp(-dt*4.5);if(!pts.visible)return;const U=pts.material.uniforms;U.t.value=T;U.h.value=X.hoehe()*.85;U.k.value=G.q<2?2.1:1.25;if(T>A.ende){pts.visible=false;return}
  for(let i=warte.length-1;i>=0;i--){const w=warte[i];if(T<w[0])continue;warte.splice(i,1);const dx=w[2]-cam.position.x,dz=w[4]-cam.position.z,d=hyp(dx,dz),e=cam.matrixWorld.elements,pan=clamp((dx*e[0]+dz*e[2])/(d+30),-.8,.8);if(loge||G.state==='play'&&G.started)X.sfx.feuer(w[1],d,pan);if(w[1]){const s=clamp(1.25-d/420,.1,1)*(world.night||0);if(s>blitz){blitz=s;FL.copy(w[5])}}}
  if(blitz>.02){world.hemi.intensity+=blitz*.6;world.hemi.color.lerp(FL,blitz*.38)}}
// Startplatz im Blickfeld, weit genug weg
function platz(P,weit=1){const b=blick(),a=b+(Math.random()-.5)*1.5,d=(120+Math.random()*210)*weit,x=clamp(P.x+Math.sin(a)*d,M.X0+40,M.X0+M.WW-40),z=clamp(P.z+Math.cos(a)*d,M.Z0+40,M.Z0+M.WH-40);return[x,Math.max(H(x,z),0),z]}
// Zwölf Abschussrampen am Straßenrand, Restposten
function rampen(){const S=['stift','rathaus','stadtpark','volkspark','hbf','messe','uni','garten','klinik','schutz','mall','stadion','vogel','pfaff','castle','woog','hum','casimir'];
  for(const k of S){if(RN.length>=12||!LM[k])continue;const[lx,lz]=LM[k];let b=null,bd=1e9;for(const e of M.edges){if(e.type==='bab'||e.type==='fuzo'||e.len<34)continue;const of=(e.T||e.w)/2-(e.osm?2.3:1.8);for(let s=14;s<e.len-12;s+=7){for(const dir of[1,-1]){const p=M.along(e,s,of,dir),d=hyp(p.x-lx,p.z-lz);if(d<bd&&d<230&&!RN.some(r=>hyp(r.x-p.x,r.z-p.z)<130)&&!X.rampen().some(r=>hyp(r.x-p.x,r.z-p.z)<16)&&![0,1,2,3,4,5].some(i=>M.inSolid(p.x+Math.cos(i*1.05)*2.4,p.z+Math.sin(i*1.05)*2.4,H(p.x,p.z)+1))){bd=d;b=p}}}}if(b)RN.push({x:b.x,z:b.z,yaw:b.yaw,y:H(b.x,b.z),k,i:RN.length,t:0})}
  const g=new Geo(),sg=new THREE.PlaneGeometry(2.1,1.05),tf=[];for(const r of RN){const y=r.y+.06;for(let i=0;i<6;i++){const a=i/6*TAU+.5+r.yaw;g.box(r.x+Math.cos(a)*1.78,y-.1,r.z+Math.sin(a)*1.78,.3,.3,.3,a,0x8a5a34)}
    const s=Math.sin(r.yaw),c=Math.cos(r.yaw),rx=r.x-c*2.75,rz=r.z+s*2.75,yy=H(rx,rz);g.beam([rx,yy,rz],[rx,yy+1.5,rz],.09,0x7a4e2c);g.box(rx,yy+1.5,rz,2.24,1.18,.1,r.yaw,0x7a4e2c);for(const q of[0,Math.PI]){const m=sg.clone();m.rotateY(r.yaw+q);m.translate(rx+Math.sin(r.yaw+q)*.07,yy+2.09,rz+Math.cos(r.yaw+q)*.07);tf.push(m)}}
  const m=new THREE.Mesh(g.build(),X.mat);m.receiveShadow=true;X.scene.add(m);
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;const k=cv.getContext('2d');k.fillStyle='#fff6dc';k.fillRect(0,0,512,256);k.strokeStyle='#e0352b';k.lineWidth=16;k.strokeRect(12,12,488,232);k.textAlign='center';k.fillStyle='#e0352b';k.font='900 92px Arial,sans-serif';k.fillText('NIT',256,102);k.fillStyle='#20262b';k.font='900 58px Arial,sans-serif';k.fillText('DRUFFFAHRE!',256,166,450);k.fillStyle='#6a5a3a';k.font='700 30px Arial,sans-serif';k.fillText('Restposte Silvester',256,214);const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
  {const po=[],no=[],uv=[],ix=[];for(const t of tf){const o=po.length/3;po.push(...t.attributes.position.array);no.push(...t.attributes.normal.array);uv.push(...t.attributes.uv.array);for(const i of t.index.array)ix.push(i+o)}const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(po,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));b.setIndex(ix);X.scene.add(new THREE.Mesh(b,new THREE.MeshStandardMaterial({map:tx,roughness:.8})))}
  const w=new Geo();w.beam([0,0,0],[0,1.35,0],.035,0xd9b27a);w.cyl(0,.55,0,.13,.13,.62,12,0xffffff);w.cyl(0,.66,0,.137,.137,.09,12,0xffd23a);w.cyl(0,.96,0,.137,.137,.09,12,0xffd23a);w.cyl(0,1.17,0,.19,.01,.34,12,0xffe07a);RM=new THREE.InstancedMesh(w.build(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4}),RN.length*6);RM.castShadow=true;RM.frustumCulled=false;for(const r of RN){for(let i=0;i<6;i++)RM.setColorAt(r.i*6+i,C.set([0xff4a3a,0x3fa9ff,0x43c867,0xff6fb0,0xff8a2a,0xb05cff][i]));stell(r,1)}X.scene.add(RM)}
function stell(r,an){for(let i=0;i<6;i++){const a=i/6*TAU+.5+r.yaw;O.position.set(r.x+Math.cos(a)*1.78,r.y+.14,r.z+Math.sin(a)*1.78);O.rotation.set(Math.sin(a)*.1,0,-Math.cos(a)*.1);O.scale.setScalar(an);O.updateMatrix();RM.setMatrixAt(r.i*6+i,O.matrix)}RM.instanceMatrix.needsUpdate=true}
export const liste=()=>RN;export const dbg=()=>({T,warte,schau,nxt,blitz,ende:A.ende,zeig,rest,N});
function zuend(r,P){const c=P.car;r.t=22;stell(r,0);fontaene(r.x,r.y,r.z);const L=['kugel','ring','doppel','palme','herz','kugel'];for(let i=0;i<(karg.an?3:6);i++){const a=i/6*TAU+r.yaw;rakete(r.x+Math.cos(a)*1.8,r.y+.6,r.z+Math.sin(a)*1.8,{art:L[i],in:i*.17,h:38+i*7,R:15+i*1.6})}
  if(c){c.vy=Math.max(c.vy||0,16.5);c.air=1;c.y+=.2;const v=hyp(c.vx,c.vz)||1,k=Math.min(1.35,(v+6)/v);c.vx*=k;c.vz*=k}else{P.vy=18;P.y+=.15;P.gr=false;P.auf=null;P.dj=1;P.gl=1.3;P.hf=0;P.flip=6.283}
  X.sfx.rocket();X.wackel(.35);if(!(G.fs>G.t)){G.fs=G.t+45;setTimeout(()=>sag(pick(FEUER)),900)}G.joy=G.t+4;X.trick(pick(['Rakeeeete!','Nit drufffahre, hot’s ghääße!','Himmelwärts!','Uffgeht’s!']),60);G.boeller??=[];if(!G.boeller.includes(r.k)){G.boeller.push(r.k);const n=G.boeller.length,m=RN.length;if(n>=m){X.pay(1200);X.big('Restposte verballert!','Alle '+m+' Rampe gfunne · +1200 € · Kopp hoch!',4200);X.sfx.good();schau=26;gross=1}else{X.pay(60);X.toast(`Silvester-Restposte: ${n} von ${m} · +60 €`)}X.save()}}
// Vorführung uff Knopfdruck: es Spiel ruht, die Kamera fliegt, hinterher is alles wie vorher
let loge=null;const geld=mo===0&&tg<=6,blick=()=>loge?Math.PI:X.blick();
const lk=(a,b,u)=>lerp(a,b,u*u*(3-2*u));
export function schauAn(fertig){if(!pts||loge)return false;loge={x:-60,y:0,z:440,h:G.hour,r:G.rain,zeig,rest:11.2,fertig,ta:tagAlt};zeig=-1;G.rain=0;G.hour=23.8;warte=[];const e=document.getElementById('schau');e.hidden=false;document.body.classList.add('schau');e.querySelector('button').focus();return true}
export function schauAus(){if(!loge)return;const L=loge;loge=null;zeig=L.zeig;G.hour=L.h;G.rain=L.r;tagAlt=L.ta;G.himmel=false;G.joy=0;dick=1;warte=[];A.zt.array.fill(-99);A.zt.needsUpdate=true;pts.visible=false;document.getElementById('schau').hidden=true;document.body.classList.remove('schau');L.fertig()}
export function schauStep(dt){const L=loge;if(!L)return;if(zeig>=0){ablauf(dt,L);G.himmel=false;if(zeig>168)schauAus();return}
  const alt=L.rest,r=L.rest=alt-dt,n=Math.ceil(r);dick=3;G.hour=(24-Math.max(.01,r)/60)%24;if(r<=0)los0();else if(n<=10&&n<Math.ceil(alt)){schrift(L,String(n),n>3?44:58,n>3?0xffc02e:0xff5a4a,{sofort:1,l:1.05,still:1});X.sfx.glocke(.25)}}
export function schauKam(c){const s=Math.max(0,zeig),hoch=c.aspect<1,w=loge.w=(loge.w||0)+1;if(s>46&&s<72){const R=LM.rathaus,g=H(R[0],R[1]),a=.1+(s-46)*.022,d=hoch?100:118;c.position.set(R[0]+Math.sin(a)*d,g+26+(s-46)*.5,R[1]+Math.cos(a)*d);c.lookAt(R[0],g+(hoch?52:56),R[1]);c.fov=hoch?58:46}
  else{const u=s<=46?s/46:clamp((s-72)/96,0,1),b=s>72,n=hoch?0:-95;c.position.set(b?lk(10,-60,u)+Math.sin(u*3.14)*-50:-60+Math.sin(s*.05)*14,b?lk(46,72,u):lk(50,64,u),(b?lk(600,655,u):lk(655,615,u))+n);c.lookAt(-60,hoch?104:112,130);c.fov=hoch?63:42}
  c.updateProjectionMatrix();c.updateMatrixWorld()}
// Silvesternacht nach der echten Uhr: Ansagen, Countdown am Himmel, um Punkt null Uhr die große Schau. ?silvester=probe spielt sie sofort vor
const probe=q.get('silvester')==='probe';let ziel=probe?0:+new Date(jahr,0,1),rest=1e9,zeig=-1,takt=0,nr=0,gl=0,regen=0,bei=0;
const vorn=(P,d,u=0)=>{const b=blick(),x=clamp(P.x+Math.sin(b)*d+Math.cos(b)*u,M.X0+40,M.X0+M.WW-40),z=clamp(P.z+Math.cos(b)*d-Math.sin(b)*u,M.Z0+40,M.Z0+M.WH-40);return[x,Math.max(H(x,z),0),z]};
const schrift=(P,s,S,c,o)=>rakete(...vorn(P,310),{art:'text',s,h:112,S:S*1.45,c,...o}),frei_=()=>!loge&&!G.gp&&!G.mis&&!G.race;
function faecher(P,n,c,o={}){for(let i=0;i<n;i++){const u=i-(n-1)/2;rakete(...vorn(P,300+Math.abs(u)*8,u*54),{art:'kugel',c,h:128-Math.abs(u)*13,R:36,in:Math.abs(u)*.16,...o})}}
function goldregen(){const[x,z]=LM.rathaus,y=H(x,z)+67;for(let i=0,n=karg.an?4:16;i<n;i++){const s=i%2?1:-1,u=(Math.random()-.5)*27;stern(x+u,y,z+s*9.6,(Math.random()-.5)*1.5,1,s*(2+Math.random()*2.5),C.set(i%5?0xffc45a:0xfff2c8),T+Math.random()*.1,3+Math.random(),.95,.35,5,1,karg.an?0:2)}los();pts.visible=true;A.ende=Math.max(A.ende,T+5)}
function neujahr(dt,P){G.himmel=false;dick=1;if(!ziel){if(!probe)return false;ziel=Date.now()+45e3}if(zeig>170)return false;const r=(ziel-Date.now())/1000,alt=rest;rest=r;if(alt>9e8&&r<-600&&geld&&G.neuj!==jahr)setTimeout(()=>X.toast('Silvester verpasst? Im Pausemenü uff „Feierwerk“, do waart ach dei Neijohrsgeld!',8000),5000);if(r>64800||zeig<0&&r<-600)return false;
  if(zeig<0){const t=r>5400?`${Math.round(r/3600)} Stunde`:r>90?`${Math.round(r/60)} Minute`:'';if(alt>9e8&&t)setTimeout(()=>X.toast(`Heit is Silvester! Noch ${t} bis zum große Feierwerk. Kannsch net warte? Im Pausemenü laaft’s jetz schun.`,8000),5000);for(const m of[3600,1800,600,300,120])if(alt<9e8&&alt>m&&r<=m)X.toast(`Noch ${m/60} Minute bis Neijohr!`,5000);
    if(r>90)return false;G.himmel=r<13;dick=2;tagAlt=0;G.rw=0;G.rainT=Math.max(G.rainT||0,240);let d=(((r>60?23:24-r/60)-G.hour)%24+24)%24;if(d>12)d-=24;G.hour=(G.hour+d*Math.min(1,r>60?dt/Math.max(.1,r-60):dt*3)+24)%24;
    if(alt>60&&r<=60&&alt<9e8)X.toast('Noch ä Minut! Such dir ä freies Plätzel un bleib stehe!',5000);const n=Math.ceil(r);if(r>0){if(n<=10&&n<Math.ceil(alt)){schrift(P,String(n),n>3?44:58,n>3?0xffc02e:0xff5a4a,{sofort:1,l:1.05,still:1});X.sfx.glocke(.25);if(frei_())X.big(String(n),n===10?'Alle mitzähle!':'',850)}return r<14}
    los0()}
  return ablauf(dt,P)}
function los0(){zeig=0;takt=0;nr=0;gl=0;schau=gross=0;G.joy=G.t+165;if(frei_())X.big('Proscht Neijohr!',`E gudes neies ${jahr}, liewes Kaisersleise!`,5200);X.sfx.jubel?.();if(!loge)setTimeout(()=>sag(NEUJAHR),6500);
    for(const r of RN)rakete(r.x,r.y+.6,r.z,{h:70+r.i*3,R:26,in:r.i*.12});if(!probe&&(!loge||geld)&&G.neuj!==jahr){G.neuj=jahr;setTimeout(()=>{X.pay(jahr,'Neijohrsgeld');X.save()},loge?195e3:9000)}}
function ablauf(dt,P){G.himmel=true;dick=loge?2.7:1.9;const s=zeig+=dt,sp=karg.an?2.1:1;tagAlt=0;G.rw=0;let d=((s/60-G.hour)%24+24)%24;if(d>12)d-=24;G.hour=(G.hour+d*Math.min(1,dt*3)+24)%24;if(gl<12&&s>gl*2.2){gl++;X.sfx.glocke(.45)}
  if(s>45&&s<78&&(regen-=dt)<0&&LM.rathaus){regen=.1;goldregen()}
  if(s>15&&s<140&&(bei-=dt)<0){bei=.75*sp;rakete(...platz(P,1.45),{h:lerp(75,150,Math.random()),R:lerp(28,46,Math.random())})}
  const TX=[[5.3,String(jahr),46,0xffc02e],[31,'KAISERSLEISE',25,0x5ad0ff],[72,'PROSCHT!',26,0xff6fb0],[96,'HINNERPALZ',25,0x38e07a],[157,'E GUDES!',28,0xffd23a]];if(TX[nr]&&s>TX[nr][0]){const[,t,S,c]=TX[nr++];schrift(P,t,S,c,{l:4.6});takt=Math.max(takt,1.4);return true}
  if((takt-=dt)>0)return true;const F=BUNT[(s/3|0)%BUNT.length];
  if(s<15){takt=.24*sp;rakete(...platz(P,1.3),{h:lerp(80,150,Math.random()),R:lerp(30,48,Math.random())})}
  else if(s<45){takt=2*sp;faecher(P,karg.an?3:5,F,{art:(s/6|0)%2?'ring':'kugel'})}
  else if(s<72){takt=.85*sp;rakete(...platz(P,1.3),{art:'palme',R:50,h:lerp(95,150,Math.random())})}
  else if(s<98){takt=.75*sp;rakete(...platz(P,1.2),{art:pick(['herz','lach','doppel','ring']),R:42,h:lerp(85,140,Math.random())})}
  else if(s<128){takt=1.5*sp;faecher(P,karg.an?3:7,F,{in:0,art:(s/5|0)%2?'doppel':'kugel',R:31})}
  else if(s<152){takt=.16*sp;rakete(...platz(P,1.3),{art:s>140?'palme':undefined,R:lerp(34,56,Math.random()),h:lerp(80,155,Math.random())})}
  else if(s<156){takt=9;faecher(P,3,0xffb85a,{art:'palme',R:74,h:135})}else takt=1;
  if(s>170){nxt=4;if(!loge)X.toast('Des war’s! Nochmol gucke? Im Pausemenü uff „Feierwerk“.',6500)}return true}
export function feuerStep(dt){if(!pts)return;const P=X.P(),c=P.car;
  for(const r of RN){if(r.t>0){const d=hyp(r.x-P.x,r.z-P.z);r.t-=dt;if(r.t<=0){if(d<14)r.t=2;else stell(r,1)}continue}if(G.gp||G.mis?.care>0||G.fp||G.kan||c?.s.fly)continue;const d=hyp(r.x-P.x,r.z-P.z);if(d<(c?2.7:1.7)&&Math.abs(P.y-r.y)<1.6)zuend(r,P)}
  if(neujahr(dt,P))return;
  const h=G.hour,nacht=(world.night||0)>.75&&G.rain<.5,mn=h<.7;if(mn&&tagAlt!==0){if(tagAlt===1){schau=42;gross=saison?1:0;G.joy=G.t+20;if(!G.gp&&!G.mis&&!G.race){X.big(saison?'Proscht Neijohr!':'Mitternacht!',saison?'E gudes Neies, liewes Kaisersleise!':'Feierwerk iwwer Kaisersleise. Eefach so.',4200);X.sfx.glocke?.(.5);if(saison)setTimeout(()=>sag(NEUJAHR),4500)}}tagAlt=0}else if(!mn)tagAlt=1;
  if(schau>0)schau-=dt;const an=schau>0||nacht&&saison;if(!an)return;if((nxt-=dt)>0)return;const S=schau>0;nxt=(S?(schau<9?.22:.42):1.5)*(.6+Math.random()*(S?.9:1.9))*(karg.an?1.9:1);const p=platz(P,S?.85:1);
  if(S&&gross>0&&schau<30){const t=[String(jahr),'KAISERSLEISE','PROSCHT!'];const s=saison?t[gross-1]:'KAISERSLEISE';if(schau<30-(gross-1)*8){gross=gross>=3||!saison?0:gross+1;const b=X.blick(),x=P.x+Math.sin(b)*190,z=P.z+Math.cos(b)*190;rakete(x,H(x,z),z,{art:'text',s,h:88,S:23,c:pick([0xffc02e,0xff5a4a,0x5ad0ff])});return}}
  rakete(...p)}
