// Sammelheft: alles Sammelbare auf einen Blick, mit Gesamtstand, Rang und Wegweiser zum nächsten Fund
const $=i=>document.getElementById(i);let X,rang0=-1;
export const RANG=[[0,'Zugezoochener'],[5,'Schorle-Lehrling'],[12,'Halwer Pälzer'],[22,'Gässel-Kenner'],[34,'Knepp-Kurier'],[46,'Echter Hinnerpälzer'],[58,'Stroßeschreck'],[70,'Ortsvorsteher'],[82,'Elwedritsche-Meeschder'],[93,'Saumage-Baron'],[100,'Keenich vun de Hinnerpalz']];
export const init=x=>{X=x;$('hzu').onclick=zu};
// Jede Sorte zählt gleich viel, sonst wären 70 Automaten wichtiger als alle Aufträge
export const stand=()=>{const L=X.liste().filter(q=>q.a>0),p=L.reduce((s,q)=>s+Math.min(1,q.n/q.a),0)/L.length*100;return{L,p:p>99.99?100:Math.min(99,Math.floor(p))}};
export const rang=p=>{let i=0;while(RANG[i+1]&&p>=RANG[i+1][0])i++;return i};
export function pruef(){const i=rang(stand().p);if(rang0<0||i<rang0){rang0=i;return}if(i>rang0){rang0=i;X.auf(RANG[i][1])}}
export const neu=()=>{rang0=-1};
export function auf(){const{L,p}=stand(),i=rang(p),n=RANG[i+1];$('hproz').textContent=p+' %';$('hrang').textContent=RANG[i][1];$('hnext').textContent=n?`Noch ${n[0]-p} Prozent bis „${n[1]}“`:'Mehr geht net. Reschpekt!';$('hbalk').style.width=p+'%';
  $('hliste').replaceChildren(...L.map(q=>{const d=document.createElement('div'),f=q.n>=q.a;d.className='hz'+(f?' voll':'');const b=document.createElement('b'),z=document.createElement('strong'),r=document.createElement('div'),k=document.createElement('i'),s=document.createElement('span');b.textContent=q.t;z.textContent=f?'fertig':`${q.n} / ${q.a}`;s.textContent=q.s;r.className='hb';k.style.width=Math.min(100,q.n/q.a*100)+'%';r.append(k);d.append(b,z,r,s);
    const o=!f&&q.wo?.();if(o){const w=document.createElement('button');w.type='button';w.className='zwei';w.textContent=o.e<1000?`Zeig mer’s (${Math.round(o.e/10)*10} m)`:`Zeig mer’s (${(o.e/1000).toFixed(1).replace('.',',')} km)`;w.onclick=()=>{zu();X.weg(o)};d.append(w)}return d}));$('heft').hidden=false;$('heft').firstElementChild.scrollTop=0}
export const zu=()=>{$('heft').hidden=true};
