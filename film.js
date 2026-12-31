// Kinobild: Luftperspektive, Lichtstrahlen, echte Wasserspiegelung, Gebrauchsspuren und Tiefenschärfe
import * as THREE from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {clamp} from './util.js';

/* ---------- Luftperspektive: Fernes verliert erst Farbe und Kontrast, dann geht es im Himmel auf ---------- */
// Der Dunst sitzt vor der Tonwertkurve, damit er auf allen Grafikstufen gleich aussieht. three reicht die Farbe je nach Ziel
// schon umgerechnet herein; die Probe mit linearToOutputTexel erkennt das und rechnet sie zurück
{const C=THREE.ShaderChunk;C.fog_vertex='#ifdef USE_FOG\nvFogDepth=length(mvPosition.xyz);\n#endif';C.fog_fragment='';C.opaque_fragment+=`
#if defined( USE_FOG ) && defined( FOG_EXP2 )
{float fd=fogDensity*vFogDepth,ff=1.-exp(-fd*fd-fd*.12);vec3 fc=fogColor;if(linearToOutputTexel(vec4(.5)).r>.6)fc=mix(fc/12.92,pow((fc+.055)/1.055,vec3(2.4)),step(.04045,fc));
float fl=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(mix(gl_FragColor.rgb,vec3(fl),min(.45,ff*.8)),fc,ff);}
#endif`}
const D=new THREE.Vector3(),FC=new THREE.Color(),SC=new THREE.Color(),BL=new THREE.Color(0x9fb6cc);
// Dichte je Grafikstufe: kleine Sichtweite braucht etwas mehr Dunst, damit nichts sichtbar aufpoppt
const DICHT=[.00062,.00068,.00085,.00115];
export function luft(scene,cam,world,G,weit){const u=world.skyU;if(!u)return;scene.fog??=new THREE.FogExp2(0xffffff,.001);const n=world.night;cam.getWorldDirection(D);
  const g=Math.max(0,D.dot(u.sun.value))**3*(1-n);FC.copy(u.hor.value).lerp(BL,.22*(1-n)*(1-G.rain)*(1-g));scene.fog.color.copy(FC).add(SC.copy(u.sc.value).multiplyScalar(.16*g));
  scene.fog.density=DICHT[G.q]*(1+G.rain*1.1)*(1-n*.25)/(G.q>1?Math.sqrt(clamp(weit,1,2)):1)}

/* ---------- Echte Spiegelung: die Welt noch einmal von unter dem Wasserspiegel aus zeichnen ---------- */
export const sp={spT:{value:null},spM:{value:new THREE.Matrix4()},spY:{value:0},spAn:{value:0}};
export const SPIEGELN=`if(spAn>.01&&abs(wP.y-spY)<.12){vec4 sq=spM*vec4(wP,1.);vec3 sV=normalize(cameraPosition-wP);float sd=length(cameraPosition-wP);vec2 su=sq.xy/sq.w+w*vec2(.22,.42)*(.18+.82/(1.+sd*.05));
float sf=(.1+.86*pow(1.-clamp(sV.y,0.,1.),3.2))*spAn;vec3 sc=min(texture2D(spT,clamp(su,.002,.998)).rgb,vec3(6.));outgoingLight=mix(outgoingLight,sc*vec3(.9,.96,.97),sf);diffuseColor.a=mix(diffuseColor.a,1.,sf);}
#if defined( USE_FOG ) && defined( FOG_EXP2 )
else if(spAn<-.5){vec3 hc=fogColor;if(linearToOutputTexel(vec4(.5)).r>.6)hc=mix(hc/12.92,pow((hc+.055)/1.055,vec3(2.4)),step(.04045,hc));vec3 sV=normalize(cameraPosition-wP);outgoingLight=mix(outgoingLight,hc*(.8+dot(w,vec2(1.6))),.08+.72*pow(1.-clamp(sV.y,0.,1.),5.));}
#endif
`;
const W=[];export const wasser=(m,r)=>{W.push({m,r});return m};
let rt,vc,pl,cp,nr=0;const FR=new THREE.Frustum(),M4=new THREE.Matrix4(),KU=new THREE.Sphere(),N=new THREE.Vector3(0,1,0),A=new THREE.Vector3(),B=new THREE.Vector3(),Q=new THREE.Vector4();
export function spiegelWeg(){sp.spAn.value=0;sp.spT.value=null;rt?.dispose();rt=null}
export function spiegel(ren,scene,cam,q,weg=[],sofort=false,aus=false){
  if(q>1){if(rt)spiegelWeg();sp.spAn.value=-1;return false}if(aus&&!sofort){sp.spAn.value=0;return false}
  M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FR.setFromProjectionMatrix(M4);let b=null,bd=1e9,R=0;const c=cam.position;
  for(const w of W){const p=w.m.position,d=Math.max(0,Math.hypot(p.x-c.x,p.z-c.z)-w.r);const r=Math.min(q?90:170,w.r*6);if(w.r<4||d>=bd||d>=r||c.y<p.y+.05||c.y>p.y+90)continue;KU.set(p,w.r);if(!FR.intersectsSphere(KU))continue;bd=d;b=w;R=r}
  if(!b){sp.spAn.value=0;return false}
  const y=b.m.position.y,neu=Math.abs(y-sp.spY.value)>.001||sp.spAn.value<=0;sp.spAn.value=clamp((R-bd)/25,.02,1);
  // Jedes zweite Bild genügt (mittlere Stufe: jedes dritte): die Matrix gehört zum Spiegelbild, deshalb bleibt es am richtigen Fleck
  if(!neu&&!sofort&&++nr%(q?3:2))return false;sp.spY.value=y;
  const s=ren.getDrawingBufferSize(A),bw=Math.min(q?512:960,s.x*.5|0)||1,bh=Math.max(1,Math.round(bw*s.y/s.x));
  if(!rt){rt=new THREE.WebGLRenderTarget(bw,bh,{type:THREE.HalfFloatType,samples:q?0:2});vc=new THREE.PerspectiveCamera();pl=new THREE.Plane()}else if(rt.width!==bw||rt.height!==bh)rt.setSize(bw,bh);
  vc.position.set(c.x,2*y-c.y,c.z);cam.getWorldDirection(A);A.y=-A.y;B.set(0,1,0).applyQuaternion(cam.quaternion);B.y=-B.y;vc.up.copy(B);vc.lookAt(A.add(vc.position));vc.far=cam.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);
  sp.spM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
  // Nahebene auf den Wasserspiegel legen, damit nichts unter Wasser ins Bild kommt
  pl.setFromNormalAndCoplanarPoint(N,A.set(0,y-.02,0)).applyMatrix4(vc.matrixWorldInverse);const P=vc.projectionMatrix,e=P.elements;cp??=new THREE.Vector4();cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);Q.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(Q));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;vc.projectionMatrixInverse.copy(P).invert();
  const V=[...W.map(w=>w.m),...weg].filter(o=>o&&o.visible),sm=ren.shadowMap,au=sm.autoUpdate,nu=sm.needsUpdate,z=ren.getRenderTarget();for(const o of V)o.visible=false;sm.autoUpdate=sm.needsUpdate=false;
  try{ren.setRenderTarget(rt);ren.clear();ren.render(scene,vc)}finally{ren.setRenderTarget(z);for(const o of V)o.visible=true;sm.autoUpdate=au;sm.needsUpdate=nu}
  sp.spT.value=rt.texture;return true}

/* ---------- Gebrauchsspuren: feste Flächen bekommen Schmutz, Körnung und ungleichmäßigen Glanz ---------- */
const RAU='float gh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float gn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1)),f.x),f.y),f.z);}\n';
export function alt(m,st=1){const v=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{v.call(m,s,r);if(!s.fragmentShader.includes('#include <roughnessmap_fragment>'))return; // einfache Fassung für schwache Stufen: ohne Spuren
  s.vertexShader='varying vec3 gP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 gP;\n'+RAU+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
float gd=length(vViewPosition),gl=smoothstep(.3,.55,roughnessFactor)*${st.toFixed(2)},ga=(1.-smoothstep(28.,95.,gd))*gl,gb=(1.-smoothstep(5.,20.,gd))*gl;float g1=.5,g2=.5;
if(ga>.01){g1=gn(gP*vec3(.55,.22,.55))*.65+gn(gP*vec3(2.3,.8,2.3))*.35;diffuseColor.rgb*=1.-ga*.24*smoothstep(.45,.8,g1);roughnessFactor=clamp(roughnessFactor+ga*(g1-.55)*.5,.08,1.);}
if(gb>.01){g2=gn(gP*21.);diffuseColor.rgb*=1.+gb*(g2-.5)*.13;}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(gb>.01){vec3 gq=vec3(gn(gP*21.+vec3(.35,0.,0.)),gn(gP*21.+vec3(0.,.35,0.)),gn(gP*21.+vec3(0.,0.,.35)))-g2;normal=normalize(normal-gb*.3*(viewMatrix*vec4(gq,0.)).xyz);}`)};m.customProgramCacheKey=()=>'alt'+st+k;return m}

/* ---------- Lichtstrahlen und Tiefenschärfe in einem Durchgang direkt nach dem Zeichnen ---------- */
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',TF='uniform float na,fe;float tief(sampler2D t,vec2 u){float z=texture2D(t,u).x;return na*fe/(fe-z*(fe-na));}\n';
// fokus: Entfernung in Metern (0 = alles scharf), blende: Stärke der Unschärfe
export const film={strahl:0,sonne:new THREE.Vector2(),farbe:new THREE.Color(),fokus:0,blende:0};
export class FilmPass extends Pass{constructor(cam){super();this.cam=cam;const o={depthTest:false,depthWrite:false,vertexShader:VS};this.r=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false});
    this.a=new THREE.ShaderMaterial({...o,uniforms:{tD:{value:null},tT:{value:null},so:{value:film.sonne},asp:{value:1}},fragmentShader:`uniform sampler2D tD,tT;uniform vec2 so;uniform float asp;varying vec2 vUv;
void main(){vec2 d=(so-vUv)*min(1.,.62/max(.001,length((so-vUv)*vec2(asp,1.))));float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.,g=1.,ge=0.;
for(int i=0;i<36;i++){vec2 u=vUv+d*(float(i)+j)/36.;vec2 q=(u-so)*vec2(asp,1.);float n=exp(-dot(q,q)*80.);float o=step(.99995,texture2D(tT,clamp(u,.001,.999)).x)*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);s+=o*n*g;ge+=g;g*=.965;}
gl_FragColor=vec4(vec3(s/ge)*3.*exp(-dot(vUv-so,vUv-so)*1.6),1.);}`});
    this.b=new THREE.ShaderMaterial({...o,uniforms:{tD:{value:null},tT:{value:null},tR:{value:null},px:{value:new THREE.Vector2()},st:{value:0},fa:{value:film.farbe},na:{value:.35},fe:{value:1700},fo:{value:0},bl:{value:0},asp:{value:1}},fragmentShader:TF+`uniform sampler2D tD,tT,tR;uniform vec2 px;uniform vec3 fa;uniform float st,fo,bl,asp;varying vec2 vUv;
float un(float z){return clamp((abs(z-fo)-max(.5,fo*.06))/z*bl,0.,.016);}
void main(){vec3 c=texture2D(tD,vUv).rgb;if(bl>0.){float z=tief(tT,vUv),r=un(z);vec3 s=c;float g=1.;for(int i=1;i<49;i++){float k=sqrt(float(i)/48.)*.016,a=float(i)*2.39996;vec2 u=vUv+vec2(cos(a)/asp,sin(a))*k;float y=tief(tT,u),e=un(y);if(y>z)e=min(e,r);float w=smoothstep(k-.0016,k+.0006,e);s+=min(texture2D(tD,u).rgb,vec3(7.))*w;g+=w;}c=s/g;}
if(st>0.){float q=(texture2D(tR,vUv+px*vec2(1.,.5)).r+texture2D(tR,vUv+px*vec2(-.5,1.)).r+texture2D(tR,vUv+px*vec2(-1.,-.5)).r+texture2D(tR,vUv+px*vec2(.5,-1.)).r)*.25;c+=fa*q*st;}
gl_FragColor=vec4(c,1.);}`});this.f=new FullScreenQuad(this.a)}
  setSize(w,h){this.r.setSize(Math.max(1,w>>2),Math.max(1,h>>2));this.b.uniforms.px.value.set(4/w,4/h);this.a.uniforms.asp.value=this.b.uniforms.asp.value=w/h}
  render(ren,wb,rb){const a=this.a.uniforms,b=this.b.uniforms;a.tT.value=b.tT.value=rb.depthTexture;b.tD.value=rb.texture;b.st.value=film.strahl;b.fo.value=film.fokus;b.bl.value=film.fokus>0?film.blende:0;b.na.value=this.cam.near;b.fe.value=this.cam.far;
    if(film.strahl>0){this.f.material=this.a;ren.setRenderTarget(this.r);this.f.render(ren);b.tR.value=this.r.texture}this.f.material=this.b;ren.setRenderTarget(this.renderToScreen?null:wb);this.f.render(ren)}
  dispose(){this.r.dispose();this.a.dispose();this.b.dispose();this.f.dispose()}}
// Sonnenstand aufs Bild legen; je tiefer die Sonne, desto kräftiger die Strahlen
export function strahlen(cam,world,G){const u=world.skyU;film.strahl=0;if(!u||G.q>1||world.night>.7)return;const s=u.sun.value;if(s.y<0||D.copy(cam.getWorldDirection(A)).dot(s)<.12)return;B.copy(cam.position).addScaledVector(s,1000).project(cam);film.sonne.set(B.x*.5+.5,B.y*.5+.5);const r=Math.max(Math.abs(B.x),Math.abs(B.y));if(r>1.7)return;film.farbe.copy(u.sc.value);film.strahl=(1-clamp((r-1)/.7,0,1))*(1-G.rain*.8)*(1-world.night)*(.45+.6*(1-clamp(s.y/.75,0,1)))}
