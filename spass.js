// Freies Fahren: Turbo, Trick-Kombos, Rampen, Dubbegläser, Fische-Jagd und spontane Ereignisse
import * as THREE from 'three';
import {Geo,rng,hyp,lerp,clamp,angd,pick,Hash} from './util.js';
import * as M from './map.js';
import {fische,world} from './world.js';
import {SPASS} from './missions.js';
const {H}=M,$=i=>document.getElementById(i);let X,G,coins=[],cm,rampen=[],T={p:0,n:0,t:0,l:''},O=new THREE.Object3D(),dr=0,air=0,cHash=new Hash(24),rH=new Hash(24);
const farbe=new THREE.Color();
export function initSpass(x){X=x;G=x.G;G.turbo=.5;G.fische??=[];const r=rng(909),g=new Geo(); // goldenes Dubbeglas
  g.cyl(0,0,0,.24,.32,.72,10,0xffc62e,false);g.cyl(0,.0,0,.24,.24,.03,14,0xd99a12);g.cyl(0,.56,0,.3,.31,.12,14,0xfff6dc);for(let j=0;j<3;j++)for(let i=0;i<8;i++){const a=i/8*6.283+j*.39,q=.265+j*.026;g.ball(Math.sin(a)*q,.14+j*.17,Math.cos(a)*q,.05,0xfff0a8,1,0)}
  const C=(x,z,h=.55,y)=>{if(!y&&M.inSolid(x,z,H(x,z)+1))return;const c={x,z,y:(y??H(x,z))+h,i:coins.length,t:0};coins.push(c);cHash.add(c,x,z,1)};
  const E=M.edges.filter(e=>e.osm&&e.len>42&&e.type!=='fuzo');E.forEach((e,k)=>{if(k%3)return;const o=(M.lanes(e)||[0])[0];for(let i=0;i<5;i++){const p=M.along(e,e.len*.5-8+i*4,o,1);C(p.x,p.z)}});
  // Rampen am Straßenrand, dahinter ein Bogen aus Gläsern
  const w=new Geo(),L=[...E.filter(e=>e.h&&(e.T||0)>11&&e.len>74),...M.edges.filter(e=>e.type==='b'&&e.len>120)];L.forEach((e,k)=>{if(rampen.length>30||(e.osm?k%2:k%3))return;const off=(e.T||e.w)/2-(e.osm?2.1:1.7),p=M.along(e,e.len*(.3+r()*.15),off,1),yaw=p.yaw,s=Math.sin(yaw),c=Math.cos(yaw);if(rampen.some(q=>hyp(q.x-p.x,q.z-p.z)<120)||M.inSolid(p.x+s*3,p.z+c*3,H(p.x,p.z)+.8))return;const y=H(p.x,p.z)+.1,R={x:p.x,z:p.z,y,yaw,s,c};rampen.push(R);rH.add(R,p.x,p.z,5);
    const P=(a,b,o)=>[p.x+c*a+s*o,y+b,p.z-s*a+c*o],W=1.7,l=4.6,h=1.25;for(let i=0;i<6;i++){const a0=-W+i*W/3,a1=a0+W/3;w.quad(P(a0,0,0),P(a1,0,0),P(a1,h,l),P(a0,h,l),i%2?0xc8905a:0xb87d48)}for(const q of[-1,1]){q>0?w.tri(P(W,0,0),P(W,0,l),P(W,h,l),0x8a5a34):w.tri(P(-W,0,l),P(-W,0,0),P(-W,h,l),0x8a5a34)}w.quad(P(W,0,l),P(-W,0,l),P(-W,h,l),P(W,h,l),0x7a4e2c);for(let i=0;i<3;i++){const o=1+i*1.1,b=o/l*h+.02;w.quad(P(-.5,b,o),P(0,b+.12,o+.45),P(0,b+.22,o+.8),P(-.5,b+.1,o+.35),0xf7c600);w.quad(P(0,b+.12,o+.45),P(.5,b,o),P(.5,b+.1,o+.35),P(0,b+.22,o+.8),0xf7c600)}
    for(let i=0;i<6;i++){const o=l+2+i*3.1,u=i/5;C(p.x+s*o,p.z+c*o,1.5+Math.sin(u*Math.PI*.8+.35)*1.9)}});
  const rm=new THREE.Mesh(w.build(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:2}));rm.castShadow=rm.receiveShadow=true;X.scene.add(rm);
  for(const q of(world.daecher||[]).filter((_,i)=>i%5===0).slice(0,24))for(let i=0;i<4;i++)C(q[0]+(i%2?1.6:-1.6),q[1]+(i>1?1.6:-1.6),.6,q[2]);
  cm=new THREE.InstancedMesh(g.build(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.5,emissive:0xffa800,emissiveIntensity:.28,envMapIntensity:1.6}),coins.length);cm.frustumCulled=false;O.scale.setScalar(0);O.updateMatrix();for(const c of coins)cm.setMatrixAt(c.i,O.matrix);X.scene.add(cm)}
export const fischListe=()=>fische;export const rampe=()=>rampen;export const glaeser=()=>coins;
export function trick(n,p){T.p+=p;T.n++;T.t=2.6;T.l=n;G.turbo=Math.min(1,G.turbo+p/520);zeig()}
const mal=()=>Math.min(10,1+Math.floor(T.n/2));
function zeig(){const e=$('trick');e.children[0].textContent=T.l;e.children[1].textContent=T.p+(mal()>1?' × '+mal():'');e.classList.add('an');e.classList.remove('hopp');void e.offsetWidth;e.classList.add('hopp')}
export function kracht(){if(T.p>40){T.p=T.n=0;T.l='Kombo futsch!';$('trick').children[0].textContent=T.l;$('trick').children[1].textContent='';T.t=.9}}
function ende(){const s=T.p*mal();if(s>=60){const e=Math.max(1,Math.round(s/25));X.pay(e);const b=G.best.Kombo||0;if(s>b){G.best.Kombo=s;if(b)X.toast(`Neuer Kombo-Rekord: ${s} Punkte, +${e} €`);else X.toast(`Kombo ${s} Punkte, +${e} €`)}else X.toast(`Kombo ${s} Punkte, +${e} €`)}T.p=T.n=0;$('trick').classList.remove('an')}
export function spassStep(dt,I,keys){const P=X.P(),c=P.car,v=c?hyp(c.vx,c.vz):0;
  if(T.t>0&&(T.t-=dt)<=0)ende();
  // Turbo in jedem Auto
  const will=c&&!c.s.fly&&c.hp>0&&(keys.ShiftLeft||keys.ShiftRight||keys.Turbo);if(will&&G.turbo>.02&&!c.air){G.turbo=Math.max(0,G.turbo-dt*.34);c.tb=1.42;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);if(c.vf<c.s.max*1.4){c.vx+=s*17*dt;c.vz+=k*17*dt}for(const q of[-1,1])if(Math.random()<.8)X.puff(c.x-s*(c.s.l/2+.1)+k*q*.35,c.y+.35,c.z-k*(c.s.l/2+.1)-s*q*.35,-s*5+c.vx*.7,.3,-k*5+c.vz*.7,.22,.34,.08,pick([0xffd27a,0xff8a3a,0x7fc8ff]),1);if(!G.tbs){G.tbs=1;X.sfx.rocket()}}else{if(c)c.tb=lerp(c.tb||1,1,Math.min(1,dt*2));G.tbs=0;G.turbo=Math.min(1,G.turbo+dt*.022)}
  if(c&&!c.s.fly){ // Drift, Luft, haarscharf
    if(!c.air&&Math.abs(c.vl)>4.6&&v>9){dr+=dt;if(dr>.55){dr-=.35;trick(pick(['Drift','Quer durch Lautre','Reifegummi-Kunst']),12)}}else dr=Math.max(0,dr-dt*2);
    if(c.air)air+=dt;else{if(air>.5){trick(air>1.2?`Rakete-Hopser ${air.toFixed(1)} s`:`Luftsprung ${air.toFixed(1)} s`,Math.round(air*70))}air=0}
    if(v>12)for(const o of G.cars){if(o===c||o.mode!=='traffic'||o.nm>G.t)continue;const dx=o.x-c.x,dz=o.z-c.z,s=Math.sin(c.yaw),k=Math.cos(c.yaw),f=dx*s+dz*k,l=Math.abs(dx*k-dz*s);if(Math.abs(f)<2.4&&l>(c.s.w+o.s.w)/2&&l<(c.s.w+o.s.w)/2+1.15&&hyp(o.vx-c.vx,o.vz-c.vz)>8){o.nm=G.t+4;trick(pick(['Haarscharf!','Do hot net viel gfehlt','Millimeterarbeit']),25)}}
    for(const R of rH.at(c.x,c.z)){const dx=c.x-R.x,dz=c.z-R.z,o=dx*R.s+dz*R.c,a=dx*R.c-dz*R.s,fw=c.vx*R.s+c.vz*R.c;if(Math.abs(a)>1.9||o<-c.s.l/2||o>5||c.y>R.y+2)continue;const u=clamp((o+c.s.l*.3)/4.6,0,1);if(fw>5&&!c.air){c.y=Math.max(c.y,R.y+u*1.25);c.g.position.y=c.y;if(o>3.2){c.air=1;c.y+=.12;c.vy=3.6+fw*.27;X.sfx.hop();if(c===P.car)trick('Abflug!',15)}}else if(fw<-2&&o>2.5&&!c.air){c.vx*=-.3;c.vz*=-.3}}}
  // Gläser drehen und einsammeln
  let nn=0;for(const q of coins){const d=Math.abs(q.x-P.x)+Math.abs(q.z-P.z);if(q.t){if((q.t-=dt)<=0)q.t=0}if(q.t||d>[170,120,90,65][G.q])continue;const on=1;O.position.set(q.x,q.y+(on?Math.sin(G.t*3+q.i)*.09:0),q.z);O.rotation.y=G.t*2.4+q.i*.7;O.scale.setScalar(on?1:0);O.updateMatrix();cm.setMatrixAt(nn++,O.matrix);if(on&&d<4){const rr=c?c.s.w/2+1.1:1.1;if(hyp(q.x-P.x,q.z-P.z)<rr+(c?.5:0)&&Math.abs(q.y-P.y-.7)<2.1)nimm(q,P)}}cm.count=nn;cm.instanceMatrix.needsUpdate=true;
  for(const f of fische)if(!G.fische.includes(f.n)&&hyp(f.x-P.x,f.z-P.z)<(c?5.5:3.4)&&v<14){G.fische.push(f.n);const n=G.fische.length,all=n===fische.length;X.pay(all?1500:80);X.sfx.good();X.big(all?'Alle Fische gfunne!':'Fisch gfunne',all?'Ehrennadel vom Fischerring und 1500 €':`„${f.n}“ · ${n} von ${fische.length} · +80 €`,3000);for(let i=0;i<26;i++)X.puff(f.x,f.y||H(f.x,f.z)+2,f.z,(Math.random()-.5)*8,3+Math.random()*4,(Math.random()-.5)*8,1.1,.22,.12,pick([0x2f7fb8,0xf7c600,0xe0452a]),1,9);X.save()}
  ereignis(dt,P)}
function nimm(q,P){q.t=80;G.glas=(G.glas||0)+1;G.money+=2;G.turbo=Math.min(1,G.turbo+.07);X.sfx.glas((G.gk=G.t-(G.gt||-9)<1.6?Math.min(12,(G.gk||0)+1):0));G.gt=G.t;for(let i=0;i<5;i++)X.puff(q.x,q.y+.3,q.z,(Math.random()-.5)*3,2+Math.random()*2,(Math.random()-.5)*3,.5,.14,.05,0xffd75a,1,6);if(T.p)trick('Dubbeglas',5);if(G.glas%50===0){X.pay(100);X.big(G.glas+' Dubbegläser','Der Schorsch spendiert 100 €',2200)}}
// Ereignisse: kommen von allein, dürfen ignoriert werden
let nx=38;export const evTxt=()=>G.ev;
export function evEnde(ok,why){const e=G.ev;if(!e)return;G.ev=null;nx=34+Math.random()*30;X.ziel(null);if(e.car&&G.cars.includes(e.car))e.car.mode='wreck';if(ok){X.pay(e.lohn);X.sfx.good();X.big(e.gut,`+${e.lohn} €`,2400);G.turbo=1;G.joy=G.t+3;if(e.dank)X.funk(e.dank)}else if(why){X.sfx.bad();X.toast(why)}}
function ereignis(dt,P){const e=G.ev,stoer=G.mis||G.taxi||G.race;if(e&&stoer)return evEnde(0);if(!e){if(stoer||G.heat>0||!P.car||P.car.s.fly||P.car.k==='robbi'||M.cityD(P.x,P.z)>60)return;if((nx-=dt)<0)starte(P);return}
  e.t-=dt;if(e.art==='eil'){if(hyp(P.x-e.x,P.z-e.z)<9)return evEnde(1)}
  else if(e.art==='sau'){const c=e.car;if(!G.cars.includes(c))return evEnde(0,'Der Saumagen hat sich verdünnisiert.');c.ball.rotation.x+=c.vf*dt/1.75;X.fahr(c,e.x,e.z,dt,hyp(c.x-P.x,c.z-P.z)>70?7:13);if(c.hits>(e.h||0)){e.h=c.hits;X.sag(c,pick(['Blobb!','Boing!','Der federt!']));trick('Saumagen-Schubser',30)}if(c.hits>=3)return evEnde(1)}
  else if(e.art==='duell'){const c=e.car;if(!G.cars.includes(c))return evEnde(0,'De Schorsch is ausgstiege.');X.fahr(c,e.x,e.z,dt,clamp(P.car?.s.max*.62||20,17,25)*(hyp(c.x-e.x,c.z-e.z)<hyp(P.x-e.x,P.z-e.z)-30?.75:1.05));if(hyp(P.x-e.x,P.z-e.z)<11)return evEnde(1);if(hyp(c.x-e.x,c.z-e.z)<12)return evEnde(0,'De Schorsch war schneller. Er hupt. Lang.')}
  if(e.t<=0)evEnde(0,e.zu)}
export function starte(P,art){art??=pick(['eil','eil','sau','duell'].filter(a=>a!==G.lev));G.lev=art;let q=null;for(let i=0;i<40&&!q;i++){const a=Math.random()*6.283,d=260+Math.random()*190,x=P.x+Math.sin(a)*d,z=P.z+Math.cos(a)*d;if(M.cityD(x,z)>0)continue;const e=M.nearEdge(x,z,'city');if(e.e.osm&&hyp(e.x-P.x,e.z-P.z)>200)q=e}if(!q)return nx=10;const d=hyp(q.x-P.x,q.z-P.z),e=G.ev={art,x:q.x,z:q.z};
  if(art==='eil')Object.assign(e,{n:'Eilbestellung',txt:'Bring die heiße Ladung ans Ziel',t:18+d/9.5,lohn:70+Math.round(d/8),gut:'Noch heiß!',zu:'Kalt geworden. De Hund hot sich gfreut.'});
  else{const s=Math.sin(P.yaw),k=Math.cos(P.yaw),n=M.nearEdge(P.x+s*26,P.z+k*26,'city'),c=X.spawn(art==='sau'?'suv':'van',n.x,n.z,art==='sau'?0:undefined);c.yaw=Math.atan2(q.x-c.x,q.z-c.z);c.hits=0;c.need=99;c.mode='target';e.car=c;if(art==='sau'){c.hp=9999;X.saumagen(c);Object.assign(e,{n:'Saumagen-Alarm',txt:'Schubs den ausgebüxten Saumagen dreimal an',t:70,lohn:150,gut:'Saumage gstoppt!',zu:'Der Saumagen macht jetzt Urlaub in Frankreich.'})}else Object.assign(e,{n:'Duell mit Schorsch',txt:'Sei vor dem Schorle-Express am Ziel',t:22+d/7,lohn:160,gut:'Gewunne!',zu:'Zu lang gebraucht. Schorle is schal.'})}
  X.ziel(e.car&&art==='sau'?e.car:e);const l=SPASS[art];if(l)X.funk(pick(l.an));e.dank=l&&pick(l.gut);X.big(e.n,e.txt,2200)}
