// @ts-nocheck
// Bilder «Normteile und Formelemente» aus dem alten Zeichnungstrainer (ME), übernommen 03.12.2026, Schrift grösser.
import { C, E, L, P, PATH, PG, T, svgS } from '../../../core/draw/alt';
import { C as F, blatt, el, ref, txt, strichpunkt } from '../../../core/draw/svg';

export function scrIcon(g,x,y,k,n){const hd=(pts)=>P(g,pts);const sh=(x1,l,d=4)=>{P(g,[[x1,y-d/2],[x1+l,y-d/2],[x1+l,y+d/2],[x1,y+d/2]]);for(let t=x1+l*0.4;t<x1+l;t+=1.6)L(g,t,y-d/2,t+0.8,y+d/2,'thin');};
  if(k==='zyl'){P(g,[[x,y-4],[x+6,y-4],[x+6,y+4],[x,y+4],[x,y-4]]);L(g,x+1,y-1.5,x+3,y+1.5,'thin');sh(x+6,18);}
  if(k==='stift'){P(g,[[x,y-2.5],[x+18,y-2.5],[x+18,y+2.5],[x,y+2.5],[x,y-2.5]]);P(g,[[x+18,y-1.2],[x+22,y-1.2],[x+22,y+1.2],[x+18,y+1.2]]);for(let t=x+2;t<x+18;t+=1.6)L(g,t,y-2.5,t+0.8,y+2.5,'thin');}
  if(k==='pass'){P(g,[[x,y-4.5],[x+6,y-4.5],[x+6,y+4.5],[x,y+4.5],[x,y-4.5]]);P(g,[[x+6,y-3],[x+16,y-3],[x+16,y+3],[x+6,y+3]]);sh(x+16,8,4);}
  if(k==='auge'){C(g,x+4,y,4);C(g,x+4,y,2,'thin');sh(x+8,16);}
  if(k==='holz'){P(g,[[x,y-4],[x+3,y-2],[x+3,y+2],[x,y+4],[x,y-4]]);PATH(g,`M${x+3},${y-2} L${x+18},${y-1.5} L${x+23},${y} L${x+18},${y+1.5} L${x+3},${y+2}`);for(let t=x+6;t<x+20;t+=2)L(g,t,y-2.6,t+1,y+2.6,'thin');}
  if(k==='blech'){P(g,[[x,y-3.5],[x+4,y-3.5],[x+4,y+3.5],[x,y+3.5],[x,y-3.5]]);PATH(g,`M${x+4},${y-2} L${x+20},${y-2} L${x+22},${y} L${x+20},${y+2} L${x+4},${y+2}`);for(let t=x+6;t<x+21;t+=2.4)L(g,t,y-3,t+1.2,y+3,'thin');}
  if(k==='schneid'){P(g,[[x,y-4],[x+5,y-4],[x+5,y+4],[x,y+4],[x,y-4]]);sh(x+5,16);L(g,x+15,y-2,x+21,y+1,'thin');L(g,x+17,y-2,x+21,y-0.5,'thin');}
  if(k==='drei'){P(g,[[x,y-4],[x+5,y-4],[x+5,y+4],[x,y+4],[x,y-4]]);sh(x+5,18,3.6);}
  T(g,x+11,y+13.5,String(n),{'text-anchor':'middle',style:'font-size:8.2px;font-weight:700'});}

/** Acht Schrauben 1–8 (Zylinder, Gewindestift, Pass-Schulter, Auge, Holz, Blech, Schneid, Dreikant). */
export function schrauben() {
  const {svg,g}=svgS(212,100);
  ['zyl','stift','pass','auge','holz','blech','schneid','drei'].forEach((k,i)=>{const gg=E('g',{transform:`translate(${4+(i%4)*53},${20+Math.floor(i/4)*48}) scale(1.85)`});g.appendChild(gg);scrIcon(gg,0,0,k,i+1);});
  return svg;
}

/** Formelemente im Schnitt: Durchgangsloch, Gewinde-Sackloch (Kernloch tiefer als das Gewinde), kegelige Senkung 90°. */
export function formelemente() {
  const s = blatt(196, 'Drei Formelemente im Schnitt: Durchgangsloch, Gewindesackloch, Senkung');
  const yo = 34, yu = 144, B = 180, breit = 2.4, schmal = 1.1;
  const weg = (d: string, w = breit, fill = 'none') => s.append(el('path', { d, fill, stroke: w ? F.INK : 'none', 'stroke-width': w, 'stroke-linejoin': 'round' }));
  const mitte = (x: number, y2: number) => s.append(el('line', { x1: x, y1: yo - 16, x2: x, y2, stroke: F.INK, 'stroke-width': schmal, 'stroke-dasharray': strichpunkt(Math.abs(y2 - yo + 16)) }));
  const name = (x: number, t: string) => txt(s, x, 182, t, { 'font-size': 18, 'text-anchor': 'middle' });
  const platte = (x: number) => s.append(el('rect', { x, y: yo, width: B, height: yu - yo, fill: ref(s, 'hat'), stroke: F.INK, 'stroke-width': breit }));
  // Durchgangsloch
  platte(20);
  weg(`M90,${yo} V${yu} M130,${yo} V${yu}`); weg(`M90,${yo} H130 V${yu} H90 Z`, breit, '#fff');
  mitte(110, yu + 10); name(110, 'Durchgang');
  // Gewindesackloch: Kernloch breit, Gewinde-Aussendurchmesser schmal, Gewindegrenze breit, Bohrspitze 120°
  platte(230);
  weg(`M302,${yo} H338 V118 L320,128 L302,118 Z`, breit, '#fff'); weg('M302,118 H338');
  weg(`M297,${yo} V100 M343,${yo} V100`, schmal); weg('M297,100 H343');
  mitte(320, 138); name(320, 'Gewinde');
  // Kegelige Senkung 90°
  platte(440);
  weg(`M496,${yo} H564 L546,${yo + 18} V${yu} H514 V${yo + 18} Z`, breit, '#fff'); weg(`M514,${yo + 18} H546`);
  mitte(530, yu + 10); name(530, 'Senkung');
  return s;
}
