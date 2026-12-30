// Gamepad: Menüs mit Steuerkreuz und A, im Spiel dieselben Befehle wie auf der Tastatur
import {hyp} from './util.js';
const $=id=>document.getElementById(id),MENUE=['heft','aus','gpe','gpw','miw','bz','autos','karte','pause','title'],alt=new Array(20).fill(false),halt=new Map();let G,X,wdh=0,rich=null,zeiger=null,aktiv=false;
export function erster(){let r=null;try{for(const g of navigator.getGamepads?.()||[])if(g?.connected&&g.buttons.length>9&&(!r||g.mapping==='standard'&&r.mapping!=='standard'))r=g}catch{}return r}
export const da=()=>aktiv;
export function init(x){X=x;G=x.G;try{navigator.gamepadInputEmulation='gamepad'}catch{}}
const taste=(c,an)=>dispatchEvent(new KeyboardEvent(an?'keydown':'keyup',{code:c,key:c,bubbles:true}));
const druck=(c,an,wer)=>{if(an){if(halt.has(wer))return;halt.set(wer,c);taste(c,true)}else if(halt.has(wer)){taste(halt.get(wer),false);halt.delete(wer)}};
const sicht=e=>!e.disabled&&e.getClientRects().length>0;
function klick(e){const o={bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse'};e.dispatchEvent(new PointerEvent('pointerdown',o));e.click();e.dispatchEvent(new PointerEvent('pointerup',o))}
function weiter(K,dx,dy){const l=[...K.querySelectorAll('button,summary')].filter(sicht);if(!l.length)return;const a=document.activeElement;if(!l.includes(a)){l[0].focus();return}
  const m=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},[x,y]=m(a);let b=null,q=1e9;for(const e of l){if(e===a)continue;const[u,v]=m(e),l1=(u-x)*dx+(v-y)*dy,s=Math.abs((u-x)*dy)+Math.abs((v-y)*dx);if(l1<4)continue;const w=l1+s*2.2;if(w<q){q=w;b=e}}if(!b&&!dx){const i=l.indexOf(a)+dy;b=l[(i+l.length)%l.length]}b?.focus();b?.scrollIntoView({block:'nearest'})}
export function schritt(dt){if(!G)return;const p=erster();if(!p){if(halt.size)for(const w of[...halt.keys()])druck('',false,w);return}
  const B=p.buttons.map(b=>b.pressed||b.value>.5),neu=i=>B[i]&&!alt[i],ax=p.axes[0]||0,ay=p.axes[1]||0;if(!aktiv&&(B.some(Boolean)||hyp(ax,ay)>.5)){aktiv=true;document.body.classList.add('pad')}
  if(G.state==='foto'){for(const w of[...halt.keys()])druck('',false,w);X.foto.knueppel((Math.abs(ax)>.15?ax:0)+(Math.abs(p.axes[2]||0)>.15?p.axes[2]:0),(Math.abs(ay)>.15?ay:0)+(Math.abs(p.axes[3]||0)>.15?p.axes[3]:0),(B[6]?1.2:0)-(B[7]?1.2:0),dt);if(neu(0))X.act('Enter');if(neu(1)||neu(9))X.act('Escape');for(let i=0;i<20;i++)alt[i]=!!B[i];return}
  const K=MENUE.map($).find(e=>e&&!e.hidden&&sicht(e));
  if(G.state==='band'){if(neu(14)||neu(2))X.act('Digit1');if(neu(12)||neu(13)||neu(3)||neu(0))X.act('Digit2');if(neu(15)||neu(1))X.act('Digit3')}
  else if(K&&G.state!=='load'){for(const w of[...halt.keys()])druck('',false,w);
    const dx=B[15]||ax>.6?1:B[14]||ax<-.6?-1:0,dy=B[13]||ay>.6?1:B[12]||ay<-.6?-1:0,kreuz=(B[15]?1:0)-(B[14]?1:0),kreuzy=(B[13]?1:0)-(B[12]?1:0);
    if(K.id==='karte'){const c=$('kc'),r=c.getBoundingClientRect();zeiger??=Object.assign(document.createElement('i'),{id:'zeiger'});if(!zeiger.isConnected){$('karte').append(zeiger);zeiger.x=r.left+r.width/2;zeiger.y=r.top+r.height/2}const v=520*dt;if(hyp(ax,ay)>.18){zeiger.x=Math.min(r.right-2,Math.max(r.left+2,zeiger.x+ax*v));zeiger.y=Math.min(r.bottom-2,Math.max(r.top+2,zeiger.y+ay*v));document.activeElement?.blur?.()}zeiger.style.transform=`translate(${zeiger.x}px,${zeiger.y}px)`;
      if(kreuz||kreuzy){if(rich!==kreuz+','+kreuzy){rich=kreuz+','+kreuzy;weiter(K,kreuz,kreuzy)}}else rich=null;
      if(neu(0)){const a=document.activeElement;if(a&&a.tagName==='BUTTON'&&K.contains(a))klick(a);else{const o={bubbles:true,clientX:zeiger.x,clientY:zeiger.y};c.dispatchEvent(new PointerEvent('pointerdown',{...o,pointerId:1}));c.dispatchEvent(new MouseEvent('click',o));c.dispatchEvent(new PointerEvent('pointerup',{...o,pointerId:1}))}}if(neu(1)||neu(8)||neu(9))X.act('Escape')}
    else{if(dx||dy){const r=dx+','+dy;if(rich!==r){rich=r;wdh=.38;weiter(K,dy?0:dx,dy)}else if((wdh-=dt)<0){wdh=.13;weiter(K,dy?0:dx,dy)}}else rich=null;const l=[...K.querySelectorAll('button')].filter(sicht);
      if(!K.contains(document.activeElement)||document.activeElement.tagName!=='BUTTON'&&document.activeElement.tagName!=='SUMMARY')l[0]?.focus();
      if(neu(0)){const a=document.activeElement;if(K.contains(a))klick(a)}
      if(neu(1)||neu(9)&&K.id==='pause'){if(K.id==='pause')X.act('Escape');else{const z=['hzu','gpzu','mizu','bzzu','autozu','lass','gpf'].map($).find(e=>e&&K.contains(e)&&sicht(e));z&&klick(z)}}}}
  else if(G.state==='play'){zeiger?.remove();const P=X.P(),c=P?.car;
    if(neu(0)&&X.redet())X.act('Enter');else druck('Space',B[0],0);
    druck(c?'ShiftLeft':'KeyF',B[1],1);druck('ShiftLeft',B[5]||!c&&B[7],5);
    if(neu(4))X.act('KeyG');if(neu(8))X.act('KeyM');if(neu(9))X.act('KeyP');if(neu(12))X.act('KeyB');if(neu(13))X.act(c?'KeyH':'KeyT');if(neu(14))X.act('KeyX');if(neu(15))X.act('KeyR');if(neu(11))X.act('KeyC')}
  for(let i=0;i<20;i++)alt[i]=!!B[i]}
