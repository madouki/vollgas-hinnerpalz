// Einkaufsbummel: Man kann in alle Läden in Kaisersleise rein. Jede der 16 Ladenarten hat eigene Ware, Wirkung und Sprüche
import {hyp,pick} from './util.js';
import {world} from './world.js';
import * as M from './map.js';
let X,G,zuletzt=-99;
// Reihenfolge wie die Auslagen in world.js (LADEN): Name, Hinweis, Preis, Wirkung, Sprüche
export const SORTE=[
['Bäckerei','Brezel kaafe',2,'satt',['E Brezel mit extra Salz. Die Bäckerin zwinkert.','Die war noch warm. Jetzt is se fort.','Zwee gekaaft, eens uffem Weg zur Tür gesse.']],
['Glas & Schorle','Schorle zappe',4,'turbo',['En halwer Liter. Annerschwo wär des en Eimer.','Schorle macht schnell. Steht so im Lehrbuch.','„Mit Wasser?“ „Bissel. Fer die Optik.“']],
['Wertschaft','Saumage bestelle',12,'voll',['Saumage, Kraut, Bratkartoffle. Dabbes glüht.','Die Portion war größer wie de Teller.','„Hot’s gschmeckt?“ De Teller is blank.']],
['Kiosk','Rubbellos kaafe',3,'los',[]],
['Metzgerei','Lewwerknepp kaafe',5,'satt',['„Derfs e bissel mehr sei?“ Immer.','Fleischworscht uff die Hand. So muss des.','Lewwerknepp to go. Tropft e bissel.']],
['Frisör','Hoor schneide losse',15,'freud',['Dabbes hot kää Hoor. Bezahlt hot er trotzdem.','Eemol die Antenn poliere. Sitzt!','„Wie immer?“ „Ich war noch nie do.“']],
['Café','Kaffee trinke',4,'turbo',['Doppelter Espresso. Die Zahnräder singe.','Kaffee uffem Trottoir, Leit gucke inklusive.','Käskuche war aus. Kaffee macht aach schnell.']],
['Handylade','Handy repariere losse',20,'freud',['„Hän Se’s mol aus un widder oogemacht?“','Neie Hülle. Des Handy bleibt kaputt.','Vertrag unnerschriwwe: 24 Monat Hinnerpalz-Flat.']],
['Mode','Schal kaafe',18,'freud',['En rot-weißer Schal. Passt zu allem, was rot-weiß is.','Größe Fassl. Gab’s nur in Tannegrün.','„Des macht schlank.“ Dabbes is aus Blech.']],
['Bücherlade','Pälzisch-Wörterbuch kaafe',10,'freud',['Seite eens: „Alla.“ Seite zwee: „Alla hopp.“','Des Kochbuch hot 200 Seite. All mit Saumage.','Buch gekaaft. Glees wird’s im Urlaub.']],
['Optik','Brill oobrowiere',25,'freud',['Uff eemol hän die Bääm Blätter!','Sunnebrill. Es regent. Egal.','„Was lese Se do?“ „ELWETRITSCH.“ „Des war e Fenschder.“']],
['Schmuck','Kettche kaafe',80,'freud',['Echt Blech. Mit Zertifikat.','Funkelt wie e Schorle in de Sunn.','Des Kettche koscht mehr wie de Hutzel.']],
['Imbiss','Pommes rot-weiß',5,'satt',['Pommes rot-weiß. Die Gawwel is aus Holz.','„Mit allem?“ „Mit allem.“','Scharf war’s. De Kühler kocht.']],
['Apothek','Pflaschder kaafe',9,'voll',['Pflaschder druff, weiter geht’s.','„Dreimol täglich.“ „Un wann?“ „Wann’s weh dut.“','Hustebonbons gab’s gratis dezu.']],
['Blummelade','Strauß kaafe',8,'freud',['En Strauß fer d’Oma. Die freet sich.','Geranie. Fer de Balkon, wo du net hoscht.','Die Blumme rieche besser wie die Garasch.']],
['Leerer Lade','Durch die Scheib gucke',0,'freud',['Innedrin: en Besestiel un viel Potenzial.','„Zu hawwe.“ Dabbes überlegt kurz.','Do war mol en Videoverleih. Ach, die Zeit.']]];
export const init=x=>{X=x;G=x.G;G.kaaf??=[]};
export const zahl=()=>SORTE.length;
let L=null;const liste=()=>L??=(world.laeden||[]).filter(l=>!M.inSolid(l.x,l.z,.35));
export const fehlt=()=>liste().filter(l=>!G.kaaf.includes(l.art));
export function nah(P){let b=2.3,q=null;for(const l of liste()){const dx=l.x-P.x,dz=l.z-P.z;if(dx>3||dx<-3||dz>3||dz<-3)continue;const d=hyp(dx,dz);if(d<b){b=d;q=l}}if(!q||G.t-zuletzt<2.5)return null;
  const s=SORTE[q.art];return{p:`${s[0]}: ${s[1]}${s[2]?` (${s[2]} €)`:''}`,f:()=>kauf(q,s,P)}}
function kauf(q,s,P){if(G.money<s[2]){X.toast(pick(['Kää Geld im Sack. Schaffe geh!','„Mir schreiwe net oo.“','De Geldbeitel is leer wie de Lade newedraa.']));X.sfx.bad?.();zuletzt=G.t;return}
  zuletzt=G.t;G.money-=s[2];X.sfx.door?.();setTimeout(()=>X.sfx.coin?.(),260);P.yaw=Math.atan2(q.nx,q.nz);let t=s[4].length?pick(s[4]):'';
  if(s[3]==='satt')P.hp=Math.min(X.hpMax(),P.hp+35);else if(s[3]==='voll')P.hp=X.hpMax();else if(s[3]==='turbo'){G.turbo=1;G.flott=G.t+20;t+=' 20 Sekunde flotter!'}else if(s[3]==='los'){const w=Math.random();if(w<.06){G.money+=100;t='HAUPTGEWINN! 100 €. De Kiosk zittert.';X.sfx.fanfare?.()}else if(w<.36){G.money+=9;t='Gewunne! 9 €. Reich is annerscht, awwer immerhin.'}else t=pick(['Niete. Awwer schää gerubbelt.','„Leider net.“ Steht do. Dreimol.','Fascht! Also: gar net.'])}
  G.joy=G.t+2.5;for(let i=0;i<14;i++)X.puff(q.x-q.nx*.6,q.y+1.2+Math.random(),q.z-q.nz*.6,q.nx*(1+Math.random()*2)+(Math.random()-.5)*2,1.5+Math.random()*2.5,q.nz*(1+Math.random()*2)+(Math.random()-.5)*2,.8,.12,.08,pick([0xffd75a,0x3f9bd8,0xe0452a,0xffffff]),1,8);
  if(!G.kaaf.includes(q.art)){G.kaaf.push(q.art);const n=G.kaaf.length,a=SORTE.length;if(n===a){X.big('Eikaafszettel fertig!','All 16 Sorte Läde durch · +600 €',3600);X.sfx.fanfare?.();G.money+=600}else X.big(s[0],`${t} · Eikaafszettel ${n} von ${a}`,3600)}else X.toast(t);X.save()}
