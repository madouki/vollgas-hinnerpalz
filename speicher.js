// Speicher sparen: Ecken zusammenlegen, Zahlen packen, Kopien im Hauptspeicher nach dem Hochladen loslassen
import * as THREE from 'three';
const LS={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
// Knappe Geräte: Xbox-Browser, ausdrücklich per ?xbox, oder der letzte Start ist am Speicher gescheitert
export const karg=(()=>{const q=new URLSearchParams(location.search),ua=navigator.userAgent;let xb=/\bXbox\b/i.test(ua);
  // Edge auf der Konsole nennt sich nicht immer Xbox: wenig gemeldeter Speicher oder der Konsolen-Grafikchip verraten sie auch
  if(!xb&&/Edg\//.test(ua)&&/Windows NT/.test(ua)){if(navigator.deviceMemory&&navigator.deviceMemory<=4)xb=true;else try{const g=document.createElement('canvas').getContext('webgl2'),e=g?.getExtension('WEBGL_debug_renderer_info'),n=e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'';if(/xbox|sraKmd|scarlett|durango|edmonton/i.test(n))xb=true;g?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}}
  if(q.has('voll'))LS.set('vw-karg',null);xb||=q.has('xbox');
  // Einmaliger Neuanfang: Rechner, die nach einem einzelnen Abbruch für immer im Sparmodus hingen, starten wieder normal
  if(LS.get('vw-neu')!=='29'){LS.set('vw-neu','29');LS.set('vw-ab',null);if(!xb){LS.set('vw-karg',null);LS.set('vw-lauf',null)}}const alt=LS.get('vw-karg')|0;if((q.has('xbox')||q.has('sparsam')||xb)&&!alt)LS.set('vw-karg','1');
  // Tab beim letzten Mal beendet: eine Stufe sparsamer starten
  if(LS.get('vw-lauf')&&!q.has('voll')){const n=(LS.get('vw-ab')|0)+1;LS.set('vw-lauf',null);if(xb||n>1){LS.set('vw-karg',Math.min(2,alt+1)+'');LS.set('vw-ab',null)}else LS.set('vw-ab',n+'')}else LS.set('vw-ab',null);const st=q.has('minimal')?2:LS.get('vw-karg')|0;return{an:st>0,stufe:st,xbox:xb||q.has('xbox')}})();
// Merker: steht er beim nächsten Start noch, wurde der Tab mitten im Spiel beendet
export const lauf=an=>LS.set('vw-lauf',an&&document.visibilityState==='visible'?'1':null);
addEventListener('pagehide',()=>{if(!(window.__laedt&&performance.now()>40000))lauf(false)});document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'){if(!(window.__laedt&&performance.now()>40000))lauf(false)}else if(window.__spiel?.started||window.__laedt)lauf(true)});
export const wechsel=()=>{LS.set('vw-karg',Math.min(2,(LS.get('vw-karg')|0)+1)+'');LS.set('vw-lauf',null)};

// n Ecken aus einfachen Zahlenfeldern: gleiche Ecken nur einmal, Normalen und Farben gepackt. fein = Normalen mit 16 Bit (Autolack)
export function packen(n,P,N,F,U,fein=false){
  const Pi=new Int32Array(P.buffer,P.byteOffset,n*3),Ni=N&&new Int32Array(N.buffer,N.byteOffset,n*3),Fi=F&&new Int32Array(F.buffer,F.byteOffset,n*3),Ui=U&&new Int32Array(U.buffer,U.byteOffset,n*2);
  let hatU=false;if(U)for(let i=0;i<n*2;i++)if(U[i]!==0){hatU=true;break}
  let gr=16;while(gr<n*1.4)gr*=2;const tab=new Int32Array(gr).fill(-1),von=new Uint32Array(n),I=new Uint32Array(n);let m=0;
  for(let i=0;i<n;i++){const a=i*3,b=i*2;let h=Math.imul(Pi[a],73856093)^Math.imul(Pi[a+1],19349663)^Math.imul(Pi[a+2],83492791);if(Ni)h^=Math.imul(Ni[a],2654435)^Math.imul(Ni[a+1]^Ni[a+2],40503);if(hatU)h^=Math.imul(Ui[b]^Ui[b+1],97531);h^=h>>>15;h=Math.imul(h,0x85ebca6b);h^=h>>>13;let s=h&gr-1;
    for(;;){const t=tab[s];if(t<0){tab[s]=m;von[m]=i;I[i]=m++;break}const j=von[t],c=j*3,d=j*2;if(Pi[a]===Pi[c]&&Pi[a+1]===Pi[c+1]&&Pi[a+2]===Pi[c+2]&&(!Ni||Ni[a]===Ni[c]&&Ni[a+1]===Ni[c+1]&&Ni[a+2]===Ni[c+2])&&(!Fi||Fi[a]===Fi[c]&&Fi[a+1]===Fi[c+1]&&Fi[a+2]===Fi[c+2])&&(!hatU||Ui[b]===Ui[d]&&Ui[b+1]===Ui[d+1])){I[i]=t;break}s=s+1&gr-1}}
  const p=new Float32Array(m*3),q=N&&new(fein?Int16Array:Int8Array)(m*4),f=F&&new Uint16Array(m*4),u=hatU?new Float32Array(m*2):null,K=fein?32767:127;
  for(let k=0;k<m;k++){const i=von[k],a=i*3,o=k*3,w=k*4;p[o]=P[a];p[o+1]=P[a+1];p[o+2]=P[a+2];if(q){q[w]=Math.round(N[a]*K);q[w+1]=Math.round(N[a+1]*K);q[w+2]=Math.round(N[a+2]*K)}if(f){f[w]=Math.min(1,F[a])*65535+.5;f[w+1]=Math.min(1,F[a+1])*65535+.5;f[w+2]=Math.min(1,F[a+2])*65535+.5;f[w+3]=65535}if(u){u[k*2]=U[i*2];u[k*2+1]=U[i*2+1]}}
  return{m,p,q,f,u,I}}
// Teile einer Kachel aneinanderhängen und als Geometrie ausgeben
export function fuegen(T){let m=0,n=0,U=false;for(const t of T){m+=t.m;n+=t.I.length;U||=!!t.u}let r=T[0];if(T.length!==1){r={p:new Float32Array(m*3),q:new T[0].q.constructor(m*4),f:new Uint16Array(m*4),u:U?new Float32Array(m*2):null,I:new Uint32Array(n)};let a=0,b=0;for(let i=0;i<T.length;i++){const t=T[i];T[i]=null;r.p.set(t.p,a*3);r.q.set(t.q,a*4);r.f.set(t.f,a*4);if(t.u)r.u.set(t.u,a*2);for(let k=0;k<t.I.length;k++)r.I[b+k]=t.I[k]+a;a+=t.m;b+=t.I.length}}
  return geo(new THREE.BufferGeometry(),r,m)}
function geo(g,r,m){g.setAttribute('position',new THREE.BufferAttribute(r.p,3));if(r.q)g.setAttribute('normal',new THREE.BufferAttribute(r.q,4,true));if(r.f)g.setAttribute('color',new THREE.BufferAttribute(r.f,4,true));if(r.u)g.setAttribute('uv',new THREE.BufferAttribute(r.u,2));g.setIndex(new THREE.BufferAttribute(m<65536?new Uint16Array(r.I):r.I,1));g.computeBoundingSphere();return g}
const ERLAUBT=new Set(['position','normal','color','uv']);
// Fertige Geometrie an Ort und Stelle packen, solange sie noch nicht auf der Grafikkarte liegt
export function dicht(g,fein=true){const A=g.attributes,n=A.position?.count;if(g.index||g.userData.dicht||!n||n<48||!A.normal||Object.keys(g.morphAttributes||{}).length)return g;for(const k in A){const a=A[k];if(!ERLAUBT.has(k)||a.isInterleavedBufferAttribute||!(a.array instanceof Float32Array)||a.usage!==THREE.StaticDrawUsage||a.itemSize!==(k==='uv'?2:3))return g}const F=A.color?.array;if(F)for(let i=0;i<F.length;i++)if(F[i]>1.0001||F[i]<0)return g;
  const r=packen(n,A.position.array,A.normal.array,F,A.uv?.array,fein);if(A.uv&&!r.u)g.deleteAttribute('uv');geo(g,r,r.m);g.userData.dicht=1;return g}
// Nach dem Hochladen braucht nur noch die Grafikkarte die Zahlen
const weg=function(){this.array=null};
export function loslassen(g){if(g.userData.frei)return;g.boundingSphere||g.computeBoundingSphere();for(const k in g.attributes)if(g.attributes[k].usage!==THREE.StaticDrawUsage||g.attributes[k].isInterleavedBufferAttribute)return;g.userData.frei=1;for(const k in g.attributes)g.attributes[k].onUpload(weg);g.index?.onUpload(weg)}

// Leinwände: sobald jede Textur daraus hochgeladen ist, wird die Leinwand geleert
const offen=new Map();let warte=[];
export function merken(t){const c=t.image;offen.set(c,(offen.get(c)||0)+1);t.onUpdate=()=>{t.onUpdate=null;const n=offen.get(c)-1;if(n>0)offen.set(c,n);else{offen.delete(c);if(!c.behalten)warte.push(c)}}}
export function leeren(){if(!warte.length)return;for(const c of warte)c.width=c.height=1;warte=[]}
export const behalte=c=>{c.behalten=1;return c};
export const stand=()=>({offen:offen.size,mb:[...offen.keys()].reduce((a,c)=>a+c.width*c.height*4,0)/1e6});

// Läuft der Sparmodus lange flüssig, beim nächsten Start eine Stufe hochgehen
export const besser=()=>{const k=(LS.get('vw-karg')|0)-1;LS.set('vw-karg',k>0?k+'':null)};
