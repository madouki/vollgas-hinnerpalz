// Drohne-Parcours: Geschicklichkeitsflug mit dem Schnook rund um die Innenstadt
import * as THREE from 'three';
import {Geo,hyp,clamp,lerp,pick} from './util.js';
import * as M from './map.js';
import {stell,raeum} from './luft.js';
const {H,LM}=M,N='Drohne-Parcours';let X,G,K=null,wm,wa,tg,fg,pl;
export const START=()=>[LM.rathaus[0]+34,LM.rathaus[1]+36];
export function initKurs(x){X=x;G=x.G}
// höchster Bau im Umkreis
const dach=(x,z,r=9)=>{let y=H(x,z);for(const[a,b]of[[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]]){let h=H(x+a,z+b);while(h<150&&M.inSolid(x+a,z+b,h))h+=2;y=Math.max(y,h)}return y};
const ART=['ring','hub','tor','pendel','puls','schwenk','tor'];
const TXT={ring:'',hub:'Der hibbelt!',tor:'Zwische die Werscht!',pendel:'Achtung, Worscht!',puls:'Der werd eng!',schwenk:'Der schaukelt!'};
function bau(){const[sx,sz]=START(),W=[[sx,sz],[LM.theater[0]+4,LM.theater[1]+34],[LM.museum[0]-34,LM.museum[1]+26],[LM.museum[0]+50,LM.museum[1]+40],[LM.martin[0]+44,LM.martin[1]+12],[LM.brunnen[0]-6,LM.brunnen[1]+18],[52,112],[LM.stift[0]+26,LM.stift[1]+46],[LM.stift[0]-44,LM.stift[1]+22],[LM.stift[0]-30,LM.stift[1]-44],[LM.schiller[0]+34,LM.schiller[1]-12],[LM.schiller[0]-40,LM.schiller[1]+18],[LM.mall[0]-10,LM.mall[1]+50],[LM.mall[0]-62,LM.mall[1]-30],[LM.japan[0]+16,LM.japan[1]+44],[LM.rathaus[0]-50,LM.rathaus[1]-58],[LM.rathaus[0]+30,LM.rathaus[1]-62]];
  const c=new THREE.CatmullRomCurve3(W.map(([x,z])=>new THREE.Vector3(x,0,z)),true,'centripetal'),L=c.getLength(),n=Math.round(L/82),q=[];
  if(!wm){const g=new Geo();for(const y of[0]){const t=new THREE.TorusGeometry(7.4,.85,12,48);g.add(t,0xff7a1f);for(let i=0;i<12;i++){const s=new THREE.TorusGeometry(7.4,.9,12,5,Math.PI/12);s.rotateZ(i*Math.PI/6);g.add(s,0xfff8e6)}}tg=g.build();
    const w=new Geo();for(const s of[-1,1]){const k=new THREE.CapsuleGeometry(1.5,22,8,18);k.translate(s*8.4,-4,0);w.add(k,0xc4452f);for(let i=0;i<5;i++){const r=new THREE.TorusGeometry(1.52,.17,8,22);r.rotateX(Math.PI/2);r.translate(s*8.4,-13+i*4.6,0);w.add(r,0xffe352)}w.ball(s*8.4,8.6,0,.6,0xf7e3a4,1,1)}w.box(0,8.4,0,16.6,2,.35,0,0x6a2fb5);for(let i=0;i<6;i++)w.box(-7+i*2.8,8.45,0,1.3,1.1,.5,0,i%2?0xffe352:0xfff8e6);wa=w.build();
    const p=new Geo(),s=new THREE.CapsuleGeometry(1,3.4,8,18);s.rotateZ(Math.PI/2);s.translate(0,-9,0);p.add(s,0xb05a3a);p.beam([0,0,0],[0,-8,0],.12,0x3a4146);p.ball(0,0,0,.6,0xf7b81a,1,1);pl=p.build();
    fg=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0xffb01f,emissiveIntensity:.55});wm=new THREE.MeshLambertMaterial({vertexColors:true})}
  for(let i=1;i<n;i++){const u=i/n,p=c.getPointAt(u),t=c.getTangentAt(u),a=ART[(i-1)%ART.length],y=Math.max(dach(p.x,p.z,8)+11,H(p.x,p.z)+14)+(i%3===2?9:0),g=new THREE.Group(),m=new THREE.Mesh(a==='tor'?wa:tg,wm);g.add(m);let w=null;if(a==='pendel'){w=new THREE.Mesh(pl,wm);w.position.y=8;g.add(w)}g.position.set(p.x,y,p.z);g.rotation.y=Math.atan2(t.x,t.z);X.scene.add(g);q.push({x:p.x,y,z:p.z,x0:p.x,y0:y,z0:p.z,r:g.rotation.y,a,g,m,w,i})}
  // Protz-Drohnen dazwischen, aber nur auf jedem dritten Abschnitt
  const A=['slalom','kreisel','zange','wand'];let k=0;for(let i=2;i<q.length-1;i+=3){const a=q[i],b=q[i+1];stell({x:(a.x+b.x)/2,z:(a.z+b.z)/2,y:Math.max((a.y+b.y)/2,dach((a.x+b.x)/2,(a.z+b.z)/2,12)+14),yaw:Math.atan2(b.x-a.x,b.z-a.z),art:A[k%4],t:k*2.3,n:k++})}
  return{q,L}}
export function los(){if(G.fp?.wahr)G.fp.ende();if(K)ende();raeum();X.spassAus();const[sx,sz]=START();let c=X.P().car;if(!c?.s.fly||hyp(c.x-sx,c.z-sz)>14)c=X.schnook(sx,sz);const b=bau();G.hits=0;K=G.fp={n:N,i:0,t:0,st:0,an:0,c,...b,f:0,gold:Math.round(b.L/25),sil:Math.round(b.L/19),bro:Math.round(b.L/14)};c.yaw=Math.atan2(b.q[0].x-sx,b.q[0].z-sz);X.kamera(c.yaw);weiter();X.big('Drohne-Parcours',`${b.q.length} Tore, dann Punktlandung. Gold unter ${K.gold} s`,3200);X.toast('Leertaste: hoch. Umschalt: runter. Die Uhr läuft ab em Abhebe',4600)}
const weiter=()=>{const q=K.q[K.i];K.q.forEach((o,j)=>{o.m.material=j===K.i?fg:wm;o.g.visible=j>=K.i&&j<K.i+5});if(q){X.weg(q.x,q.z);if(K.i&&TXT[q.a])X.toast(TXT[q.a],1300)}else{const[x,z]=START();X.weg(x,z,1);X.toast('Un jetz: Punktlandung uff em Startplatz!',3000)}};
export function ende(t){if(!K)return;for(const o of K.q)X.scene.remove(o.g);raeum();K=G.fp=null;X.weg();if(t)X.toast(t)}
export function text(){const s=K.st>0?` · Strafe +${K.st} s`:K.st<0?` · Bonus −${-K.st} s`:'';return K.i<K.q.length?`Tor ${K.i+1}/${K.q.length}${s} · Gold: ${K.gold} s`:`Punktlandung uff em Startplatz!${s}`}
export const zeit=()=>K.t+K.st;
export const naechst=()=>{if(!K)return null;const q=K.q[K.i],[x,z]=START();return q?{x:q.x,y:q.y-1.2,z:q.z,n:`Tor ${K.i+1}`}:{x,y:H(x,z),z,n:'Lande'}};
export function kursStep(dt){if(!K)return;const c=X.P().car;if(c!==K.c){ende('Parcours abgebrochen');return}if(c.hp<=30)c.hp=60;if(!K.an){if(c.up>1){K.an=1;X.sfx.good()}}else K.t+=dt;
  if(G.hits){K.st+=3*G.hits;G.hits=0;X.toast('Drohn gstreift: +3 Sekunde')}
  for(const o of K.q){if(!o.g.visible)continue;const s=G.t*1.5+o.i,nx=Math.cos(o.r),nz=-Math.sin(o.r);let k=1,sw=0,y=o.y0;if(o.a==='hub')y+=Math.sin(s)*6;if(o.a==='schwenk')sw=Math.sin(s*.8)*8;if(o.a==='puls')k=.9+Math.sin(s*1.2)*.24;if(o.w)o.w.rotation.z=Math.sin(s*1.15)*.95;o.x=o.x0+nx*sw;o.z=o.z0+nz*sw;o.y=y;o.k=k;o.g.position.set(o.x,y,o.z);const p=o.i-1===K.i?1+Math.sin(G.t*8)*.03:1;o.g.scale.setScalar(k*p);if(o.a==='ring')o.m.rotation.z+=dt*.7}
  const q=K.q[K.i];if(!q){const[x,z]=START(),d=hyp(c.x-x,c.z-z);if(d<11&&c.up<.4&&hyp(c.vx,c.vz)<3.5&&(c.y-H(x,z))<4)fertig(d);return}
  const dx=c.x-q.x,dz=c.z-q.z,dy=c.y+1.2-q.y,l=dx*Math.sin(q.r)+dz*Math.cos(q.r),u=dx*Math.cos(q.r)-dz*Math.sin(q.r);
  if(q.w&&!(q.h>G.t)&&Math.abs(l)<3){const a=q.w.rotation.z,wx=Math.sin(a)*9,wy=8-Math.cos(a)*9;if(hyp(u-wx,dy-wy)<3.2){q.h=G.t+1.5;c.vx*=.35;c.vz*=.35;c.vy=5;K.st+=3;X.sfx.splat();X.wackel(.4);X.trick('Worscht im Gsicht! +3 s',5)}}
  if(q.l!=null&&q.l<0&&l>=0||l>=0&&l<14&&q.l==null&&hyp(u,dy)<7){const R=q.a==='tor'?7.4:7.4*q.k,d=q.a==='tor'?Math.abs(u):hyp(u,dy),ok=q.a==='tor'?d<R&&dy>-19&&dy<8:d<R+.6;if(hyp(u,dy)<45){if(ok){K.f++;const mid=q.a==='tor'?d<2:d<2.4;if(mid){K.st-=1;X.trick('Mitten durch! −1 s',50)}else X.trick(pick(['Durch!','Sauwer!','Basst!']),25);X.sfx.tor();X.pay(5);c.vx*=1.08;c.vz*=1.08;c.pop=.8;for(let i=0;i<20;i++){const a=i/20*6.28;X.puff(q.x+Math.cos(a)*7*Math.cos(q.r),q.y+Math.sin(a)*7,q.z-Math.cos(a)*7*Math.sin(q.r),(Math.random()-.5)*8,(Math.random()-.5)*8,(Math.random()-.5)*8,.9,.35,.1,pick([0xffe352,0xff4f8b,0xffffff,0x3fe0d0]),1,3)}}else{K.st+=5;X.sfx.clonk(2);X.toast('Danewe! +5 Sekunde')}K.i++;weiter();return}}
  q.l=l}
function fertig(d){const pu=d<1.6;if(pu)K.st-=5;else if(d<4)K.st-=2;const t=Math.max(1,Math.round(zeit()*10)/10),m=t<=K.gold?0:t<=K.sil?1:t<=K.bro?2:3,b=G.best[N],neu=!b||t<b,al=K.f===K.q.length;if(neu)G.best[N]=t;const lohn=[400,220,120,50][m]+(al?100:0);X.sfx.good();G.joy=G.t+4;ende();X.pay(lohn);X.big(['Gold!','Silwer!','Bronze!','Gschafft!'][m],`${String(t).replace('.',',')} s${pu?' · Punktlandung −5 s':''}${al?' · alle Tore':''}${neu?' · neie Bestzeit':b?` · Bestzeit ${String(b).replace('.',',')} s`:''}`,5200);X.save();return m}
