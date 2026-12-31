// Fotomodus: Spiel hält an, Kamera frei um Dabbes, Tageszeit und Rahmen wählen, Bild sichern oder teilen
import * as THREE from 'three';
import {clamp} from './util.js';
const $=i=>document.getElementById(i);let X,G,K=null,blob=null;const zg=new Map(),V=new THREE.Vector3(),Z=new THREE.Vector3();
const STILE=[['Natur','',''],['Poschtkaart','saturate(1.18) contrast(1.05) sepia(.16)','karte'],['Knallbunt','saturate(1.6) contrast(1.12)',''],['Uralt','sepia(.75) contrast(1.05) brightness(1.04)','alt'],['Schwarzweiß','grayscale(1) contrast(1.2)','']];
const SPRUCH=['Grieß aus Kaisersleise','Ich war do. Wo warscht du?','Schää do, gell?','Alla hopp, bis bald!','Hinnerpalz. Mehr braucht’s net.'];
export const an=()=>!!K;
// Tiefenschärfe: Dabbes oder sein Wagen bleibt scharf, der Rest verschwimmt wie bei einer großen Blende
export const unscharf=cam=>{if(!K?.tief)return null;const P=X.P();V.set(P.x,P.y+(P.car?.8:1.45),P.z);const d=cam.position.distanceTo(V);return[Math.max(.8,P.car?d-P.car.s.l*.22:d),.02]};
export function init(x){X=x;G=x.G;const f=$('foto');
  $('fstile').replaceChildren(...STILE.map((s,i)=>{const b=document.createElement('button');b.type='button';b.textContent=s[0];b.onclick=()=>stil(i);return b}));
  $('fzeit').oninput=e=>{G.hour=+e.target.value;uhr()};$('fzoom').oninput=e=>{K.fov=90-+e.target.value};
  $('fpose').onclick=()=>{K.froh=!K.froh;G.joy=K.froh?G.t+1e6:0;$('fpose').classList.toggle('an',K.froh)};
  $('ftief').onclick=()=>{K.tief=!K.tief;$('ftief').classList.toggle('an',K.tief)};$('fknips').onclick=knips;$('fzu').onclick=zu;$('fweg').onclick=()=>{$('fbild').hidden=true};$('fsave').onclick=sichern;
  const F=$('fflaeche');F.onpointerdown=e=>{F.setPointerCapture(e.pointerId);zg.set(e.pointerId,[e.clientX,e.clientY])};
  F.onpointermove=e=>{const a=zg.get(e.pointerId);if(!a||!K)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];if(zg.size===1){if(e.buttons===2||e.shiftKey)schieb(dx,dy);else{K.a-=dx*.006;K.n=clamp(K.n+dy*.005,-.35,1.45)}}else{const o=[...zg].find(q=>q[0]!==e.pointerId)[1],v=Math.hypot(a[0]-o[0],a[1]-o[1]),n=Math.hypot(e.clientX-o[0],e.clientY-o[1]);K.d=clamp(K.d*v/Math.max(20,n),1.4,60);schieb(dx/2,dy/2)}a[0]=e.clientX;a[1]=e.clientY};
  F.onpointerup=F.onpointercancel=e=>zg.delete(e.pointerId);F.oncontextmenu=e=>e.preventDefault();F.onwheel=e=>{e.preventDefault();K.d=clamp(K.d*Math.exp(e.deltaY*.0011),1.4,60)}}
export const knueppel=(x,y,z,dt)=>{if(!K)return;K.a-=x*dt*1.8;K.n=clamp(K.n+y*dt*1.4,-.35,1.45);K.d=clamp(K.d*(1+z*dt),1.4,60)};
const schieb=(dx,dy)=>{const m=K.d*.0022;K.x-=(Math.cos(K.a)*dx)*m;K.z+=(Math.sin(K.a)*dx)*m;K.y=clamp(K.y+dy*m,.2,30);const l=Math.hypot(K.x,K.z);if(l>25){K.x*=25/l;K.z*=25/l}};
const uhr=()=>{const h=G.hour%24;$('fuhr').textContent=String(h|0).padStart(2,'0')+':'+String((h%1*60)|0).padStart(2,'0')};
const stil=i=>{K.s=i;X.cv.style.filter=STILE[i][1];[...$('fstile').children].forEach((b,j)=>b.classList.toggle('an',i===j))};
export function auf(){if(K||!G.started)return;const P=X.P(),c=P.car;K={a:P.yaw+.55,n:.16,d:c?c.s.l*1.9:4.4,x:0,z:0,y:(c?1.3:1.15)-(innerHeight>innerWidth?.55:.25),fov:54,s:0,h:G.hour,joy:G.joy,spruch:SPRUCH[Math.random()*SPRUCH.length|0]};X.show('foto');document.body.classList.add('fotoan');$('foto').hidden=false;$('fbild').hidden=true;$('fzeit').value=G.hour;$('fzoom').value=36;$('fpose').hidden=!!c;$('ftief').hidden=G.q>1;K.tief=G.q<2;$('ftief').classList.toggle('an',K.tief);$('fpose').classList.remove('an');$('ftipp').textContent=document.body.classList.contains('finger')?'Ziehen dreht, zwei Finger zoomen un verschiebe':'Ziehen dreht, Mausrad zoomt, W A S D verschiebt';uhr();stil(0);$('fknips').focus({preventScroll:true})}
export function zu(){if(!K)return;X.cv.style.filter='';G.hour=K.h;G.joy=K.joy;K=null;zg.clear();$('foto').hidden=true;document.body.classList.remove('fotoan');X.show('play')}
export function taste(k){if(k==='Escape'||k==='KeyV'||k==='KeyP'){if(!$('fbild').hidden)$('fbild').hidden=true;else zu()}else if(k==='Space'||k==='Enter'){if($('fbild').hidden)knips()}}
export function kamera(cam,keys,dt){if(!K)return;const P=X.P(),p=document.activeElement?.tagName!=='INPUT',k=(keys.KeyD||p&&keys.ArrowRight?1:0)-(keys.KeyA||p&&keys.ArrowLeft?1:0),v=(keys.KeyW||p&&keys.ArrowUp?1:0)-(keys.KeyS||p&&keys.ArrowDown?1:0);if(k)schieb(-k*7,0);if(v)schieb(0,v*7);
  Z.set(P.x+K.x,P.y+K.y,P.z+K.z);V.set(Math.sin(K.a)*Math.cos(K.n),Math.sin(K.n),Math.cos(K.a)*Math.cos(K.n));let d=K.d;for(let s=.8;s<=K.d;s+=.35)if(X.M.inSolid(Z.x+V.x*s,Z.z+V.z*s,Z.y+V.y*s)){d=Math.max(1,s-.5);break}
  cam.position.copy(Z).addScaledVector(V,d);const g=X.M.H(cam.position.x,cam.position.z)+.25;if(cam.position.y<g)cam.position.y=g;cam.lookAt(Z);if(cam.fov!==K.fov){cam.fov=K.fov;cam.updateProjectionMatrix()}}
function knips(){if(!K)return;const [,fi,art]=STILE[K.s],q=X.scharf(),b=q.width,h=q.height,R=art?Math.round(Math.min(b,h)*.035):0,U=art?Math.round(Math.min(b,h)*.13):0,c=document.createElement('canvas');c.width=b+R*2;c.height=h+R+(U||R);const g=c.getContext('2d');
  if(art){g.fillStyle=art==='alt'?'#efe2c4':'#fffaf0';g.fillRect(0,0,c.width,c.height)}g.save();if('filter'in g&&fi)g.filter=fi;g.drawImage(q,R,R);g.restore();const m=Math.min(b,h);
  if(art){g.fillStyle='#2a2320';g.textBaseline='middle';g.font=`italic 700 ${Math.round(m*.062)}px "Barlow Condensed",sans-serif`;g.textAlign='left';g.fillText(K.spruch,R*1.4,h+R+U/2,c.width*.62);g.textAlign='right';g.font=`italic 700 ${Math.round(m*.034)}px "Barlow Condensed",sans-serif`;g.fillStyle='#a8322a';g.fillText('Vollgas Hinnerpalz',c.width-R*1.4,h+R+U/2)}
  else{g.textAlign='right';g.textBaseline='alphabetic';g.lineJoin='round';const s=Math.round(m*.052),x=b-s*.6,y=h-s*.6;g.font=`italic 700 ${s}px "Barlow Condensed",sans-serif`;g.lineWidth=s*.24;g.strokeStyle='#15181a';g.strokeText('Vollgas Hinnerpalz',x,y);g.fillStyle='#ffd83a';g.fillText('Vollgas Hinnerpalz',x,y)}
  X.sfx.klick();const w=$('fblitz');w.classList.remove('an');void w.offsetWidth;w.classList.add('an');
  c.toBlob(o=>{if(!o||!K)return;blob=o;const i=$('fimg');if(i.src)URL.revokeObjectURL(i.src);i.src=URL.createObjectURL(o);$('fbild').hidden=false;const F=datei();$('fsave').textContent=matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[F]})?'Teilen odder sichern':'Bild sichern'},'image/jpeg',.93)}
const datei=()=>new File([blob],'vollgas-hinnerpalz.jpg',{type:'image/jpeg'});
async function sichern(){if(!blob)return;const f=datei();if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title:'Vollgas Hinnerpalz'});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=$('fimg').src;a.download='vollgas-hinnerpalz.jpg';document.body.append(a);a.click();a.remove()}
