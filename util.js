import * as THREE from 'three';import {packen,fuegen,merken,karg} from './speicher.js';
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
export const sstep=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const hyp=(a,b,c=0)=>Math.sqrt(a*a+b*b+c*c);
export const angd=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h2=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export function noise(x,y){const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return lerp(lerp(h2(a,b),h2(a+1,b),u),lerp(h2(a,b+1),h2(a+1,b+1),u),v)}
export const pick=(a,r=Math.random)=>a[Math.floor(r()*a.length)];
export function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]}
export function tex(c,rep=true,srgb=true){const t=new THREE.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=karg.an?4:8;merken(t);return t}
// Verschiebt, dreht und skaliert ein Bauwerk vom Entwurf an seinen echten Platz
export const XF={on:false,set(dx,dz,x,z,a=0,sx=1,sz=sx,sy=1){Object.assign(XF,{on:true,dx,dz,x,z,a,sx,sz,sy,c:Math.cos(a),s:Math.sin(a)})},p(x,z){const u=(x-XF.dx)*XF.sx,v=(z-XF.dz)*XF.sz;return[XF.x+u*XF.c+v*XF.s,XF.z-u*XF.s+v*XF.c]}};
const C=new THREE.Color(),N0=[0,0],FC=new Map();
const farbe=c=>{if(typeof c!=='number'){C.set(c);return[C.r,C.g,C.b]}let q=FC.get(c);if(!q){C.set(c);q=[C.r,C.g,C.b];if(FC.size<6000)FC.set(c,q)}return q};
const KUGEL=new Map(),RING=Array.from({length:8},(_,i)=>[Math.cos(i/7*6.283185),Math.sin(i/7*6.283185)]);
// Sammelt Dreiecke mit Farbe und UV in einer einzigen Geometrie
export class Geo{
  constructor(){this.v=0;this.cap=0;this.P=this.N=this.F=this.U=null}
  // wachsende Zahlenfelder, v = Anzahl Ecken
  platz(k){if(this.v+k<=this.cap)return;const c=Math.max(96,this.v+k,this.cap*1.6|0),w=(a,m)=>{const b=new Float32Array(c*m);if(a)b.set(a.length>this.v*m?a.subarray(0,this.v*m):a);return b};this.P=w(this.P,3);this.N=w(this.N,3);this.F=w(this.F,3);this.U=w(this.U,2);this.cap=c}
  get p(){return this.P?this.P.subarray(0,this.v*3):[]}get n(){return this.N?this.N.subarray(0,this.v*3):[]}get c(){return this.F?this.F.subarray(0,this.v*3):[]}get u(){return this.U?this.U.subarray(0,this.v*2):[]}
  tri(a,b,c,col,ua=N0,ub=N0,uc=N0,sh=null){let ax=a[0],ay=a[1],az=a[2],bx=b[0],by=b[1],bz=b[2],cx=c[0],cy=c[1],cz=c[2];
    if(XF.on){const{dx,dz,x,z,sx,sz,sy,c:k,s}=XF;let u=(ax-dx)*sx,v=(az-dz)*sz;ax=x+u*k+v*s;az=z-u*s+v*k;u=(bx-dx)*sx;v=(bz-dz)*sz;bx=x+u*k+v*s;bz=z-u*s+v*k;u=(cx-dx)*sx;v=(cz-dz)*sz;cx=x+u*k+v*s;cz=z-u*s+v*k;ay*=sy;by*=sy;cy*=sy}
    const ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az;
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=l;ny/=l;nz/=l;
    const q=farbe(col),r=q[0],g=q[1],h=q[2];this.platz(3);const i3=this.v*3,A=this.P,B=this.N,F=this.F,U=this.U;A[i3]=ax;A[i3+1]=ay;A[i3+2]=az;A[i3+3]=bx;A[i3+4]=by;A[i3+5]=bz;A[i3+6]=cx;A[i3+7]=cy;A[i3+8]=cz;B[i3]=B[i3+3]=B[i3+6]=nx;B[i3+1]=B[i3+4]=B[i3+7]=ny;B[i3+2]=B[i3+5]=B[i3+8]=nz;
    for(let e=0;e<3;e++){const k=sh?sh[e]:1,o=i3+e*3;F[o]=r*k;F[o+1]=g*k;F[o+2]=h*k}
    const o=this.v*2;U[o]=ua[0];U[o+1]=ua[1];U[o+2]=ub[0];U[o+3]=ub[1];U[o+4]=uc[0];U[o+5]=uc[1];this.v+=3}
  quad(a,b,c,d,col,w=1,h=1,u0=0,v0=0,ao=1){const s=ao<1;this.tri(a,b,c,col,[u0,v0],[u0+w,v0],[u0+w,v0+h],s&&[ao,ao,1]);this.tri(a,c,d,col,[u0,v0],[u0+w,v0+h],[u0,v0+h],s&&[ao,1,1])}
  // Quader: Mitte x,z, Unterkante y. us/vs = Meter pro Texturkachel
  box(x,y,z,w,h,d,ang,col,us=0,vs=1,top=true,taper=1){
    const s=Math.sin(ang),c=Math.cos(ang),P=(a,yy,b)=>[x+a*c+b*s,yy,z-a*s+b*c];
    const a=w/2,b=d/2,A=a*taper,B=b*taper,Y=y+h,U=v=>us?v/us:1,V=us?h/vs:1;const u0=us?Math.floor((x*7+z*3))%8/8:0,ao=us?.74:1;
    this.quad(P(-a,y,b),P(a,y,b),P(A,Y,B),P(-A,Y,B),col,U(w),V,u0,0,ao);
    this.quad(P(a,y,-b),P(-a,y,-b),P(-A,Y,-B),P(A,Y,-B),col,U(w),V,u0+.25,0,ao);
    this.quad(P(a,y,b),P(a,y,-b),P(A,Y,-B),P(A,Y,B),col,U(d),V,u0+.5,0,ao);
    this.quad(P(-a,y,-b),P(-a,y,b),P(-A,Y,B),P(-A,Y,-B),col,U(d),V,u0+.75,0,ao);
    if(top)this.quad(P(-A,Y,B),P(A,Y,B),P(A,Y,-B),P(-A,Y,-B),col,.001,.001)}
  // Satteldach, First entlang w
  gable(x,y,z,w,h,d,ang,col,wall,over=.5){
    const s=Math.sin(ang),c=Math.cos(ang),P=(a,yy,b)=>[x+a*c+b*s,yy,z-a*s+b*c];
    const a=w/2+over*.4,b=d/2+over,lo=y-over*h/(d/2),Y=y+h;
    const U=w/8,V=hyp(b,h)/4;this.quad(P(-a,lo,b),P(a,lo,b),P(a,Y,0),P(-a,Y,0),col,U,V);this.quad(P(a,lo,-b),P(-a,lo,-b),P(-a,Y,0),P(a,Y,0),col,U,V);
    this.quad(P(a,lo,b),P(-a,lo,b),P(-a,Y,0),P(a,Y,0),0x9a8268);this.quad(P(-a,lo,-b),P(a,lo,-b),P(a,Y,0),P(-a,Y,0),0x9a8268);
    const e=w/2;this.tri(P(e,y,d/2),P(e,y,-d/2),P(e,Y,0),wall);this.tri(P(-e,y,-d/2),P(-e,y,d/2),P(-e,Y,0),wall)}
  // Zylinder/Kegel
  cyl(x,y,z,r0,r1,h,seg,col,cap=true){if(grob.an)seg=Math.min(seg,8);for(let i=0;i<seg;i++){const a=i/seg*6.2832,b=(i+1)/seg*6.2832,p=(q,r,yy)=>[x+Math.sin(q)*r,yy,z+Math.cos(q)*r];
    if(r1>0)this.quad(p(a,r0,y),p(b,r0,y),p(b,r1,y+h),p(a,r1,y+h),col,1/seg*Math.max(1,Math.round(r0*6.28/12)),h/14,i/seg*Math.max(1,Math.round(r0*6.28/12)));else this.tri(p(a,r0,y),p(b,r0,y),[x,y+h,z],col);
    if(cap&&r1>0)this.tri(p(a,r1,y+h),p(b,r1,y+h),[x,y+h,z],col)}}
  // Balken zwischen zwei Punkten
  beam(a,b,r,col,r2=r){if(grob.an){if(Math.max(r,r2)<.0082)return;let d=[0,1,2].map(i=>b[i]-a[i]),l=Math.hypot(...d);if(!(l>0))return;d=d.map(x=>x/l);const e=Math.abs(d[1])<.9?[d[2],0,-d[0]]:[0,-d[2],d[1]],m=Math.hypot(...e),f=e.map(x=>x/m),g=[f[1]*d[2]-f[2]*d[1],f[2]*d[0]-f[0]*d[2],f[0]*d[1]-f[1]*d[0]],p=(o,R,i)=>{const w=i*2.0944;return[0,1,2].map(k=>o[k]+(f[k]*Math.cos(w)+g[k]*Math.sin(w))*R)};for(let i=0;i<3;i++)this.quad(p(a,r,i+1),p(a,r,i),p(b,r2,i),p(b,r2,i+1),col);return}let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];const L=Math.sqrt(dx*dx+dy*dy+dz*dz);if(!(L>0))return;dx/=L;dy/=L;dz/=L;
    let ux,uy,uz;if(Math.abs(dy)<.9){ux=dz;uy=0;uz=-dx}else{ux=0;uy=-dz;uz=dy}const m=Math.sqrt(ux*ux+uy*uy+uz*uz);ux/=m;uy/=m;uz/=m;const vx=uy*dz-uz*dy,vy=uz*dx-ux*dz,vz=ux*dy-uy*dx,k=(r-r2)/L,w=1/Math.sqrt(1+k*k),P=[],N=[],K=RING.map(([c,s])=>{const x=ux*c+vx*s,y=uy*c+vy*s,z=uz*c+vz*s;return[a[0]+x*r,a[1]+y*r,a[2]+z*r,b[0]+x*r2,b[1]+y*r2,b[2]+z*r2,(x+dx*k)*w,(y+dy*k)*w,(z+dz*k)*w]});
    for(let i=0;i<7;i++){const A=K[i],B=K[i+1];
      P.push(A[0],A[1],A[2],B[3],B[4],B[5],B[0],B[1],B[2],A[0],A[1],A[2],A[3],A[4],A[5],B[3],B[4],B[5]);N.push(A[6],A[7],A[8],B[6],B[7],B[8],B[6],B[7],B[8],A[6],A[7],A[8],A[6],A[7],A[8],B[6],B[7],B[8]);
      if(r2>0){P.push(b[0],b[1],b[2],B[3],B[4],B[5],A[3],A[4],A[5]);N.push(dx,dy,dz,dx,dy,dz,dx,dy,dz)}
      if(r>0){P.push(a[0],a[1],a[2],A[0],A[1],A[2],B[0],B[1],B[2]);N.push(-dx,-dy,-dz,-dx,-dy,-dz,-dx,-dy,-dz)}}
    this.roh(P,N,col)}
  ball(x,y,z,r,col,sy=1,det=1){if(grob.an)det=0;const k=det+'|'+sy;let t=KUGEL.get(k);if(!t){let g=new THREE.IcosahedronGeometry(1,det);g.scale(1,sy,1);if(g.index)g=g.toNonIndexed();t=[g.attributes.position.array,g.attributes.normal.array];if(KUGEL.size<400)KUGEL.set(k,t)}const q=t[0],P=new Array(q.length);for(let i=0;i<q.length;i+=3){P[i]=q[i]*r+x;P[i+1]=q[i+1]*r+y;P[i+2]=q[i+2]*r+z}this.roh(P,t[1],col)}
  add(g,col){if(g.index)g=g.toNonIndexed();return this.roh(g.attributes.position.array,g.attributes.normal.array,col)}
  roh(p,n,col){const k=p.length/3;if(!k)return this;this.platz(k);const q=farbe(col),r=q[0],g=q[1],b=q[2],A=this.P,B=this.N,F=this.F,c=XF.c,s=XF.s,o=this.v*3;
    if(XF.on)for(let i=0;i<p.length;i+=3){const u=(p[i]-XF.dx)*XF.sx,v=(p[i+2]-XF.dz)*XF.sz,j=o+i;A[j]=XF.x+u*c+v*s;A[j+1]=p[i+1]*XF.sy;A[j+2]=XF.z-u*s+v*c;B[j]=n[i]*c+n[i+2]*s;B[j+1]=n[i+1];B[j+2]=-n[i]*s+n[i+2]*c}else{A.set(p,o);B.set(n,o)}
    for(let i=0;i<p.length;i+=3){F[o+i]=r;F[o+i+1]=g;F[o+i+2]=b}this.U.fill(0,this.v*2,(this.v+k)*2);this.v+=k;return this}
  dazu(p,n,c,u){const k=p.length/3;if(!k)return;this.platz(k);this.P.set(p,this.v*3);this.N.set(n,this.v*3);this.F.set(c,this.v*3);this.U.set(u,this.v*2);this.v+=k}
  // Zwischenstand packen und Platz für neue Ecken machen, danach als eine Geometrie ausgeben
  sichern(){if(this.v)(this.teile??=[]).push(packen(this.v,this.P,this.N,this.F,this.U));this.v=0}
  fertig(){this.sichern();this.P=this.N=this.F=this.U=null;this.cap=0;const t=this.teile;this.teile=null;return fuegen(t)}
  build(){const g=new THREE.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new THREE.BufferAttribute(a.slice?a.slice():new Float32Array(0),k));
    f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('uv',this.u,2);g.computeBoundingSphere();return g}
}
export class Hash{constructor(s){this.s=s;this.m=new Map()}
  k(a,b){return a*4096+b}
  add(o,x,z,r){const s=this.s;for(let i=Math.floor((x-r)/s);i<=Math.floor((x+r)/s);i++)for(let j=Math.floor((z-r)/s);j<=Math.floor((z+r)/s);j++){const k=this.k(i,j);let l=this.m.get(k);if(!l)this.m.set(k,l=[]);l.push(o)}}
  at(x,z){return this.m.get(this.k(Math.floor(x/this.s),Math.floor(z/this.s)))||[]}}

// Sparmodus für schwache Grafikchips: dieselben Formen mit weniger Ecken
export const spar={an:false},grob={an:false};const sq=(n,m=5)=>grob.an?Math.max(n>9?6:4,Math.ceil(n*.36)):spar.an?Math.max(m,Math.ceil(n*.74)):n;
export const formen=T=>({...T,SphereGeometry:class extends T.SphereGeometry{constructor(r,a=32,b=16,...k){super(r,sq(a,12),sq(b,8),...k)}},CapsuleGeometry:class extends T.CapsuleGeometry{constructor(r,l,a=4,b=8){super(r,l,grob.an?2:spar.an?Math.min(3,a):a,sq(b,9))}},TorusGeometry:class extends T.TorusGeometry{constructor(r,t,a=12,b=48,k){super(r,t,sq(a,5),sq(b,18),k)}},LatheGeometry:class extends T.LatheGeometry{constructor(p,a=12,...k){super(p,sq(a,16),...k)}},CylinderGeometry:class extends T.CylinderGeometry{constructor(a,b,h,n=32,...k){super(a,b,h,sq(n,12),...k)}},ExtrudeGeometry:class extends T.ExtrudeGeometry{constructor(s,o){super(s,spar.an?{...o,bevelSegments:2,curveSegments:8}:o)}}});
// nur den benutzten Teil der Instanzdaten hochladen
export const hoch=m=>{for(const a of[m.instanceMatrix,m.instanceColor])if(a&&m.count){a.clearUpdateRanges();a.addUpdateRange(0,m.count*a.itemSize);a.needsUpdate=true}};
// Chrom, Glas und Gummi aus der Farbe ableiten: hellgrau glänzt metallisch, schwarz wird Glas
export const glanz=(m,glas=.5)=>{m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
{float mx=max(vColor.r,max(vColor.g,vColor.b)),mn=min(vColor.r,min(vColor.g,vColor.b)),sa=(mx-mn)/(mx+.001);float ch=smoothstep(.28,.5,mx)*(1.-smoothstep(.07,.17,sa)),du=1.-smoothstep(.012,.05,mx);metalnessFactor=mix(metalnessFactor,.92,ch);roughnessFactor=mix(mix(roughnessFactor,.13,ch),${glas.toFixed(2)},du);}`)};m.customProgramCacheKey=()=>'glanz'+glas;return m};

// Billiger Spiegelglanz für schwache Grafikchips: erfundener Himmel, Horizont und Sonnenpunkt statt Umgebungsbild
export const licht={value:1};
export const billig=(l,art,vor,ke='')=>{l.onBeforeCompile=q=>{vor?.(q);q.uniforms.hl=licht;const K={lack:'.05+.42*fr',glas:'.05+.5*fr',trim:'mix(mix(.04+.3*fr,.74,ch),.24+.55*fr,du)',robo:'mix(.08+.4*fr,.12+.5*fr,du)',fern:'mix(.1+.5*fr,.14+.5*fr,du)'}[art],vc=art!=='lack'&&art!=='glas';q.fragmentShader='uniform float hl;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`{vec3 nV=normalize(normal),vV=normalize(vViewPosition),rV=reflect(-vV,nV),rW=normalize((vec4(rV,0.)*viewMatrix).xyz);float fr=pow(1.-saturate(dot(nV,vV)),3.5);${vc?'float mx=max(vColor.r,max(vColor.g,vColor.b)),mn=min(vColor.r,min(vColor.g,vColor.b)),sa=(mx-mn)/(mx+.001),ch=smoothstep(.28,.5,mx)*(1.-smoothstep(.07,.17,sa)),du=1.-smoothstep(.012,.06,mx);':''}
float hz=${art==='lack'?'.05':'.05+.05*sin(atan(rW.x,rW.z)*7.)+.03*sin(atan(rW.x,rW.z)*17.)'};vec3 en=mix(mix(vec3(.40,.39,.38),vec3(.10,.105,.115),smoothstep(0.,-.45,rW.y)),mix(vec3(.98,.98,.96),vec3(.28,.50,.85),smoothstep(.05,.7,rW.y)),smoothstep(${art==='lack'?'-.12,.16':'-.015,.03'},rW.y-hz))*hl;float kk=${K};outgoingLight=mix(outgoingLight,en,kk);
#if NUM_DIR_LIGHTS > 0
outgoingLight+=directionalLights[0].color*${art==='trim'?'.12*(.3+ch+du)':'.22'}*pow(saturate(dot(rV,directionalLights[0].direction)),140.);
#endif
${art==='glas'?'diffuseColor.a=max(diffuseColor.a,.72+.25*kk);':''}}
#include <opaque_fragment>`)};const id='b'+art+ke;l.customProgramCacheKey=()=>id;return l};

// Verdichtete Karte: Innenstadt auf 78 %, Umland auf 55 %. Alle Lagen stehen im Quelltext im alten Maßstab und laufen hier durch
export const KC=.78,KO=.55;const sg=(v,a,b,c)=>v<a?c+(a-c)*KC+(v-a)*KO:v>b?c+(b-c)*KC+(v-b)*KO:c+(v-c)*KC,ig=(w,a,b,c)=>{const A=c+(a-c)*KC,B=c+(b-c)*KC;return w<A?a+(w-A)/KO:w>B?b+(w-B)/KO:c+(w-c)/KC};
export const kx=x=>sg(x,-745,485,-130),kz=z=>sg(z,-230,840,270),ikx=x=>ig(x,-745,485,-130),ikz=z=>ig(z,-230,840,270),kp=a=>[kx(a[0]),kz(a[1]),...a.slice(2)];

// Tuschekontur: Rückseiten entlang der Normalen aufgeblasen, Breite bleibt am Bildschirm etwa gleich
export const tusche=new THREE.MeshBasicMaterial({color:0x14100e,side:THREE.BackSide,fog:true});export const tuscheW={value:75};tusche.onBeforeCompile=q=>{q.uniforms.tw=tuscheW;q.vertexShader='uniform float tw;\n'+q.vertexShader;q.vertexShader=q.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
{vec3 n0=normal;float gr=1.;
#ifdef USE_INSTANCING
mat3 im=mat3(instanceMatrix);n0=im*(n0/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));gr=smoothstep(.03,.045,length(im[0]));
#endif
vec3 nn=normalize(normalMatrix*n0);float dd=-mvPosition.z;mvPosition.xyz+=nn*gr*min(.0024*dd,.05)*(1.-smoothstep(tw*.62,tw,dd));gl_Position=projectionMatrix*mvPosition;}`)};
export const kontur=m=>{const o=new THREE.Mesh(m.geometry,tusche);o.castShadow=false;o.userData.um=1;m.add(o);return m};

export const konturen=i=>{const o=new THREE.InstancedMesh(i.geometry,tusche,i.instanceMatrix.count);o.instanceMatrix=i.instanceMatrix;o.frustumCulled=false;o.castShadow=false;o.count=0;return o};
