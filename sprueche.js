// Dabbes kommentiert die Fahrt: Orte, Beulen, Nachtwache. Kurz, selten, nie mitten im Gespräch
import {hyp,pick} from './util.js';
import {LM} from './map.js';
export const ORTE={
  marien:'Mariannenkirche. Zweiundneunzig Meter hoch. Der Hahn oben hat besseren Empfang als ich.',
  stift:'Die Turmkirche. Drei Türme, und an keinem ist ein Klingelschild.',
  rathaus:'Das Rathaus. Oben ist die Aussicht, unten ist das Formular.',
  frucht:'Die Kornhalle. Ich habe nach einem Apfel gefragt. Es gab Beethoven.',
  hbf:'Der Hauptbahnhof. Mein Anschluss kommt gleich. Seit Dienstag.',
  stadion:'Der Berg ruft. Und wenn er ruft, dann singt er gleich dazu.',
  uni:'Die Universität. Hier haben sie mich berechnet. Mit Rundungsfehler.',
  volkspark:'Entenpark. Die Enten grüßen nicht zurück. Ich führe eine Liste.',
  japan:'Der Kirschblütengarten. Bitte leise bremsen.',
  theater:'Das Kronentheater. Ich kann auch Drama. Ich habe einen Akku.',
  messe:'Kerwe! Mein Gleichgewichtssensor kündigt.',
  woog:'Der Geltermoor. Schwimmen kann ich. Einmal. Nach unten.',
  hum:'Der Hummerturm. Hundertdreiundsechzig Stufen. Meine Knie haben Garantie.',
  karlstal:'Die Felsentalschlucht. So viel Moos, und keiner putzt.',
  mall:'Das Einkaufszentrum. Ich wollte nur eine Schraube. Jetzt habe ich Duftkerzen.',
  apostel:'Die Zwölferkirche. Grüne Helme. Sehr verkehrssicher.'};
export const BEULE=['Das war schon vorher kaputt. Also, ab jetzt.','Ich habe gebremst. Innerlich.','Beule notiert. Wir nennen sie Günter.','Der Airbag war heute Homeoffice.'];
export const FEUER=['Auf dem Schild stand: Nicht drauffahren. Ich habe es als Empfehlung verstanden.','Höhe erreicht. Würde nicht.'];
export const NEUJAHR='Frohes neues Jahr! Mein Kalender hat kurz gehupt.';
let X,G,da=new Set(),ruhe=14,hp=null,wart=0;
export function initSprueche(x){X=x;G=x.G}
export const frei=()=>!X.redet()&&!G.mis&&!G.gp&&!G.race&&!G.fp&&!G.taxi;
export function sag(t,r=30){if(!X||!frei())return false;ruhe=r;X.funk(['Dabbes',t]);return true}
export function spruchStep(dt){if(!X)return;ruhe-=dt;if((wart-=dt)>0)return;wart=.25;const P=X.P(),c=P.car;
  if(c){if(hp!=null&&hp.c===c&&hp.v-c.hp>9&&ruhe<14)sag(pick(BEULE),34);hp={c,v:c.hp}}else hp=null;
  if(ruhe>0||G.ev||c?.up>12)return;for(const k in ORTE){const L=LM[k];if(!L||da.has(k))continue;if(hyp(L[0]-P.x,L[1]-P.z)<(k==='stadion'||k==='woog'||k==='uni'?95:52)){da.add(k);sag(ORTE[k],38);return}}}
