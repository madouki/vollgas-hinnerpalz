// Karte der Hinnerpalz (stark verkleinert): Straßennetz, Gelände, Orte
import * as THREE from 'three';
import {clamp,lerp,sstep,hyp,noise,rng,Hash} from './util.js';
// Stadtplan: frei umgebaut (Straßen verlegt, gestrichen, ergänzt, umbenannt), Grundlage Kartendaten © OpenStreetMap-Mitwirkende (ODbL 1.0), aufbereitet in stadt.json
import {XF,KC,KO,kx,kz,ikx,ikz,kp} from './util.js';
export const CITY=await(await fetch('stadt.json?v=leise28')).json();
{const fl=m=>{for(let i=0;i<m.length;i+=2){m[i]=kx(m[i]);m[i+1]=kz(m[i+1])}return m};CITY.nodes=CITY.nodes.map(kp);for(const q of CITY.roads)fl(q[6]);for(const k in CITY.spec){const q=CITY.spec[k];CITY.spec[k]=[kx(q[0]),kz(q[1]),q[2]*.88,q[3]*.88,q[4]]}CITY.trees=CITY.trees.map(kp);CITY.brunnen=CITY.brunnen.map(kp);for(const q of CITY.areas)fl(q[1]);CITY.wege.forEach(fl);CITY.gassen.forEach(fl);for(const k in CITY.mob)CITY.mob[k]=CITY.mob[k].map(kp);
 for(const b of CITY.b){fl(b[0]);const p=b[0],n=p.length/2;let x=0,z=0;for(let i=0;i<p.length;i+=2){x+=p[i]/n;z+=p[i+1]/n}const u=.955;for(let i=0;i<p.length;i+=2){p[i]=x+(p[i]-x)*u;p[i+1]=z+(p[i+1]-z)*u}const o=b[4];b[4]=[kx(o[0]),kz(o[1]),o[2]*KC*u,o[3]*KC*u,o[4]];if(b[7]?.s)b[7].s=b[7].s.map(q=>[q[0],kx(q[1]),kz(q[2])])}}
export const X0=Math.floor(kx(-1840)),Z0=Math.floor(kz(-840)),WW=Math.ceil((kx(1340)-X0)/8)*8,WH=Math.ceil((kz(1680)-Z0)/8)*8;
// Das Umland rückt nach außen, damit die Innenstadt im Maßstab 1:1 Platz hat
export const WX=x=>x<-300?x-330:x>300?x+170:x,WZ=z=>z>200?z+610:z,SX=x=>kx(292)+(x-192)*.88,SZ=z=>kz(982)+(z-312)*.88;
export const cityD=(x,z)=>hyp(Math.max(kx(-745)-x,0,x-kx(485)),Math.max(kz(-230)-z,0,z-kz(840)));
export const LM={},nodes={},edges=[],reserved=[],rects=[],crossings=[];
const r=rng(77);
export const TYPES={bab:{w:22,v:33,lane:[4.6,8.4]},b:{w:10,v:20,lane:[2.5]},city:{w:11,v:12,lane:[2.8],walk:3},fuzo:{w:9,v:5,lane:[1.6],walk:1.5},feld:{w:6.5,v:9,lane:[1.6]}};
export const lanes=e=>e.T?[e.one?0:e.w/4]:TYPES[e.type].lane,vel=e=>e.T?(e.h?13:8):TYPES[e.type].v,tw=q=>q.T||(TYPES[q.type].w+2*(TYPES[q.type].walk||0));
export const TOWNS=[ // Name, Zusatz, Mitte, Radius
 ['Kaisersleise','Rotbartstadt',kx(-130),kz(270),593],['Landsteg','Kreis Kaisersleise',kx(-1270),kz(5),89],['Rammfels-Moosbach','Kreis Kaisersleise',kx(-1420),kz(-410),81],
 ['Kusenau','Kreis Kusenau',kx(-1500),kz(-640),89],['Otterhain','Kreis Kaisersleise',kx(40),kz(-620),89],['Hochsporn','Kreis Kaisersleise',kx(810),kz(-60),81],
 ['Johannisrain','Hinnerpälzer Wald',kx(550),kz(1250),59],['Trippenthal','Kreis Kaisersleise',kx(40),kz(1250),74],['Pirmenhain','Schuhstadt',kx(-1160),kz(1390),111],['Zweibogen','Rosenstadt',kx(-1660),kz(1030),96]];
const N=(id,x,z)=>N0(id,kx(WX(x)),kz(WZ(z))),N0=(id,x,z)=>(nodes[id]={id,x,z,e:[]},id);
// Kaisersleiser Innenstadt aus dem umgebauten Plan
CITY.nodes.forEach((p,i)=>N0('c'+i,...p));
const da=new Set(CITY.roads.flatMap(q=>['c'+q[1],'c'+q[2]]));const near=(x0,z0)=>{const x=kx(x0),z=kz(z0);let b,d=1e9;for(const n of Object.values(nodes))if(da.has(n.id)){const q=(n.x-x)**2+(n.z-z)**2;if(q<d){d=q;b=n}}return b};
const town=(id,cx,cz,nx,nz,sx,sz,ang)=>{const c=Math.cos(ang),s=Math.sin(ang);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=((i-(nx-1)/2)*sx+(r()-.5)*12)*.9,b=((j-(nz-1)/2)*sz+(r()-.5)*12)*.9;N0(id+i+j,kx(WX(cx))+a*c+b*s,kz(WZ(cz))-a*s+b*c)}};
town('L',-940,5,3,2,75,62,.1);town('R',-1090,-410,2,2,75,65,-.1);town('U',-1170,-640,3,2,70,62,.15);town('O',40,-620,3,2,72,66,-.1);town('H',640,-60,2,2,78,60,.2);
town('P',-830,780,4,3,72,64,.12);town('Z',-1330,420,3,2,72,66,-.2);
N('A0',1140,-345);N('A1',880,-345);N('A2',300,-392);N('A3',20,-396);N0('A4',kx(-700),kz(-360));N('A5',-1000,-235);N('A6',-1480,-245);N('Aw',-600,-286);
N0('S1',SX(95),SZ(240));N0('S2',SX(86),SZ(330));N0('S3',SX(150),SZ(398));N0('S4',SX(252),SZ(392));N0('S5',SX(296),SZ(312));N0('S6',SX(245),SZ(226));N0('HT',SX(372),SZ(462));
N('J',380,640);N('T1',85,640);N('T2',0,652);N('G',-405,345);N('W',-560,560);N('B',-690,-330);
export const roads=[];
function road(type,ids){const pts=ids.map(i=>typeof i==='string'?nodes[i]:i.id?i:{x:kx(i[2]?i[0]:WX(i[0])),z:kz(i[2]?i[1]:WZ(i[1]))});
  const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p.x,0,p.z)),false,'centripetal');let cur=null,all=[];
  for(let i=0;i<pts.length-1;i++){const L=hyp(pts[i+1].x-pts[i].x,pts[i+1].z-pts[i].z),n=Math.max(2,Math.ceil(L/6));
    if(pts[i].id){if(cur){cur.pts.push({x:pts[i].x,z:pts[i].z});close(cur,pts[i])}cur={a:pts[i],type,pts:[]}}
    for(let k=0;k<n;k++){const p=cv.getPoint((i+k/n)/(pts.length-1));const q={x:p.x,z:p.z};cur.pts.push(q);all.push(q)}}
  const e=pts.at(-1);cur.pts.push({x:e.x,z:e.z});all.push({x:e.x,z:e.z});close(cur,e);roads.push({type,pts:all})}
function close(e,b){e.b=b;e.i=edges.length;e.w??=TYPES[e.type].w;e.cum=[0];for(let i=1;i<e.pts.length;i++)e.cum.push(e.cum[i-1]+hyp(e.pts[i].x-e.pts[i-1].x,e.pts[i].z-e.pts[i-1].z));e.len=e.cum.at(-1);edges.push(e);e.a.e.push(e);b.e.push(e)}
// Häuser rücken von den Fahrstraßen ab, damit in der verdichteten Stadt genug Platz zum Fahren bleibt
{const hs=new Hash(30);CITY.b.forEach((b,i)=>{b.i=i;const o=b[4];hs.add(b,o[0],o[1],hyp(o[2],o[3])/2+12)});const kand=[];for(const[k,a,b,T,,,m]of CITY.roads){if(k==='f')continue;const raw=[CITY.nodes[a]];for(let i=0;i<m.length;i+=2)raw.push([m[i],m[i+1]]);raw.push(CITY.nodes[b]);const hw=Math.max(k==='h'?12.6:10.6,Math.min(16,T*.9))/2+.35;for(let i=1;i<raw.length;i++){const p=raw[i-1],q=raw[i],L=hyp(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.ceil(L/4));for(let t=0;t<=n;t++)kand.push([lerp(p[0],q[0],t/n),lerp(p[1],q[1],t/n),hw])}}
 for(let runde=0;runde<2;runde++){const V=new Map();for(const[x,z,hw]of kand)for(const b of hs.at(x,z)){const p=b[0];let d=1e9,X=0,Z=0;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const ax=p[j],az=p[j+1],ex=p[i]-ax,ez=p[i+1]-az,t=clamp(((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1),0,1),qx=ax+ex*t,qz=az+ez*t,e=hyp(qx-x,qz-z);if(e<d){d=e;X=qx-x;Z=qz-z}}if(d>=hw||d<.2)continue;const f=(hw-d)/d,v=V.get(b)||[0,0];if(hyp(X*f,Z*f)>hyp(v[0],v[1]))V.set(b,[X*f,Z*f])}for(const[b,v]of V){const l=hyp(v[0],v[1]),g=Math.min(1,3.4/l),x=v[0]*g,z=v[1]*g;for(let i=0;i<b[0].length;i+=2){b[0][i]+=x;b[0][i+1]+=z}b[4]=[b[4][0]+x,b[4][1]+z,...b[4].slice(2)];if(b[7]?.s)b[7].s=b[7].s.map(q=>[q[0],q[1]+x,q[2]+z])}}}
const segH=new Hash(24);CITY.b.forEach((q,bi)=>{const p=q[0];for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const a=[p[j],p[j+1],p[i],p[i+1],bi],L=hyp(a[2]-a[0],a[3]-a[1]);segH.add(a,(a[0]+a[2])/2,(a[1]+a[3])/2,L/2+10)}});
const wall=(x,z)=>{let d=10,b=-1;for(const[a,c,e,f,i]of segH.at(x,z)){const X=e-a,Z=f-c,t=clamp(((x-a)*X+(z-c)*Z)/(X*X+Z*Z||1),0,1),q=hyp(x-a-X*t,z-c-Z*t);if(q<d){d=q;b=i}}return[d,b]};
const weg=new Set(),inQ=(p,x,z)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c;return c};
const frei=(pts,T)=>{const w=pts.map(p=>{const[d,b]=wall(p.x,p.z);if(b>=0&&inQ(CITY.b[b][0],p.x,p.z)){weg.add(b);return T}return clamp(2*d-.7,2.8,T)});pts.forEach((p,i)=>{let m=1e9;for(let k=-1;k<2;k++)m=Math.min(m,w[clamp(i+k,0,w.length-1)]);p.t=m});for(let q=0;q<2;q++)for(let i=1;i<pts.length-1;i++)pts[i].t=Math.min(pts[i].t,(pts[i-1].t+pts[i].t*2+pts[i+1].t)/4)};
for(const[k,a,b,T,one,n,m,eng]of CITY.roads){const A=nodes['c'+a],Bn=nodes['c'+b],type=k==='f'?'fuzo':'city',raw=[[A.x,A.z]];for(let i=0;i<m.length;i+=2)raw.push([m[i],m[i+1]]);raw.push([Bn.x,Bn.z]);const pts=[{x:A.x,z:A.z}];for(let i=1;i<raw.length;i++){const p=raw[i-1],q=raw[i],c=Math.max(1,Math.ceil(hyp(q[0]-p[0],q[1]-p[1])/5));for(let t=1;t<=c;t++)pts.push({x:lerp(p[0],q[0],t/c),z:lerp(p[1],q[1],t/c)})}
  const TB=Math.min(eng||99,Math.max(T*.92,k==='h'?12.5:k==='f'?9:10.5));frei(pts,TB);const mn=pts.reduce((a,p)=>a+p.t,0)/pts.length,wm=Math.min(TB,mn);const q={type,T:wm,w:k==='f'?wm*.85:wm*.68,one,n,h:k==='h',osm:1};close({a:A,pts,...q},Bn);roads.push({pts,...q})}
const cr=(n,...p)=>{const k=roads.length,e=edges.length;road('city',p);roads[k].n=n;for(let i=e;i<edges.length;i++)edges[i].n=n};
N0('X1',-1000,300);N0('JT',196,931);N0('HW',kx(-430),kz(778));N0('H0',kx(-178),kz(776));N0('HE',kx(90),kz(778));N0('H2',kx(250),kz(780));
N0('W0',-697,51);N0('EN',124,-150);N0('T7',-453,671);N0('V1',-684,-22);N0('V2',-662,-65);N0('NW',-403,-183);N('FN',330,-610);N0('E0',238,-141);N0('E1',306,-137);N0('E2',373,-60);N0('E3',377,0);N0('E4',375,43);N0('E5',368,146);N0('T8',-438,800);N0('T9',-262,802);N0('TR',-470,kz(1212));N0('W1',-658,105);N0('W2',-692,424);N0('W3',-671,503);
const WESTEND=()=>{const s=(x,z)=>near(ikx(x),ikz(z)),X=(x,z)=>[ikx(x),ikz(z),1];cr('Kronenstraße',s(-608,379),X(-655,403),'W2',X(-687,465),'W3',X(-650,565),X(-624,615),near(-735,755));cr('Albert-Schwitzer-Straße','W1',X(-688,140),X(-701,190),X(-702,290),X(-703,370),'W2');cr('Naddelstraße',s(-608,490),X(-640,497),'W3');cr('Mariannenstraße',s(-606,21),X(-650,25),'W0');
 cr('Trippenthaler Straße',near(-485,752),'T7',X(-458,722),'T8');cr('Lodenstraße',near(-735,755),X(-563,664),X(-500,667),'T7');cr('Parkverbotstraße','c37',X(-462,642),'T7');road('city',['T8',X(-425,868),X(-440,905),'TR']);road('city',['T8',X(-330,806),'T9',X(-170,794),X(-120,752),X(-20,752),X(60,748),'S1']);
 cr('Nordzugstraße','EN',X(170,-143),'E0','E1',X(345,-122),'E2','E3','E4',X(372,95),'E5');for(const p of[['c225','E0'],['c226','E1'],['c221','E2'],['c294','E3'],['c337','E4'],[near(480,128),'c308']])road('city',p);
 cr('Rotbartring','c336',X(353,250),'c210',X(354,332),'c17',X(357,420),X(379,480),X(379,540),X(345,572),'c366');
 cr('Leisestraße','W0',X(-692,5),'V1','V2',X(-634,-92),'c298');for(const p of[['c59','V1'],['c283','V2'],['c345',X(-583,-113),'c371'],['c15',X(-396,-150),'NW'],['O21',X(85,-262),X(146,-237),X(215,-262),X(290,-308),'FN']])road('city',p)};
cr('Bahnsteigstraße',near(-485,752),'HW','H0','HE','H2');cr('Bimmelbahnstraße',near(-235,752),'H0');cr('Rotbartstraße',near(70,720),'HE');cr('Bremserstraße',near(205,738),'H2');
for(const[k,x,z]of[['K10',-300,-205],['K50',-40,-205],['K60',200,-205],['K01',-500,85],['K11',-318,-75],['K21',-170,-80],['K22',-120,60],['K31',30,-85],['K41',110,-60],['K51',165,-28],['K61',300,40],['K02',-700,100],['K12',-370,190],['K32',-60,320],['K42',100,300],['K52',120,160],['K62',470,125],['K03',-690,400],['K13',-300,410],['K33',0,330],['K43',100,460],['K53',350,430],['K04',-500,590],['K14',-250,650],['K44',170,560],['K64',415,640],['K00',-470,-200],['K30',-35,-215],['K63',400,430]])nodes[k]=near(x,z);nodes.K34=nodes.H0;
for(const [id,nx,nz] of [['L',3,2],['R',2,2],['U',3,2],['O',3,2],['H',2,2],['P',4,3],['Z',3,2]]){
  for(let i=0;i<nx;i++)road('city',[...Array(nz).keys()].map(j=>id+i+j));for(let j=0;j<nz;j++)road('city',[...Array(nx).keys()].map(i=>id+i+j))}
road('bab',['A0','A1',[600,-372],'A2','A3','A4','Aw','A5','A6']);
road('b',[near(180,-215),'EN','A2']);road('b',[near(-35,-218),[-10,-300,1],'A3',[16,-490],'O11']);road('b',[near(-300,-215),[-318,-280,1],'NW','A4']);
road('b',[near(-738,95),'W1','W0',[-920,-10,1],[-1050,-25,1],'L20']);WESTEND();N0('KG',-966,-70);road('b',['L00',[-1063,-95],'KG','A5','R11']);road('b',['R00',[-1150,-510],'U11']);
road('b',['U20',[-900,-690],[-600,-692],[-480,-655],[-250,-600],'O00']);road('b',['O20','FN',[620,-520],[810,-430],'A1']);
road('b',[near(480,128),'E5',[560,90,1],[680,-20,1],'H00']);road('b',['H10',[830,-90],[900,-200],'A1']);
road('b',['H11',[660,130],[560,330],[470,500],'J']);road('b',[near(-735,755),[-790,820,1],[-800,900,1],'G',[-470,450],'W',[-650,690],'P30']);
road('b',['J','JT','T1','T2',[-200,610],'TR',[-390,590],'W']);
{const X=(x,z)=>[ikx(x),ikz(z),1];road('b',['L01',X(-984,185),'X1',X(-1034,420),X(-1044,600),'Z20']);road('b',['X1',X(-972,430),X(-950,650),X(-905,830),'P10']);road('b',['S3',X(180,898),'JT'])}road('b',['Z11',[-1300,600],[-1150,740],'P01']);
N0('KR',-1012,-70);road('b',['KR','KG']);
road('b',['H2','S1','S2','S3','S4','S5','S6','S1']);road('b',[near(428,655),[440,760,1],'S6']);
road('feld',['S4',[410,1112,1],'HT']);road('b',['Aw',[-640,-300],'B']);
for(const q of roads)if(!q.osm)for(const p of q.pts){for(let k=0;k<4;k++){const[d,b]=wall(p.x,p.z);if(b<0||d>tw(q)/2+.6&&!inQ(CITY.b[b][0],p.x,p.z)||weg.has(b))break;weg.add(b);for(const l of segH.m.values())for(let i=l.length-1;i>=0;i--)if(l[i][4]===b)l.splice(i,1)}}
CITY.b=CITY.b.filter((_,i)=>!weg.has(i));
// Bahnstrecke
export const rail=[];{const cv=new THREE.CatmullRomCurve3([[1310,800],[1060,700],[820,690],[600,770],[330,814],[100,824],[-178,824],[ikx(-262),ikz(694)],[ikx(-340),ikz(694)],[-420,830],[-620,850],[-760,800],[-900,560],[-1000,330],[-1110,140],[-1250,90],[-1400,88],[-1560,60],[-1830,40]].map(p=>new THREE.Vector3(kx(p[0]),0,kz(p[1])+9)),false,'centripetal');
  const n=Math.round(cv.getLength()/6);for(let i=0;i<=n;i++){const p=cv.getPointAt(i/n);rail.push({x:p.x,z:p.z})}}
// Burgtunnel: die Bahn fährt unter Burg Rabenfels durch statt über den Berg. a, b = Portale als Gleisnummer
export const TUNNEL=(()=>{const[cx,cz]=kp([-1198,118]);let a=-1,b=-1;rail.forEach((p,i)=>{if(hyp(p.x-cx,p.z-cz)<43){if(a<0)a=i;b=i}});return{a,b,u:a-3,v:b+3}})();
// Abstand zur nächsten Straße als Raster
const RS=4,RX=Math.ceil(WW/RS)+1,RZ=Math.ceil(WH/RS)+1,RD=new Float32Array(RX*RZ).fill(80),RR=new Float32Array(RX*RZ).fill(80);
function stamp(pts,hw,arrs){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b.x-a.x,dz=b.z-a.z,L=dx*dx+dz*dz||1,R=68;
  for(let gx=Math.max(0,((Math.min(a.x,b.x)-R-X0)/RS)|0);gx<=Math.min(RX-1,(Math.max(a.x,b.x)+R-X0)/RS);gx++)for(let gz=Math.max(0,((Math.min(a.z,b.z)-R-Z0)/RS)|0);gz<=Math.min(RZ-1,(Math.max(a.z,b.z)+R-Z0)/RS);gz++){
    const x=X0+gx*RS,z=Z0+gz*RS,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/L,0,1),d=hyp(x-a.x-dx*t,z-a.z-dz*t)-hw,k=gz*RX+gx;for(const A of arrs)if(d<A[k])A[k]=d}}}
for(const q of roads)stamp(q.pts,tw(q)/2,[RD,RR]);stamp(rail,3,[RR]);
// Almdorf-Galopp: Rundkurs aus Zipflhosn Karts, fest in die Waldwiesen westlich der Stadt gelegt. C = Eckpunkte, cp(v) = Weg am Eckpunkt v, berg = [Eckpunkt, Höhe]
const RO=RR.slice();export const ALM=(()=>{const C=[[-62,-100],[-10,-104],[45,-98],[92,-78],[116,-38],[96,-4],[48,-14],[2,-34],[-34,-14],[-14,22],[38,26],[92,34],[112,68],[78,98],[22,102],[-36,98],[-84,82],[-112,44],[-118,-6],[-112,-56],[-96,-88]].map(([x,z])=>new THREE.Vector3(-882-z*.9,0,314+x*.9)),c=new THREE.CatmullRomCurve3(C,true,'centripetal'),N=C.length,P=[];for(let i=0;i<=N*14;i++){const q=c.getPoint(i/N/14%1),l=P.at(-1);P.push({x:q.x,z:q.z,s:l?l.s+hyp(q.x-l.x,q.z-l.z):0})}
  const L=P.at(-1).s,cp=v=>{const u=((v%N)+N)%N*14,i=u|0;return lerp(P[i].s,P[i+1].s,u-i)},a=(s,o=0)=>{s=((s%L)+L)%L;let i=1;while(i<P.length-1&&P[i].s<s)i++;const p=P[i-1],q=P[i],l=q.s-p.s||1,t=(s-p.s)/l,dx=(q.x-p.x)/l,dz=(q.z-p.z)/l;return{x:lerp(p.x,q.x,t)+dz*o,z:lerp(p.z,q.z,t)-dx*o,yaw:Math.atan2(dx,dz)}};
  const B=[[0,0],[3.2,1],[5,4.5],[8,10],[10.6,14],[12.2,12],[13.6,8.5],[16.2,8.5],[17.2,7],[19.2,1.5],[20,0],[21,0]],berg=v=>{let i=1;while(B[i][0]<v)i++;const p=B[i-1],q=B[i];return lerp(p[1],q[1],sstep(0,1,(v-p[0])/(q[0]-p[0])))};
  let w=null,bd=1e9;for(const q of roads){if(q.type==='bab')continue;for(const p of q.pts)for(let i=0;i<P.length;i+=4){const d=hyp(p.x-P[i].x,p.z-P[i].z);if(d<bd){bd=d;w=[{x:p.x,z:p.z},{x:P[i].x,z:P[i].z}]}}}
  for(let i=0;i<P.length;i+=5)reserved.push([P[i].x,P[i].z,22]);for(let t=0;t<=1;t+=.05)reserved.push([lerp(w[0].x,w[1].x,t),lerp(w[0].z,w[1].z,t),7]);return{P,L,N,cp,a,berg,weg:w}})();stamp(ALM.P,5.3,[RD,RR]);stamp(ALM.weg,2.6,[RD,RR]);
const samp=(A,x,z)=>{const u=clamp((x-X0)/RS,0,RX-1.01),v=clamp((z-Z0)/RS,0,RZ-1.01),i=u|0,j=v|0,k=j*RX+i;return lerp(lerp(A[k],A[k+1],u-i),lerp(A[k+RX],A[k+RX+1],u-i),v-j)};
export const roadDist=(x,z)=>samp(RD,x,z),anyDist=(x,z)=>samp(RR,x,z);
// Gelände
const base=(x,z)=>30*sstep(870,1230,ikz(z))+16*sstep(-400,-660,ikz(z))+14*(noise(x/330+9,z/330+4)-.4)*sstep(20,260,cityD(x,z));
export const LAKE={x:-760,z:785,r:46,a:88,b:41};export const imWoog=(x,z,m=0)=>hyp((x-LAKE.x)/(LAKE.a+m),(z-LAKE.z)/(LAKE.b+m));LAKE.y=base(LAKE.x,LAKE.z)-1;
export const STAD={x:kx(292),z:kz(982)};
const FL=TOWNS.filter(t=>t[0]!=='Kaisersleise').map(t=>[t[2],t[3],t[4]*.8,t[4]*1.7,base(t[2],t[3])]);
export const BASE=[kx(-1020),kz(-450)-46],FUNK=kp([-430,1135]),TISCH=kp([-900,1430]),LICHT=kp([-1700,-330]);FL.push([-735,575,15,50,19],[-344,776,36,60,base(-344,776)],[-605,-262,32,48,base(-605,-262)],[-650,-128,32,50,base(-650,-128)],[-764,-76,40,60,base(-764,-76)],[474,92,56,92,base(474,92)],[386,185,34,58,base(386,185)],[STAD.x,STAD.z,98,150,17],[324,768,38,66,16.5],[...kp([-1198,118]),18,52,30],[...kp([472,1140]),14,56,46],[LAKE.x,LAKE.z,112,152,LAKE.y+1],[-645,449,28,44,base(-645,449)],[-648,284,36,52,base(-648,284)],[-659,352,29,42,base(-659,352)],[-416,-268,66,98,base(-416,-268)],[418,332,54,82,base(418,332)],[216,646,30,48,base(216,646)],[-420,693,24,38,base(-420,693)],[-742,128,32,48,base(-742,128)],[-742,214,33,48,base(-742,214)],[-56,800,50,76,base(-56,800)],...[[-1118,34,76,104],[-1055,-70,42,60],[-1138,-72,54,74]].map(q=>[...q,base(-1055,-70)]),[-900,-78,46,60,base(-900,-78)],[-920,-122,34,52,base(-900,-78)],[-880,-122,34,52,base(-900,-78)],[146,-284,44,70,base(146,-284)],[BASE[0],BASE[1]+30,196,236,4],[...FUNK,14,50,38],[...TISCH,18,50,26],[...LICHT,30,70,24]);
LM.castle=kp([-1198,118]);LM.hum=kp([472,1150]);LM.funk=FUNK;LM.tisch=TISCH;LM.licht=LICHT;
const smooth=(x,z)=>{let h=base(x,z);for(const f of FL){const d=hyp(x-f[0],z-f[1]);if(d<f[3])h=lerp(f[4],h,sstep(f[2],f[3],d))}{const d=hyp(x-119,z-683);if(d<21)h=lerp(1.4,h,sstep(13,21,d))}return h};
export const forest=(x,z)=>{const cd=cityD(x,z);if(cd<=8)return 0;let f=sstep(862,930,ikz(z)+40*noise(x/90,z/90))*.95;f=Math.max(f,sstep(.52,.6,noise(x/210+30,z/210+11))*(cd>45?1:0));if(f<=0)return 0;
  f*=sstep(8,60,cd);for(const t of TOWNS)if(t[4]<700)f*=sstep(t[4]*.75,t[4]*1.15,hyp(x-t[2],z-t[3]));if(f<=0)return 0;for(const q of reserved){const a=x-q[0],b=z-q[1];if(a*a+b*b<q[2]*q[2])return 0}if(inRect(x,z))f=0;return f};
export const inRect=(x,z,m=0)=>rects.some(r=>x>r[0]-m&&x<r[1]+m&&z>r[2]-m&&z<r[3]+m);
// Felsentalschlucht südwestlich von Trippenthal: Talachse vom Oberhammer nach Nordwesten, KT.a(s,quer) liefert Punkte, ktD(x,z) Abstand und Weg
const tal=(C,rand,frei,o)=>{const P=[];const g=i=>C[clamp(i,0,C.length-1)];for(let i=0;i<C.length-1;i++)for(let k=0;k<14;k++){const t=k/14,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);P.push({x:f(0),z:f(1),s:0})}P.push({x:C.at(-1)[0],z:C.at(-1)[1],s:0});let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<P.length;i++){const p=P[i];if(i)p.s=P[i-1].s+hyp(p.x-P[i-1].x,p.z-P[i-1].z);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}const L=P.at(-1).s;
  for(let i=0;i<P.length;i+=3)reserved.push([P[i].x,P[i].z,frei]);
  return{P,L,...o,a(s,off=0){s=clamp(s,0,L);let i=1;while(i<P.length-1&&P[i].s<s)i++;const a=P[i-1],b=P[i],l=b.s-a.s||1,t=(s-a.s)/l,dx=(b.x-a.x)/l,dz=(b.z-a.z)/l;return{x:lerp(a.x,b.x,t)+dz*off,z:lerp(a.z,b.z,t)-dx*off,yaw:Math.atan2(dx,dz)}},
    d(x,z){if(x<x0-rand||x>x1+rand||z<z0-rand||z>z1+rand)return null;let b=1e9,s=0;for(let i=1;i<P.length;i++){const a=P[i-1],c=P[i],dx=c.x-a.x,dz=c.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1),d=(x-a.x-dx*t)**2+(z-a.z-dz*t)**2;if(d<b){b=d;s=lerp(a.s,c.s,t)}}return[Math.sqrt(b),s]}}};
export const KT=tal([[-58,1006],[-100,1034],[-146,1024],[-186,1048],[-232,1060],[-272,1036],[-312,1032],[-350,1000]],82,15,{oben:29,unten:19}),ktD=KT.d;
// Nebelgrund (Eselsbächeltal) zwischen Wäschmühle und Eselsfürth: breiter Schilfgrund, bewaldete Hänge
export const HG=tal([[-334,-262],[-296,-272],[-256,-266],[-214,-276],[-172,-280],[-134,-270],[-96,-274]],60,21,{oben:4.2,unten:7.4}),hgD=HG.d;
export const TS=8,TX=Math.round(WW/TS)+1,TZ=Math.round(WH/TS)+1,HM=new Float32Array(TX*TZ);
export const HUEGEL=(x1,z1)=>{const x=ikx(x1),z=ikz(z1);const l=(a,b,v)=>clamp((v-a)/(b-a),0,1);return 4.4*Math.min(l(-288,-280,x),l(-176,-184,x),l(-252,-244,z),x<-252?l(-116,-132,z):l(-140,-148,z))};
let almF=null;function almHoehe(x,z,h){if(!almF){almF=[];for(let i=0;i<ALM.P.length-1;i+=4){const p=ALM.P[i];almF.push([p.x,p.z,smooth(p.x,p.z)])}const n=almF.length,b=almF.map((_,i)=>{let s=0;for(let k=-9;k<=9;k++)s+=almF[(i+k+n)%n][2];return s/19});almF.forEach((q,i)=>q[2]=b[i]+ALM.berg(i*4/14))}
  let W=0,S=0,d=1e9;for(const q of almF){const e=(q[0]-x)**2+(q[1]-z)**2;if(e<d)d=e;const w=1/((e+40)*(e+40));W+=w;S+=w*q[2]}d=Math.sqrt(d);if(d>85)return h;const o=samp(RO,x,z);return lerp(h,S/W,sstep(85,16,d)*sstep(3,45,o))}
export function buildHeights(){for(let j=0;j<TZ;j++)for(let i=0;i<TX;i++){const x=X0+i*TS,z=Z0+j*TS;let h=smooth(x,z);
  const m=sstep(9,62,anyDist(x,z));let flat=1;for(const f of FL)flat*=sstep(f[2]*.9,f[3],hyp(x-f[0],z-f[1]));
  const city=sstep(20,150,cityD(x,z));h+=m*flat*city*(26*(noise(x/120,z/120)-.32)*(.3+.7*sstep(800,950,ikz(z)))+5*(noise(x/42,z/42)-.5));
  const dl=hyp((x-LAKE.x)*.46,z-LAKE.z)+6*noise(x/25,z/25);h-=9*sstep(LAKE.r+6,LAKE.r-18,dl)*sstep(2,14,anyDist(x,z));
  const ed=Math.min(x-X0,X0+WW-x,z-Z0,Z0+WH-z);h+=38*sstep(70,0,ed)*sstep(52,72,hyp(x+1141,z+74))*sstep(58,92,hyp((x+1118)*.8,z-24))*(.5+noise(x/60,z/60))*sstep(4,40,anyDist(x,z));{const k=ktD(x,z);if(k&&k[0]<80){const f=lerp(KT.oben,KT.unten,k[1]/KT.L),w=sstep(38,80,k[0]),v=sstep(6,34,k[0])*(1+.25*Math.sin(k[1]*.07)),z1=Math.max(h,f+15+5*noise(x/30,z/30));h=lerp(h,lerp(lerp(f,z1,Math.min(1,v)),h,w),sstep(8,30,anyDist(x,z)))}}{const k=hgD(x,z);if(k&&k[0]<58){const f=lerp(HG.oben,HG.unten,k[1]/HG.L),w=sstep(38,58,k[0]),z1=Math.max(h,f+9+4*noise(x/26,z/26));h=lerp(h,lerp(lerp(f,z1,sstep(17,37,k[0])),h,w),sstep(6,24,anyDist(x,z)))}}h+=HUEGEL(x,z);if(hyp(x+882,z-314)<230)h=almHoehe(x,z,h);HM[j*TX+i]=h}
  // Einschnitte vor den Tunnelportalen
  const T=TUNNEL,hy=i=>{const p=rail[i];return HM[Math.round((p.z-Z0)/TS)*TX+Math.round((p.x-X0)/TS)]},h0=hy(T.u-2),h1=hy(T.v+2);for(let j=0;j<TZ;j++)for(let i=0;i<TX;i++){const x=X0+i*TS,z=Z0+j*TS;let d=1e9,k=0;for(let n=T.u-3;n<=T.v+3;n++){const e=hyp(rail[n].x-x,rail[n].z-z);if(e<d){d=e;k=n}}if(d<11.5&&(k<=T.a||k>=T.b)){const f=lerp(h0,h1,clamp((k-T.u)/(T.v-T.u),0,1));HM[j*TX+i]=Math.min(HM[j*TX+i],f)}}}
// Gleishöhe: im Tunnel gerade durch, sonst Gelände
export const gleisY=u=>{const i=clamp(Math.floor(u),0,rail.length-2),t=clamp(u-i,0,1),h=H(lerp(rail[i].x,rail[i+1].x,t),lerp(rail[i].z,rail[i+1].z,t));if(u<=TUNNEL.u||u>=TUNNEL.v)return h;const p=rail[TUNNEL.u],q=rail[TUNNEL.v];return lerp(H(p.x,p.z),H(q.x,q.z),(u-TUNNEL.u)/(TUNNEL.v-TUNNEL.u))};
export function H(x,z){const u=clamp((x-X0)/TS,0,TX-1.001),v=clamp((z-Z0)/TS,0,TZ-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*TX+i;
  const h00=HM[k],h10=HM[k+1],h01=HM[k+TX],h11=HM[k+TX+1];return a+b<1?h00+(h10-h00)*a+(h01-h00)*b:h11+(h01-h11)*(1-a)+(h10-h11)*(1-b)}
export function along(e,s,off=0,dir=1){s=clamp(s,0,e.len);let i=1;while(i<e.cum.length-1&&e.cum[i]<s)i++;const a=e.pts[i-1],b=e.pts[i],L=e.cum[i]-e.cum[i-1]||1,t=(s-e.cum[i-1])/L;
  let dx=(b.x-a.x)/L*dir,dz=(b.z-a.z)/L*dir;return{x:lerp(a.x,b.x,t)-dz*off,z:lerp(a.z,b.z,t)+dx*off,yaw:Math.atan2(dx,dz)}}
export function nearEdge(x,z,type,nof){let best=null,bd=1e9;for(const e of edges){if(type&&e.type!==type||nof&&e.type==='fuzo')continue;const q=e.bb??=e.pts.reduce((b,p)=>[Math.min(b[0],p.x),Math.max(b[1],p.x),Math.min(b[2],p.z),Math.max(b[3],p.z)],[1e9,-1e9,1e9,-1e9]),u=Math.max(q[0]-x,0,x-q[1]),v=Math.max(q[2]-z,0,z-q[3]);if(u*u+v*v>=bd)continue;for(let i=0;i<e.pts.length;i++){const p=e.pts[i],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;best={e,s:e.cum[i],x:p.x,z:p.z}}}}best.d=Math.sqrt(bd);return best}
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
export function addSolid(x,z,w,d,ang,y1=16){if(XF.on){[x,z]=XF.p(x,z);w*=XF.sx;d*=XF.sz;ang+=XF.a;y1*=XF.sy}const o={x,z,a:w/2,b:d/2,s:Math.sin(ang),c:Math.cos(ang),y1:H(x,z)+y1};solids.add(o,x,z,hyp(w,d)/2);return o}
// Kreis gegen Rechtecke und Bäume; ruft cb(nx,nz,tiefe,objekt)
export function collide(x,z,rad,y,cb){for(const o of solids.at(x,z)){if(y>o.y1-.3)continue;if(o.p){const p=o.p;let bd=1e9,bx=0,bz=0;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const ax=p[j],az=p[j+1],ex=p[i]-ax,ez=p[i+1]-az,t=clamp(((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1),0,1),qx=ax+ex*t,qz=az+ez*t,d=(x-qx)**2+(z-qz)**2;if(d<bd){bd=d;bx=qx;bz=qz}}const d=Math.sqrt(bd),ins=inP(p,x,z);if(ins){if(d>1e-3)cb((bx-x)/d,(bz-z)/d,d+rad,o)}else if(d<rad&&d>1e-3)cb((x-bx)/d,(z-bz)/d,rad-d,o);continue}const dx=x-o.x,dz=z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,cu=clamp(u,-o.a,o.a),cv=clamp(v,-o.b,o.b);let nu=u-cu,nv=v-cv,d=hyp(nu,nv);
    if(d<rad){let dep;if(d<1e-4){const pu=o.a-Math.abs(u),pv=o.b-Math.abs(v);if(pu<pv){nu=Math.sign(u)||1;nv=0;dep=pu+rad}else{nu=0;nv=Math.sign(v)||1;dep=pv+rad}}else{nu/=d;nv/=d;dep=rad-d}cb(nu*o.c+nv*o.s,-nu*o.s+nv*o.c,dep,o)}}
  for(const t of treeHash.at(x,z)){const dx=x-t.x,dz=z-t.z,d=hyp(dx,dz),R=rad+t.r;if(d<R&&d>1e-4&&y<H(t.x,t.z)+t.r*16)cb(dx/d,dz/d,R-d,t)}}
// Begehbare Treppen und Türme: hoehe(x,z,y) liefert die höchste erreichbare Stufe, halt(P) hält am Geländer
export const treppen=[];
// Gepflasterte Plätze ohne Gras: Mitte, Richtung, halbe Breite und Tiefe
export const kahl=[];
export const flach=[],drin=(o,x,z)=>{if(o.p)return inP(o.p,x,z);const dx=x-o.x,dz=z-o.z;return Math.abs(dx*o.c-dz*o.s)<o.a&&Math.abs(dx*o.s+dz*o.c)<o.b};
// Oberkante von allem, was an dieser Stelle steht
export const dachY=(x,z)=>{let h=H(x,z);for(const o of solids.at(x,z))if(o.y1>h&&o.y1<h+140&&inSolid(x,z,o.y1-.05))h=Math.max(h,o.y1);return h};
// Schwebende Balken (umgestürzte Bäume): drunter und drüber frei, dagegen fliegt man
export const BALKEN=[];
export const amBalken=(x,y,z,rad)=>{for(const o of BALKEN){const[a,b,r]=o;const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];if(Math.abs(x-(a[0]+b[0])/2)>Math.abs(dx)/2+4||Math.abs(z-(a[2]+b[2])/2)>Math.abs(dz)/2+4)continue;const t=clamp(((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz),0,1),u=x-a[0]-dx*t,v=y-a[1]-dy*t,w=z-a[2]-dz*t,d=Math.sqrt(u*u+v*v+w*w);if(d<r+rad)return{nx:u/(d||1),ny:v/(d||1),nz:w/(d||1),t:r+rad-d,y:a[1]+dy*t}}return null};
export const inSolid=(x,z,y)=>solids.at(x,z).some(o=>{if(o.p)return y<o.y1&&inP(o.p,x,z);const dx=x-o.x,dz=z-o.z;return y<o.y1&&Math.abs(dx*o.c-dz*o.s)<o.a&&Math.abs(dx*o.s+dz*o.c)<o.b});

// Grünflächen aus dem Plan (für Gras in der Stadt)
const PK=CITY.areas.filter(a=>a[0]==='p').map(([,p])=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);b=Math.max(b,p[i]);c=Math.min(c,p[i+1]);d=Math.max(d,p[i+1])}return{p,a,b,c,d}});
export const inPark=(x,z)=>PK.some(q=>x>q.a&&x<q.b&&z>q.c&&z<q.d&&inP(q.p,x,z));

// Schotterband vor den Portalen auf Gleishöhe ziehen, sonst folgt es dem Hang und macht einen Buckel
export function gleisGlatt(g){const p=g.p||g.pos;for(let i=0;i<p.length;i+=3){let d=1e9,u=0;for(const[a,b]of[[TUNNEL.u-1,TUNNEL.a],[TUNNEL.b,TUNNEL.v+1]])for(let k=a;k<b;k++){const A=rail[k],B=rail[k+1],x=B.x-A.x,z=B.z-A.z,t=clamp(((p[i]-A.x)*x+(p[i+2]-A.z)*z)/(x*x+z*z),0,1),e=hyp(p[i]-A.x-x*t,p[i+2]-A.z-z*t);if(e<d){d=e;u=k+t}}if(d<4)p[i+1]=gleisY(u)+.08}}
