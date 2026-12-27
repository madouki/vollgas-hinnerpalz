import * as THREE from 'three';
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
export const sstep=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const hyp=Math.hypot;
export const angd=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h2=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export function noise(x,y){const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return lerp(lerp(h2(a,b),h2(a+1,b),u),lerp(h2(a,b+1),h2(a+1,b+1),u),v)}
export const pick=(a,r=Math.random)=>a[Math.floor(r()*a.length)];
export function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]}
export function tex(c,rep=true,srgb=true){const t=new THREE.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
// Verschiebt, dreht und skaliert ein Bauwerk vom Entwurf an seinen echten Platz
export const XF={on:false,set(dx,dz,x,z,a=0,sx=1,sz=sx,sy=1){Object.assign(XF,{on:true,dx,dz,x,z,a,sx,sz,sy,c:Math.cos(a),s:Math.sin(a)})},p(x,z){const u=(x-XF.dx)*XF.sx,v=(z-XF.dz)*XF.sz;return[XF.x+u*XF.c+v*XF.s,XF.z-u*XF.s+v*XF.c]}};
const C=new THREE.Color();
// Sammelt Dreiecke mit Farbe und UV in einer einzigen Geometrie
export class Geo{
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[]}
  tri(a,b,c,col,ua=[0,0],ub=[0,0],uc=[0,0],sh=null){if(XF.on){const t=q=>{const[x,z]=XF.p(q[0],q[2]);return[x,q[1]*XF.sy,z]};a=t(a);b=t(b);c=t(c)}
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=hyp(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    C.set(col);let si=0;for(const q of[a,b,c]){const k=sh?sh[si++]:1;this.p.push(q[0],q[1],q[2]);this.n.push(nx,ny,nz);this.c.push(C.r*k,C.g*k,C.b*k)}
    this.u.push(...ua,...ub,...uc)}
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
  cyl(x,y,z,r0,r1,h,seg,col,cap=true){for(let i=0;i<seg;i++){const a=i/seg*6.2832,b=(i+1)/seg*6.2832,p=(q,r,yy)=>[x+Math.sin(q)*r,yy,z+Math.cos(q)*r];
    if(r1>0)this.quad(p(a,r0,y),p(b,r0,y),p(b,r1,y+h),p(a,r1,y+h),col,1/seg*Math.max(1,Math.round(r0*6.28/12)),h/14,i/seg*Math.max(1,Math.round(r0*6.28/12)));else this.tri(p(a,r0,y),p(b,r0,y),[x,y+h,z],col);
    if(cap&&r1>0)this.tri(p(a,r1,y+h),p(b,r1,y+h),[x,y+h,z],col)}}
  // Balken zwischen zwei Punkten
  beam(a,b,r,col,r2=r){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length();
    const g=new THREE.CylinderGeometry(r2,r,L,7).toNonIndexed();g.translate(0,L/2,0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate(...a);this.add(g,col)}
  ball(x,y,z,r,col,sy=1,det=1){const g=new THREE.IcosahedronGeometry(r,det);g.scale(1,sy,1);g.translate(x,y,z);this.add(g,col)}
  add(g,col){if(g.index)g=g.toNonIndexed();C.set(col);const p=g.attributes.position.array,n=g.attributes.normal.array;
    if(XF.on)for(let i=0;i<p.length;i+=3){const[x,z]=XF.p(p[i],p[i+2]);this.p.push(x,p[i+1]*XF.sy,z);this.n.push(n[i]*XF.c+n[i+2]*XF.s,n[i+1],-n[i]*XF.s+n[i+2]*XF.c)}else for(let i=0;i<p.length;i++){this.p.push(p[i]);this.n.push(n[i])}for(let i=0;i<p.length/3;i++){this.c.push(C.r,C.g,C.b);this.u.push(0,0)}return this}
  build(){const g=new THREE.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));
    f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('uv',this.u,2);g.computeBoundingSphere();return g}
}
export class Hash{constructor(s){this.s=s;this.m=new Map()}
  k(a,b){return a*4096+b}
  add(o,x,z,r){const s=this.s;for(let i=Math.floor((x-r)/s);i<=Math.floor((x+r)/s);i++)for(let j=Math.floor((z-r)/s);j<=Math.floor((z+r)/s);j++){const k=this.k(i,j);let l=this.m.get(k);if(!l)this.m.set(k,l=[]);l.push(o)}}
  at(x,z){return this.m.get(this.k(Math.floor(x/this.s),Math.floor(z/this.s)))||[]}}

// Sparmodus für schwache Grafikchips: dieselben Formen mit weniger Ecken
export const spar={an:false};const sq=(n,m=5)=>spar.an?Math.max(m,Math.ceil(n*.74)):n;
export const formen=T=>({...T,SphereGeometry:class extends T.SphereGeometry{constructor(r,a=32,b=16,...k){super(r,sq(a,12),sq(b,8),...k)}},CapsuleGeometry:class extends T.CapsuleGeometry{constructor(r,l,a=4,b=8){super(r,l,spar.an?Math.min(3,a):a,sq(b,9))}},TorusGeometry:class extends T.TorusGeometry{constructor(r,t,a=12,b=48,k){super(r,t,sq(a,5),sq(b,18),k)}},LatheGeometry:class extends T.LatheGeometry{constructor(p,a=12,...k){super(p,sq(a,16),...k)}},CylinderGeometry:class extends T.CylinderGeometry{constructor(a,b,h,n=32,...k){super(a,b,h,sq(n,12),...k)}},ExtrudeGeometry:class extends T.ExtrudeGeometry{constructor(s,o){super(s,spar.an?{...o,bevelSegments:2,curveSegments:8}:o)}}});
// nur den benutzten Teil der Instanzdaten hochladen
export const hoch=m=>{for(const a of[m.instanceMatrix,m.instanceColor])if(a&&m.count){a.clearUpdateRanges();a.addUpdateRange(0,m.count*a.itemSize);a.needsUpdate=true}};
// Chrom, Glas und Gummi aus der Farbe ableiten: hellgrau glänzt metallisch, schwarz wird Glas
export const glanz=(m,glas=.5)=>{m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
{float mx=max(vColor.r,max(vColor.g,vColor.b)),mn=min(vColor.r,min(vColor.g,vColor.b)),sa=(mx-mn)/(mx+.001);float ch=smoothstep(.28,.5,mx)*(1.-smoothstep(.07,.17,sa)),du=1.-smoothstep(.012,.05,mx);metalnessFactor=mix(metalnessFactor,.92,ch);roughnessFactor=mix(mix(roughnessFactor,.13,ch),${glas.toFixed(2)},du);}`)};m.customProgramCacheKey=()=>'glanz'+glas;return m};

// Billiger Spiegelglanz für schwache Grafikchips: erfundener Himmel, Horizont und Sonnenpunkt statt Umgebungsbild
export const licht={value:1};
export const billig=(l,art,vor)=>{l.onBeforeCompile=q=>{vor?.(q);q.uniforms.hl=licht;const K={lack:'.05+.42*fr',glas:'.24+.6*fr',trim:'mix(mix(.04+.3*fr,.74,ch),.24+.55*fr,du)',robo:'mix(.08+.4*fr,.12+.5*fr,du)',fern:'mix(.1+.5*fr,.14+.5*fr,du)'}[art],vc=art!=='lack'&&art!=='glas';q.fragmentShader='uniform float hl;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`{vec3 nV=normalize(normal),vV=normalize(vViewPosition),rV=reflect(-vV,nV),rW=normalize((vec4(rV,0.)*viewMatrix).xyz);float fr=pow(1.-saturate(dot(nV,vV)),3.5);${vc?'float mx=max(vColor.r,max(vColor.g,vColor.b)),mn=min(vColor.r,min(vColor.g,vColor.b)),sa=(mx-mn)/(mx+.001),ch=smoothstep(.28,.5,mx)*(1.-smoothstep(.07,.17,sa)),du=1.-smoothstep(.012,.06,mx);':''}
float hz=${art==='lack'?'.05':'.05+.05*sin(atan(rW.x,rW.z)*7.)+.03*sin(atan(rW.x,rW.z)*17.)'};vec3 en=mix(mix(vec3(.40,.39,.38),vec3(.10,.105,.115),smoothstep(0.,-.45,rW.y)),mix(vec3(.98,.98,.96),vec3(.28,.50,.85),smoothstep(.05,.7,rW.y)),smoothstep(${art==='lack'?'-.12,.16':'-.015,.03'},rW.y-hz))*hl;float kk=${K};outgoingLight=mix(outgoingLight,en,kk);
#if NUM_DIR_LIGHTS > 0
outgoingLight+=directionalLights[0].color*${art==='trim'?'.12*(.3+ch+du)':'.22'}*pow(saturate(dot(rV,directionalLights[0].direction)),140.);
#endif
${art==='glas'?'diffuseColor.a=max(diffuseColor.a,kk);':''}}
#include <opaque_fragment>`)};const id='b'+art+(vor?Math.random():'');l.customProgramCacheKey=()=>id;return l};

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
