// Karte der Westpfalz (stark verkleinert): Straßennetz, Gelände, Orte
import * as THREE from 'three';
import {clamp,lerp,sstep,hyp,noise,rng,Hash} from './util.js';
// Echter Stadtplan: Kartendaten © OpenStreetMap-Mitwirkende (ODbL 1.0), aufbereitet in stadt.json
import {XF} from './util.js';
export const CITY=await(await fetch('stadt.json')).json();
export const X0=-1840,Z0=-820,WW=3176,WH=2480;
// Das Umland rückt nach außen, damit die Innenstadt im Maßstab 1:1 Platz hat
export const WX=x=>x<-300?x-330:x>300?x+170:x,WZ=z=>z>200?z+610:z,SX=x=>x+100,SZ=z=>z+670;
export const cityD=(x,z)=>hyp(Math.max(-745-x,0,x-485),Math.max(-230-z,0,z-840));
export const LM={},nodes={},edges=[],reserved=[],rects=[],crossings=[];
const r=rng(77);
export const TYPES={bab:{w:22,v:33,lane:[4.6,8.4]},b:{w:10,v:20,lane:[2.5]},city:{w:11,v:12,lane:[2.8],walk:3},fuzo:{w:9,v:5,lane:[1.6],walk:1.5},feld:{w:6.5,v:9,lane:[1.6]}};
export const lanes=e=>e.T?[e.one?0:e.w/4]:TYPES[e.type].lane,vel=e=>e.T?(e.h?13:8):TYPES[e.type].v,tw=q=>q.T||(TYPES[q.type].w+2*(TYPES[q.type].walk||0));
export const TOWNS=[ // Name, Zusatz, Mitte, Radius
 ['Kaiserslautern','Barbarossastadt',-130,270,760],['Landstuhl','Kreis Kaiserslautern',-1270,5,120],['Ramstein-Miesenbach','Kreis Kaiserslautern',-1420,-410,110],
 ['Kusel','Kreis Kusel',-1500,-640,120],['Otterberg','Kreis Kaiserslautern',40,-620,120],['Hochspeyer','Kreis Kaiserslautern',810,-60,110],
 ['Johanniskreuz','Pfälzerwald',550,1250,80],['Trippstadt','Kreis Kaiserslautern',40,1250,100],['Pirmasens','Schuhstadt',-1160,1390,150],['Zweibrücken','Rosenstadt',-1660,1030,130]];
const N=(id,x,z)=>N0(id,WX(x),WZ(z)),N0=(id,x,z)=>(nodes[id]={id,x,z,e:[]},id);
// Kaiserslauterer Innenstadt aus dem echten Stadtplan
CITY.nodes.forEach((p,i)=>N0('c'+i,...p));
const near=(x,z)=>{let b,d=1e9;for(const n of Object.values(nodes))if(n.id[0]==='c'){const q=(n.x-x)**2+(n.z-z)**2;if(q<d){d=q;b=n}}return b};
const town=(id,cx,cz,nx,nz,sx,sz,ang)=>{const c=Math.cos(ang),s=Math.sin(ang);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=(i-(nx-1)/2)*sx+(r()-.5)*12,b=(j-(nz-1)/2)*sz+(r()-.5)*12;N0(id+i+j,WX(cx)+a*c+b*s,WZ(cz)-a*s+b*c)}};
town('L',-940,5,3,2,75,62,.1);town('R',-1090,-410,2,2,75,65,-.1);town('U',-1170,-640,3,2,70,62,.15);town('O',40,-620,3,2,72,66,-.1);town('H',640,-60,2,2,78,60,.2);
town('P',-830,780,4,3,72,64,.12);town('Z',-1330,420,3,2,72,66,-.2);
N('A0',1140,-345);N('A1',880,-345);N('A2',300,-392);N('A3',20,-396);N0('A4',-700,-360);N('A5',-1000,-235);N('A6',-1480,-245);N('Aw',-600,-286);
N0('S1',SX(95),SZ(240));N0('S2',SX(86),SZ(330));N0('S3',SX(150),SZ(398));N0('S4',SX(252),SZ(392));N0('S5',SX(296),SZ(312));N0('S6',SX(245),SZ(226));N0('HT',SX(372),SZ(462));
N('J',380,640);N('T1',85,640);N('T2',0,652);N('G',-405,345);N('W',-560,560);N('B',-690,-330);
export const roads=[];
function road(type,ids){const pts=ids.map(i=>typeof i==='string'?nodes[i]:i.id?i:{x:i[2]?i[0]:WX(i[0]),z:i[2]?i[1]:WZ(i[1])});
  const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p.x,0,p.z)),false,'centripetal');let cur=null,all=[];
  for(let i=0;i<pts.length-1;i++){const L=hyp(pts[i+1].x-pts[i].x,pts[i+1].z-pts[i].z),n=Math.max(2,Math.ceil(L/6));
    if(pts[i].id){if(cur){cur.pts.push({x:pts[i].x,z:pts[i].z});close(cur,pts[i])}cur={a:pts[i],type,pts:[]}}
    for(let k=0;k<n;k++){const p=cv.getPoint((i+k/n)/(pts.length-1));const q={x:p.x,z:p.z};cur.pts.push(q);all.push(q)}}
  const e=pts.at(-1);cur.pts.push({x:e.x,z:e.z});all.push({x:e.x,z:e.z});close(cur,e);roads.push({type,pts:all})}
function close(e,b){e.b=b;e.i=edges.length;e.w??=TYPES[e.type].w;e.cum=[0];for(let i=1;i<e.pts.length;i++)e.cum.push(e.cum[i-1]+hyp(e.pts[i].x-e.pts[i-1].x,e.pts[i].z-e.pts[i-1].z));e.len=e.cum.at(-1);edges.push(e);e.a.e.push(e);b.e.push(e)}
const segH=new Hash(24);CITY.b.forEach((q,bi)=>{const p=q[0];for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const a=[p[j],p[j+1],p[i],p[i+1],bi],L=hyp(a[2]-a[0],a[3]-a[1]);segH.add(a,(a[0]+a[2])/2,(a[1]+a[3])/2,L/2+10)}});
const wall=(x,z)=>{let d=10,b=-1;for(const[a,c,e,f,i]of segH.at(x,z)){const X=e-a,Z=f-c,t=clamp(((x-a)*X+(z-c)*Z)/(X*X+Z*Z||1),0,1),q=hyp(x-a-X*t,z-c-Z*t);if(q<d){d=q;b=i}}return[d,b]};
const weg=new Set(),inQ=(p,x,z)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c;return c};
const frei=(pts,T)=>{const w=pts.map(p=>{const[d,b]=wall(p.x,p.z);if(b>=0&&inQ(CITY.b[b][0],p.x,p.z)){weg.add(b);return T}return clamp(2*d-.7,2.8,T)});pts.forEach((p,i)=>{let m=1e9;for(let k=-1;k<2;k++)m=Math.min(m,w[clamp(i+k,0,w.length-1)]);p.t=m});for(let q=0;q<2;q++)for(let i=1;i<pts.length-1;i++)pts[i].t=Math.min(pts[i].t,(pts[i-1].t+pts[i].t*2+pts[i+1].t)/4)};
for(const[k,a,b,T,one,n,m]of CITY.roads){const A=nodes['c'+a],Bn=nodes['c'+b],type=k==='f'?'fuzo':'city',raw=[[A.x,A.z]];for(let i=0;i<m.length;i+=2)raw.push([m[i],m[i+1]]);raw.push([Bn.x,Bn.z]);const pts=[{x:A.x,z:A.z}];for(let i=1;i<raw.length;i++){const p=raw[i-1],q=raw[i],c=Math.max(1,Math.ceil(hyp(q[0]-p[0],q[1]-p[1])/5));for(let t=1;t<=c;t++)pts.push({x:lerp(p[0],q[0],t/c),z:lerp(p[1],q[1],t/c)})}
  frei(pts,T);const mn=pts.reduce((a,p)=>a+p.t,0)/pts.length,wm=Math.min(T,mn);const q={type,T:wm,w:k==='f'?wm*.85:wm*.68,one,n,h:k==='h',osm:1};close({a:A,pts,...q},Bn);roads.push({pts,...q})}
const cr=(n,...p)=>{const k=roads.length,e=edges.length;road('city',p);roads[k].n=n;for(let i=e;i<edges.length;i++)edges[i].n=n};
N0('HW',-430,778);N0('H0',-178,776);N0('HE',90,778);N0('H2',250,780);
cr('Bahnhofstraße',near(-485,752),'HW','H0','HE','H2');cr('Eisenbahnstraße',near(-235,752),'H0');cr('Barbarossastraße',near(70,720),'HE');cr('Bremerstraße',near(205,738),'H2');
for(const[k,x,z]of[['K10',-300,-205],['K50',-40,-205],['K60',200,-205],['K01',-500,85],['K11',-318,-75],['K21',-170,-80],['K22',-120,60],['K31',30,-85],['K41',110,-60],['K51',165,-28],['K61',300,40],['K02',-700,100],['K12',-370,190],['K32',-60,320],['K42',100,300],['K52',120,160],['K62',470,125],['K03',-690,400],['K13',-300,410],['K33',0,330],['K43',100,460],['K53',350,430],['K04',-500,590],['K14',-250,650],['K44',170,560],['K64',415,640],['K00',-470,-200],['K30',-35,-215],['K63',400,430]])nodes[k]=near(x,z);nodes.K34=nodes.H0;
for(const [id,nx,nz] of [['L',3,2],['R',2,2],['U',3,2],['O',3,2],['H',2,2],['P',4,3],['Z',3,2]]){
  for(let i=0;i<nx;i++)road('city',[...Array(nz).keys()].map(j=>id+i+j));for(let j=0;j<nz;j++)road('city',[...Array(nx).keys()].map(i=>id+i+j))}
road('bab',['A0','A1',[600,-372],'A2','A3','A4','Aw','A5','A6']);
road('b',[near(180,-215),[190,-300,1],'A2']);road('b',[near(-35,-218),[-10,-300,1],'A3',[16,-490],'O11']);road('b',[near(-300,-215),[-318,-280,1],[-480,-345,1],'A4']);
road('b',[near(-738,95),[-800,80,1],[-920,-10,1],[-1050,-25,1],'L20']);road('b',['L00',[-1010,-110],'A5','R11']);road('b',['R00',[-1150,-510],'U11']);
road('b',['U20',[-900,-690],[-500,-640],[-250,-600],'O00']);road('b',['O20',[330,-610],[620,-520],[810,-430],'A1']);
road('b',[near(480,128),[560,90,1],[680,-20,1],'H00']);road('b',['H10',[830,-90],[900,-200],'A1']);
road('b',['H11',[660,130],[560,330],[470,500],'J']);road('b',[near(-735,755),[-790,820,1],[-800,900,1],'G',[-470,450],'W',[-650,690],'P30']);
road('b',['J',[230,620],'T1','T2',[-200,610],[-390,590],'W']);
road('b',['L01',[-1090,130],[-1200,260],'Z20']);road('b',['Z11',[-1300,600],[-1150,740],'P01']);
road('b',['A5',[-1100,-90],[-1130,40],[-1060,260],[-960,480],'P10']);
road('b',['H2','S1','S2','S3','S4','S5','S6','S1']);road('b',[near(428,655),[440,760,1],'S6']);road('b',['S3',[290,1110,1],[380,1200,1],'J']);
road('feld',['S4',[410,1112,1],'HT']);road('b',['Aw',[-640,-300],'B']);
for(const q of roads)if(!q.osm)for(const p of q.pts){for(let k=0;k<4;k++){const[d,b]=wall(p.x,p.z);if(b<0||d>tw(q)/2+.6&&!inQ(CITY.b[b][0],p.x,p.z)||weg.has(b))break;weg.add(b);for(const l of segH.m.values())for(let i=l.length-1;i>=0;i--)if(l[i][4]===b)l.splice(i,1)}}
CITY.b=CITY.b.filter((_,i)=>!weg.has(i));
// Bahnstrecke
export const rail=[];{const cv=new THREE.CatmullRomCurve3([[1310,800],[1060,700],[820,690],[600,770],[330,814],[100,824],[-178,824],[-420,830],[-620,850],[-760,800],[-900,560],[-1000,330],[-1110,140],[-1250,90],[-1400,88],[-1560,60],[-1830,40]].map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');
  const n=Math.round(cv.getLength()/6);for(let i=0;i<=n;i++){const p=cv.getPointAt(i/n);rail.push({x:p.x,z:p.z})}}
// Abstand zur nächsten Straße als Raster
const RS=4,RX=Math.ceil(WW/RS)+1,RZ=Math.ceil(WH/RS)+1,RD=new Float32Array(RX*RZ).fill(80),RR=new Float32Array(RX*RZ).fill(80);
function stamp(pts,hw,arrs){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b.x-a.x,dz=b.z-a.z,L=dx*dx+dz*dz||1,R=68;
  for(let gx=Math.max(0,((Math.min(a.x,b.x)-R-X0)/RS)|0);gx<=Math.min(RX-1,(Math.max(a.x,b.x)+R-X0)/RS);gx++)for(let gz=Math.max(0,((Math.min(a.z,b.z)-R-Z0)/RS)|0);gz<=Math.min(RZ-1,(Math.max(a.z,b.z)+R-Z0)/RS);gz++){
    const x=X0+gx*RS,z=Z0+gz*RS,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/L,0,1),d=hyp(x-a.x-dx*t,z-a.z-dz*t)-hw,k=gz*RX+gx;for(const A of arrs)if(d<A[k])A[k]=d}}}
for(const q of roads)stamp(q.pts,tw(q)/2,[RD,RR]);stamp(rail,3,[RR]);
const samp=(A,x,z)=>{const u=clamp((x-X0)/RS,0,RX-1.01),v=clamp((z-Z0)/RS,0,RZ-1.01),i=u|0,j=v|0,k=j*RX+i;return lerp(lerp(A[k],A[k+1],u-i),lerp(A[k+RX],A[k+RX+1],u-i),v-j)};
export const roadDist=(x,z)=>samp(RD,x,z),anyDist=(x,z)=>samp(RR,x,z);
// Gelände
const base=(x,z)=>30*sstep(862,1190,z)+16*sstep(-400,-660,z)+14*(noise(x/330+9,z/330+4)-.4)*sstep(20,260,cityD(x,z));
export const LAKE={x:-838,z:962,r:52};LAKE.y=base(LAKE.x,LAKE.z)-1;
export const STAD={x:292,z:982};
const FL=TOWNS.filter(t=>t[0]!=='Kaiserslautern').map(t=>[t[2],t[3],t[4]*.8,t[4]*1.7,base(t[2],t[3])]);
FL.push([STAD.x,STAD.z,112,196,17],[-1198,118,20,66,30],[472,1140,16,80,46],[LAKE.x,LAKE.z,80,150,LAKE.y+1],[-1020,-420,210,270,4]);
LM.castle=[-1198,118];LM.hum=[472,1150];
const smooth=(x,z)=>{let h=base(x,z);for(const f of FL){const d=hyp(x-f[0],z-f[1]);if(d<f[3])h=lerp(f[4],h,sstep(f[2],f[3],d))}return h};
export const forest=(x,z)=>{let f=sstep(862,930,z+40*noise(x/90,z/90))*.95;f=Math.max(f,sstep(.52,.6,noise(x/210+30,z/210+11))*(cityD(x,z)>45?1:0));
  f*=sstep(8,60,cityD(x,z));for(const t of TOWNS)if(t[4]<700)f*=sstep(t[4]*.75,t[4]*1.15,hyp(x-t[2],z-t[3]));for(const q of reserved)if(hyp(x-q[0],z-q[1])<q[2])f=0;if(inRect(x,z))f=0;return f};
export const inRect=(x,z,m=0)=>rects.some(r=>x>r[0]-m&&x<r[1]+m&&z>r[2]-m&&z<r[3]+m);
export const TS=8,TX=Math.round(WW/TS)+1,TZ=Math.round(WH/TS)+1,HM=new Float32Array(TX*TZ);
export const HUEGEL=(x,z)=>{const l=(a,b,v)=>clamp((v-a)/(b-a),0,1);return 4.4*Math.min(l(-288,-280,x),l(-176,-184,x),l(-252,-244,z),x<-252?l(-116,-132,z):l(-140,-148,z))};
export function buildHeights(){for(let j=0;j<TZ;j++)for(let i=0;i<TX;i++){const x=X0+i*TS,z=Z0+j*TS;let h=smooth(x,z);
  const m=sstep(9,62,anyDist(x,z));let flat=1;for(const f of FL)flat*=sstep(f[2]*.9,f[3],hyp(x-f[0],z-f[1]));
  const city=sstep(20,150,cityD(x,z));h+=m*flat*city*(26*(noise(x/120,z/120)-.32)*(.3+.7*sstep(800,950,z))+5*(noise(x/42,z/42)-.5));
  const dl=hyp((x-LAKE.x)*.8,z-LAKE.z)+9*noise(x/25,z/25);h-=9*sstep(LAKE.r+6,LAKE.r-18,dl)*sstep(2,14,anyDist(x,z));
  const ed=Math.min(x-X0,X0+WW-x,z-Z0,Z0+WH-z);h+=38*sstep(70,0,ed)*(.5+noise(x/60,z/60))*sstep(4,40,anyDist(x,z));HM[j*TX+i]=h+HUEGEL(x,z)}}
export function H(x,z){const u=clamp((x-X0)/TS,0,TX-1.001),v=clamp((z-Z0)/TS,0,TZ-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*TX+i;
  const h00=HM[k],h10=HM[k+1],h01=HM[k+TX],h11=HM[k+TX+1];return a+b<1?h00+(h10-h00)*a+(h01-h00)*b:h11+(h01-h11)*(1-a)+(h10-h11)*(1-b)}
export function along(e,s,off=0,dir=1){s=clamp(s,0,e.len);let i=1;while(i<e.cum.length-1&&e.cum[i]<s)i++;const a=e.pts[i-1],b=e.pts[i],L=e.cum[i]-e.cum[i-1]||1,t=(s-e.cum[i-1])/L;
  let dx=(b.x-a.x)/L*dir,dz=(b.z-a.z)/L*dir;return{x:lerp(a.x,b.x,t)-dz*off,z:lerp(a.z,b.z,t)+dx*off,yaw:Math.atan2(dx,dz)}}
export function nearEdge(x,z,type,nof){let best=null,bd=1e9;for(const e of edges){if(type&&e.type!==type||nof&&e.type==='fuzo')continue;for(let i=0;i<e.pts.length;i++){const p=e.pts[i],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;best={e,s:e.cum[i],x:p.x,z:p.z}}}}best.d=Math.sqrt(bd);return best}
// Kürzester Weg (Dijkstra) zwischen zwei Punkten, Ergebnis als Punktliste
export function route(ax,az,bx,bz){const A=nearEdge(ax,az),B=nearEdge(bx,bz),pts=[];const seg=(e,s0,s1)=>{const n=Math.max(1,Math.ceil(Math.abs(s1-s0)/12));for(let i=0;i<=n;i++)pts.push(along(e,lerp(s0,s1,i/n)))};
  if(A.e===B.e){seg(A.e,A.s,B.s);return pts}
  const D=new Map([[A.e.a,A.s],[A.e.b,A.e.len-A.s]]),prev=new Map(),done=new Set();const fin=n=>n===B.e.a?B.s:n===B.e.b?B.e.len-B.s:1e9;let best=null,bc=1e9;
  while(1){let n=null,d=1e9;for(const[k,v]of D)if(!done.has(k)&&v<d){d=v;n=k}if(!n||d>=bc)break;done.add(n);if(d+fin(n)<bc){bc=d+fin(n);best=n}
    for(const e of n.e){const m=e.a===n?e.b:e.a,c=d+e.len*(e.type==='bab'?.7:e.type==='fuzo'?2.6:e.h?.85:1)*(e.one&&e.b===n?2.2:1);if(c<(D.get(m)??1e9)){D.set(m,c);prev.set(m,[n,e])}}}
  if(!best)return pts;const ch=[];let n=best;while(prev.has(n)){const[p,e]=prev.get(n);ch.unshift([p,e]);n=p}
  seg(A.e,A.s,n===A.e.a?0:A.e.len);for(const[p,e]of ch)seg(e,e.a===p?0:e.len,e.a===p?e.len:0);seg(B.e,best===B.e.a?0:B.e.len,B.s);return pts}
export const solids=new Hash(24),treeHash=new Hash(12);
export function addPoly(p,y1){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);b=Math.max(b,p[i]);c=Math.min(c,p[i+1]);d=Math.max(d,p[i+1])}const o={p,y1};for(let i=Math.floor((a-3)/24);i<=Math.floor((b+3)/24);i++)for(let j=Math.floor((c-3)/24);j<=Math.floor((d+3)/24);j++){const k=solids.k(i,j);let l=solids.m.get(k);if(!l)solids.m.set(k,l=[]);l.push(o)}return o}
const inP=(p,x,z)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c;return c};
export function addSolid(x,z,w,d,ang,y1=99){if(XF.on){[x,z]=XF.p(x,z);w*=XF.sx;d*=XF.sz;ang+=XF.a;y1*=XF.sy}const o={x,z,a:w/2,b:d/2,s:Math.sin(ang),c:Math.cos(ang),y1:H(x,z)+y1};solids.add(o,x,z,hyp(w,d)/2);return o}
// Kreis gegen Rechtecke und Bäume; ruft cb(nx,nz,tiefe,objekt)
export function collide(x,z,rad,y,cb){for(const o of solids.at(x,z)){if(y>o.y1-.3)continue;if(o.p){const p=o.p;let bd=1e9,bx=0,bz=0;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const ax=p[j],az=p[j+1],ex=p[i]-ax,ez=p[i+1]-az,t=clamp(((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1),0,1),qx=ax+ex*t,qz=az+ez*t,d=(x-qx)**2+(z-qz)**2;if(d<bd){bd=d;bx=qx;bz=qz}}const d=Math.sqrt(bd),ins=inP(p,x,z);if(ins){if(d>1e-3)cb((bx-x)/d,(bz-z)/d,d+rad,o)}else if(d<rad&&d>1e-3)cb((x-bx)/d,(z-bz)/d,rad-d,o);continue}const dx=x-o.x,dz=z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,cu=clamp(u,-o.a,o.a),cv=clamp(v,-o.b,o.b);let nu=u-cu,nv=v-cv,d=hyp(nu,nv);
    if(d<rad){let dep;if(d<1e-4){const pu=o.a-Math.abs(u),pv=o.b-Math.abs(v);if(pu<pv){nu=Math.sign(u)||1;nv=0;dep=pu+rad}else{nu=0;nv=Math.sign(v)||1;dep=pv+rad}}else{nu/=d;nv/=d;dep=rad-d}cb(nu*o.c+nv*o.s,-nu*o.s+nv*o.c,dep,o)}}
  for(const t of treeHash.at(x,z)){const dx=x-t.x,dz=z-t.z,d=hyp(dx,dz),R=rad+t.r;if(d<R&&d>1e-4)cb(dx/d,dz/d,R-d,t)}}
export const inSolid=(x,z,y)=>solids.at(x,z).some(o=>{if(o.p)return y<o.y1&&inP(o.p,x,z);const dx=x-o.x,dz=z-o.z;return y<o.y1&&Math.abs(dx*o.c-dz*o.s)<o.a&&Math.abs(dx*o.s+dz*o.c)<o.b});

// Grünflächen aus dem Plan (für Gras in der Stadt)
const PK=CITY.areas.filter(a=>a[0]==='p').map(([,p])=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);b=Math.max(b,p[i]);c=Math.min(c,p[i+1]);d=Math.max(d,p[i+1])}return{p,a,b,c,d}});
export const inPark=(x,z)=>PK.some(q=>x>q.a&&x<q.b&&z>q.c&&z<q.d&&inP(q.p,x,z));
