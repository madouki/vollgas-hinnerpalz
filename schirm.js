// Fallschirm: freier Fall durch Ringe, dann Schirm auf und zielgenau landen
import * as THREE from 'three';
import {Geo,hyp,lerp,clamp,angd,pick} from './util.js';
import * as M from './map.js';
const {H}=M;let X,G,ca,rm,lm,rauch=0,O=new THREE.Object3D();
export function initSchirm(x){X=x;G=x.G;// Gleitschirm: 16 pralle Luftkammern mit Profil, Stabilisatoren, Fangleinen und Gurten
  const g=new Geo(),n=16,F=[0xe0352b,0xff7a2a,0xffc21a,0xfff6e2],K=6,ch=t=>.46*Math.sin(Math.PI*Math.pow(t,.62)),P=(i,t,o)=>{const u=i/n,a=(u-.5)*2.2,k=1-.32*Math.pow(Math.abs(u-.5)*2,2.6),pr=Math.abs(Math.sin(u*n*Math.PI)),R=4.35+(o?ch(t)*k+pr*.13*Math.sin(Math.PI*Math.min(1,t*1.15+.12)):-.02-pr*.05);return[Math.sin(a)*R*.98,1.9+Math.cos(a)*R,(1.5-t*3)*k-.1]},V=(a,b,c,d,f)=>{g.quad(a,b,c,d,f);g.quad(d,c,b,a,f)};
  // Sonnenaufgang: Strahlen laufen von der Hinterkante nach vorn, Petrol als Saum, helle Naht je Kammer
  const farbe=(u,k)=>{const m=Math.abs(u-n/2);return k===K-1?0x1f6f8f:m<.5&&k<2?0xfff3c4:[0xfff0b8,0xffc92e,0xff8f24,0xe8412f][Math.floor((m+k*.8)/1.6)%4]};
  for(let i=0;i<n;i++)for(let h=0;h<4;h++){const u=i+h/4,v=u+.25;for(let k=0;k<K;k++){const a=k/K,b=(k+1)/K,c=farbe(u+.125,k);V(P(u,a,1),P(v,a,1),P(v,b,1),P(u,b,1),c);if(h%2===0)V(P(u+.5,a,0),P(u,a,0),P(u,b,0),P(u+.5,b,0),i%2?0xffe2a8:0xffd08a)}V(P(u,0,0),P(v,0,0),P(v,0,1),P(u,0,1),h===0||h===3?0xfff3dc:0x3a2030)}
  for(let i=1;i<n;i++)for(let k=0;k<K;k++){const a=P(i,k/K,1),b=P(i,(k+1)/K,1);g.beam([a[0],a[1]+.012,a[2]],[b[0],b[1]+.012,b[2]],.017,0xfff3dc)}
  for(const q of[0,n])for(let k=0;k<K;k++)V(P(q,k/K,0),P(q,(k+1)/K,0),P(q,(k+1)/K,1),P(q,k/K,1),0x1f6f8f);
  for(let i=0;i<=n;i+=2)for(const[t,z]of[[.08,.1],[.42,0],[.85,-.1]]){const q=i<n/2?-1:1,b=P(i,t,0),kn=[q*.62,3.1,z*2];g.beam(b,kn,.009,0xf4efe3);if(i%4===0)g.beam(kn,[q*.25,1.62,z],.012,0x3a4146)}
  for(const q of[-1,1]){g.beam([q*.62,3.1,.2],[q*.24,1.4,.05],.03,0x1f6f8f);g.beam([q*.62,3.1,-.2],[q*.24,1.4,-.05],.03,0x1f6f8f);g.ball(q*.42,2.2,-.14,.07,0xe0352b,1,1)}g.box(0,.75,-.3,.5,.6,.2,0,0xe0352b);
  // Elwetritsch auf der Kappe
  g.ball(0,6.93,-.35,.42,0x3f7a5c,.35,1);g.beam([0,6.96,0],[0,6.98,.5],.16,0x3f7a5c,.12);g.ball(0,7,.62,.2,0x3f7a5c,.5,1);g.beam([0,7,.78],[0,6.98,1.05],.08,0xf08a1e,.02);
  // Bänder an den Ohren
  for(const q of[0,n])for(const o of[-.16,.16]){const e=P(q,.96,0);for(let k=0;k<9;k++){const z0=e[2]-k*.34,z1=z0-.34,c=o<0?0xff6a2a:0xffd23a,w=.13*(1-k/11);V([e[0]+o,e[1]+w,z0],[e[0]+o,e[1]+w,z1],[e[0]+o,e[1]-w,z1],[e[0]+o,e[1]-w,z0],c)}}
  // Steuerleinen mit gelben Griffen
  for(const q of[-1,1]){for(const i of q<0?[1,3,5]:[n-1,n-3,n-5])g.beam(P(i,1,0),[q*.6,3.3,-.35],.008,0xffd23a);g.beam([q*.6,3.3,-.35],[q*.5,2.05,-.08],.012,0xffd23a);g.ball(q*.5,2,-.08,.075,0xffc21a,1,1)}
  const mt=x.mat.clone(),alt=x.mat.onBeforeCompile;mt.side=2;mt.onBeforeCompile=(q,r)=>{alt?.call(mt,q,r);Object.assign(q.uniforms,SU);q.vertexShader='uniform float sT,sL,sR,sO;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
{float top=smoothstep(4.2,5.,position.y),tf=smoothstep(.3,-1.5,position.z)*top,rb=max(0.,-position.z-1.75);float br=position.x<0.?sR:sL;br*=smoothstep(0.,1.4,abs(position.x));
transformed.y+=tf*(sin(sT*12.+position.x*2.6)*.055+sin(sT*19.-position.x*5.)*.025)-tf*br*.95;transformed.z+=tf*br*.35;
vec2 d=position.xy-vec2(0.,1.9);transformed.xy+=normalize(d+1e-4)*top*sin(sT*3.4+abs(position.x)*1.7)*.045;transformed.x*=1.+sin(sT*2.3)*.014*top;
transformed.y+=sin(sT*10.+position.z*3.2)*rb*.24;transformed.x+=cos(sT*7.+position.z*2.6)*rb*.16;
float a=abs(position.x)/4.4,o=smoothstep(a*.5,a*.5+.5,sO),up=smoothstep(1.7,5.5,position.y);transformed.x*=mix(.14,1.,o);transformed.y+=(1.-o)*up*(sin(position.x*7.+sT*30.)*.35+.5);transformed.z=mix(transformed.z*.35-up*.6+sin(position.x*5.+sT*24.)*.25*up,transformed.z,o);}`)};mt.customProgramCacheKey=()=>'schirm';
  ca=new THREE.Mesh(g.build(),mt);ca.castShadow=true;ca.visible=false;x.scene.add(ca);
  const t=new THREE.TorusGeometry(8,.55,10,40);t.rotateX(Math.PI/2);rm=new THREE.InstancedMesh(t,new THREE.MeshBasicMaterial({color:0xffc21a,toneMapped:false}),12);rm.count=0;rm.frustumCulled=false;x.scene.add(rm);
  // Landevorschau: Ring dort, wo Dabbes bei diesem Kurs aufkommt
  const l=new THREE.RingGeometry(1.7,2.5,32),l2=new THREE.CircleGeometry(.6,16);l.rotateX(-Math.PI/2);l2.rotateX(-Math.PI/2);lm=new THREE.Mesh(l,new THREE.MeshBasicMaterial({color:0x5cff8a,transparent:true,opacity:.9,depthTest:false,toneMapped:false,fog:false}));lm.add(new THREE.Mesh(l2,lm.material));lm.renderOrder=9;lm.visible=false;x.scene.add(lm)}
const SU={sT:{value:0},sL:{value:0},sR:{value:0},sO:{value:1}};let fall=null;
// Nach dem Aufsetzen sackt die Kappe hinter Dabbes zusammen
export function nach(dt){if(!fall)return;fall.t+=dt;const u=Math.min(1,fall.t/1.15),e=u*u*(3-2*u);SU.sT.value+=dt;SU.sO.value=1-e*.45;SU.sL.value=SU.sR.value=e*.8;ca.position.set(fall.x-Math.sin(fall.a)*e*3.4,fall.y-e*.3,fall.z-Math.cos(fall.a)*e*3.4);ca.rotation.set(-e*1.42,fall.a,Math.sin(fall.t*5)*.08*(1-e),'YXZ');ca.scale.set(1,1-e*.12,1-e*.5);if(fall.t>1.9){const k=Math.max(0,1-(fall.t-1.9)*2.5);ca.scale.multiplyScalar(Math.max(.01,k));if(!k){fall=null;ca.visible=false;SU.sO.value=1;SU.sL.value=SU.sR.value=0}}}
export function weg(){if(ca)ca.visible=false;fall=null;if(lm)lm.visible=false;if(rm)rm.count=0}
export function start(S,s,P){fall=null;SU.sO.value=1;SU.sL.value=SU.sR.value=0;const[tx,tz]=s.schirm,a=s.von??2.4,d=230,q=S.sp={tx,tz,r:s.r||45,auf:0,vx:0,vz:0,vy:-4,t:0,got:0,rg:[]};P.x=tx+Math.sin(a)*d;P.z=tz+Math.cos(a)*d;P.y=H(P.x,P.z)+(s.h||340);P.yaw=a+Math.PI;P.gr=false;P.v=0;X.cam(P.yaw,.62);const h0=P.y,hz=H(tx,tz);for(let i=0;i<9;i++){const u=(i+1)/9.6,w=Math.sin(i*1.9)*20;q.rg.push({x:lerp(P.x,tx,u)+Math.cos(a)*w*(1-u*.6),z:lerp(P.z,tz,u)-Math.sin(a)*w*(1-u*.6),y:lerp(h0,hz+14,Math.pow(u,.86)),d:0})}}
// liefert 1, sobald gut gelandet
export function lauf(S,s,P,I,dt,camYaw){const q=S.sp;q.t+=dt;const bo=H(P.x,P.z),h=P.y-bo;P.v=0;P.gr=false;P.vy=0;P.hupf=q.auf?'schirm':'fall';P.zug=I.x;P.fl=q.fl;
  if(!q.auf){const l=Math.min(1,hyp(I.x,I.y)),a=camYaw+Math.atan2(-I.x,I.y);let wx=l>.05?Math.sin(a)*31*l:0,wz=l>.05?Math.cos(a)*31*l:0;
    // sanfter Sog zur Ringmitte, damit knappe Treffer sitzen
    const nr=q.rg.find(r=>!r.d&&r.y<P.y-1);if(nr){const dx=nr.x-P.x,dz=nr.z-P.z,d=hyp(dx,dz);if(d<30&&d>.5){const k=(l>.05?7:11)*Math.min(1,d/9);wx+=dx/d*k;wz+=dz/d*k}}
    const k=1-Math.exp(-dt*3.4);q.vx=lerp(q.vx,wx,k);q.vz=lerp(q.vz,wz,k);q.vy=lerp(q.vy,-37,1-Math.exp(-dt*1.2));if(hyp(q.vx,q.vz)>3)P.yaw+=angd(Math.atan2(q.vx,q.vz)-P.yaw)*(1-Math.exp(-dt*5));P.tilt=lerp(P.tilt||0,1.15,dt*3);if(Math.random()<.5)X.puff(P.x+(Math.random()-.5)*3,P.y-2,P.z+(Math.random()-.5)*3,q.vx*.5,-6,q.vz*.5,.35,.07,.02,0xffffff,.5);if(I.hb&&q.t>.8||h<62){q.auf=1;q.vy=-20;q.dr=0;q.sp=Math.max(10,hyp(q.vx,q.vz)*.6);q.oa=0;q.ps=.75;q.pv=0;X.sfx.throw?.();X.sfx.boom();X.toast('Schirm uff! Links/rechts lenken, vor: schneller, zurück: bremsen. Kurz vorm Boden bremsen = weich',4600)}}
  else{P.tilt=lerp(P.tilt||0,0,dt*5);const zd=hyp(q.tx-P.x,q.tz-P.z);
    // Kurve baut sich weich auf; ohne Lenken dreht der Schirm sachte zum Ziel
    let w=-I.x*1.75;if(Math.abs(I.x)<.08&&zd>7)w=clamp(angd(Math.atan2(q.tx-P.x,q.tz-P.z)-P.yaw)*.75,-.42,.42);q.dr=lerp(q.dr||0,w,1-Math.exp(-dt*5));P.yaw+=q.dr*dt;
    const fl=I.y<0&&h<11,v=fl?5:12+(I.y>0?8:0)-(I.y<0?7.5:0);q.sp=lerp(q.sp??11,v,1-Math.exp(-dt*(fl?3.2:2)));const kv=1-Math.exp(-dt*4.5);q.vx=lerp(q.vx,Math.sin(P.yaw)*q.sp,kv);q.vz=lerp(q.vz,Math.cos(P.yaw)*q.sp,kv);q.vy=lerp(q.vy,(fl?-2.1:I.y>0?-10.5:I.y<0?-4.2:-6.8)-Math.abs(q.dr)*1.6,1-Math.exp(-dt*(fl?5:2.8)));q.fl=fl;q.li=lerp(q.li||0,-q.dr*.42,1-Math.exp(-dt*5));X.cam(null,null,P.yaw+q.dr*.25);
    rauch-=dt;if(rauch<0){rauch=.05;const s=Math.sin(P.yaw),c=Math.cos(P.yaw);for(const e of[-1,1])X.puff(P.x+c*e*.4-s*.3,P.y+.3,P.z-s*e*.4-c*.3,0,.2,0,1.6,.22,.5,e>0?0xff8a3a:0xffd23a,.55)}
    const t=Math.min(26,h/Math.max(2,-q.vy)),lx=P.x+q.vx*t,lz=P.z+q.vz*t,tr=hyp(lx-q.tx,lz-q.tz);lm.visible=h>3;lm.position.set(lx,H(lx,lz)+.5,lz);lm.scale.setScalar(1.2+h*.018);lm.material.color.setHex(tr<14?0x5cff8a:tr<q.r?0xffd23a:0xff5a4a)}
  P.x+=q.vx*dt;P.z+=q.vz*dt;P.y+=q.vy*dt;P.x=clamp(P.x,M.X0+20,M.X0+M.WW-20);P.z=clamp(P.z,M.Z0+16,M.Z0+M.WH-16);M.collide(P.x,P.z,.6,P.y,(a,b,d)=>{if(d<5){P.x+=a*d;P.z+=b*d}});
  ca.visible=!!q.auf;if(q.auf){// Öffnen: Leinen straffen, Kammern füllen sich von der Mitte, Kappe schießt vor, Dabbes schwingt nach
    q.auf=2;q.oa+=dt;const o=Math.min(1,q.oa/.95),ov=1+Math.exp(-q.oa*3.2)*Math.sin(Math.max(0,q.oa-.55)*11)*.16*(q.oa>.55?1:0),st=Math.min(1,q.oa/.28),br=I.y<0?(q.fl?1:.5):0;SU.sT.value+=dt*(1+Math.min(1,q.sp/20)*.5);SU.sO.value=o;const kb=Math.min(1,dt*6);SU.sL.value=lerp(SU.sL.value,Math.max(0,-I.x)*.75+br,kb);SU.sR.value=lerp(SU.sR.value,Math.max(0,I.x)*.75+br,kb);
    ca.scale.set(ov,(.35+.65*st)*(2-ov),ov);ca.position.set(P.x,P.y,P.z);q.ni=lerp(q.ni||0,q.fl?-.34:I.y>0?.2:I.y<0?-.14:0,Math.min(1,dt*4));
    // Pendel längs: Ruck beim Öffnen, Ausflaren und Böen regen es an
    q.pv+=(-q.ps*9-q.pv*1.5+(q.fl?-1.6:0)+Math.sin(q.t*1.3)*.25)*dt;q.ps+=q.pv*dt;const rx=q.ni+q.ps*.42+Math.sin(q.t*2.1)*.02,rz=(q.li||0)+Math.sin(q.t*1.6)*.03+Math.sin(q.oa*8)*.22*Math.exp(-q.oa*1.8);ca.rotation.set(rx-.1*Math.exp(-q.oa*2),P.yaw,rz,'YXZ');P.rx=rx*.9-q.ps*.25;P.rz=rz;if(q.oa<.7)for(let i=0;i<2;i++)X.puff(P.x+(Math.random()-.5)*4,P.y+5+Math.random()*2,P.z+(Math.random()-.5)*4,(Math.random()-.5)*5,3,(Math.random()-.5)*5,.5,.4,1.4,0xffffff,.55)}else{P.rz=lerp(P.rz||0,-I.x*.45,Math.min(1,dt*5));P.rx=Math.sin(q.t*3)*.05}
  let n=0;for(const r of q.rg){if(!r.d&&Math.abs(r.y-P.y-1)<2.5+Math.abs(q.vy)*dt&&hyp(r.x-P.x,r.z-P.z)<8.6){r.d=1;q.got++;X.sfx.glas(Math.min(12,q.got+1));X.pay(15);X.trick(`Himmelsring ${q.got}`,30);for(let i=0;i<20;i++){const a=i/20*6.28;X.puff(r.x+Math.cos(a)*7,r.y,r.z+Math.sin(a)*7,(Math.random()-.5)*3,q.vy*.5,(Math.random()-.5)*3,.8,.3,.08,pick([0xffd75a,0xffffff,0xff9a1e]),1,2)}}if(r.d||r.y>P.y+14)continue;O.position.set(r.x,r.y,r.z);O.rotation.set(0,G.t,0);O.scale.setScalar(1);O.updateMatrix();rm.setMatrixAt(n++,O.matrix)}rm.count=n;rm.instanceMatrix.needsUpdate=true;
  const d=hyp(P.x-q.tx,P.z-q.tz);S.cur.txt=q.auf?`Lande im Zielkreis: noch ${Math.round(d)} m${h<16?' · Jetzt bremsen!':''}`:`Fall durch die Ringe (${q.got}). Leertaste: Schirm auf`;
  if(P.y<=bo+.05){P.y=bo;P.tilt=P.rx=P.rz=0;P.hupf=null;const war=q.auf;weg();if(war){fall={t:0,x:P.x,y:P.y,z:P.z,a:P.yaw};ca.visible=true}for(let i=0;i<20;i++)X.puff(P.x,P.y+.2,P.z,(Math.random()-.5)*6,1.5,(Math.random()-.5)*6,.8,.4,1,0xd8d0c0,.6);if(d<q.r){const weich=q.vy>-3.4,b=(d<5?200:d<14?100:40)+(weich?50:0);if(weich)X.trick('Butterweich',60);X.pay(b);X.sfx.good();X.big(d<5?'Volltreffer!':d<14?'Punktlandung':'Gelandet!',`${d.toFixed(0)} m neben der Mitte, ${q.got} Ringe: +${b} €`,2800);S.sp=null;return 1}X.sfx.bad();X.toast(`${Math.round(d)} m daneben. Nochemol, vun owwe!`,3000);start(S,s,P)}
  return 0}
