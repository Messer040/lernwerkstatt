// @ts-nocheck
// Bilder «Normteile und Formelemente» aus dem alten Zeichnungstrainer (ME), übernommen 03.12.2026, Schrift grösser.
import { C, E, L, P, PATH, PG, T, svgS } from '../../../core/draw/alt';

export function scrIcon(g,x,y,k,n){const hd=(pts)=>P(g,pts);const sh=(x1,l,d=4)=>{P(g,[[x1,y-d/2],[x1+l,y-d/2],[x1+l,y+d/2],[x1,y+d/2]]);for(let t=x1+l*0.4;t<x1+l;t+=1.6)L(g,t,y-d/2,t+0.8,y+d/2,'thin');};
  if(k==='zyl'){P(g,[[x,y-4],[x+6,y-4],[x+6,y+4],[x,y+4],[x,y-4]]);L(g,x+1,y-1.5,x+3,y+1.5,'thin');sh(x+6,18);}
  if(k==='stift'){P(g,[[x,y-2.5],[x+18,y-2.5],[x+18,y+2.5],[x,y+2.5],[x,y-2.5]]);P(g,[[x+18,y-1.2],[x+22,y-1.2],[x+22,y+1.2],[x+18,y+1.2]]);for(let t=x+2;t<x+18;t+=1.6)L(g,t,y-2.5,t+0.8,y+2.5,'thin');}
  if(k==='pass'){P(g,[[x,y-4.5],[x+6,y-4.5],[x+6,y+4.5],[x,y+4.5],[x,y-4.5]]);P(g,[[x+6,y-3],[x+16,y-3],[x+16,y+3],[x+6,y+3]]);sh(x+16,8,4);}
  if(k==='auge'){C(g,x+4,y,4);C(g,x+4,y,2,'thin');sh(x+8,16);}
  if(k==='holz'){P(g,[[x,y-4],[x+3,y-2],[x+3,y+2],[x,y+4],[x,y-4]]);PATH(g,`M${x+3},${y-2} L${x+18},${y-1.5} L${x+23},${y} L${x+18},${y+1.5} L${x+3},${y+2}`);for(let t=x+6;t<x+20;t+=2)L(g,t,y-2.6,t+1,y+2.6,'thin');}
  if(k==='blech'){P(g,[[x,y-3.5],[x+4,y-3.5],[x+4,y+3.5],[x,y+3.5],[x,y-3.5]]);PATH(g,`M${x+4},${y-2} L${x+20},${y-2} L${x+22},${y} L${x+20},${y+2} L${x+4},${y+2}`);for(let t=x+6;t<x+21;t+=2.4)L(g,t,y-3,t+1.2,y+3,'thin');}
  if(k==='schneid'){P(g,[[x,y-4],[x+5,y-4],[x+5,y+4],[x,y+4],[x,y-4]]);sh(x+5,16);L(g,x+15,y-2,x+21,y+1,'thin');L(g,x+17,y-2,x+21,y-0.5,'thin');}
  if(k==='drei'){P(g,[[x,y-4],[x+5,y-4],[x+5,y+4],[x,y+4],[x,y-4]]);sh(x+5,18,3.6);}
  T(g,x+11,y+9,String(n),{'text-anchor':'middle',style:'font-size:3.6px;font-weight:700'});}

/** Acht Schrauben 1–8 (Zylinder, Gewindestift, Pass-Schulter, Auge, Holz, Blech, Schneid, Dreikant). */
export function schrauben() {
  const {svg,g}=svgS(212,100);
  ['zyl','stift','pass','auge','holz','blech','schneid','drei'].forEach((k,i)=>{const gg=E('g',{transform:`translate(${4+(i%4)*53},${20+Math.floor(i/4)*48}) scale(1.85)`});g.appendChild(gg);scrIcon(gg,0,0,k,i+1);});
  return svg;
}

/** Formelemente: Durchgangsbohrung, Gewinde-Sackloch, Senkung (Schnitt). */
export function formelemente() {
const {svg,g}=svgS(190,40);svg.setAttribute('viewBox','4 4 186 37');PG(g,[[10,10],[60,10],[60,30],[10,30]]);g.appendChild(E('rect',{x:30,y:10,width:8,height:20,fill:'#fff',stroke:'#000','stroke-width':.5}));T(g,35,37,'Durchgang',{'text-anchor':'middle',style:'font-size:4px'});
 PG(g,[[75,10],[125,10],[125,30],[75,30]]);g.appendChild(E('rect',{x:96,y:10,width:8,height:14,fill:'#fff',stroke:'#000','stroke-width':.5}));P(g,[[96,24],[100,27],[104,24]]);L(g,94.8,10,94.8,24,'thin');L(g,105.2,10,105.2,24,'thin');T(g,100,37,'Gewinde (Sackloch)',{'text-anchor':'middle',style:'font-size:4px'});
 PG(g,[[140,10],[185,10],[185,30],[140,30]]);g.appendChild(E('polygon',{points:'154,10 170,10 166,15 166,30 158,30 158,15',fill:'#fff',stroke:'#000','stroke-width':.5}));T(g,162,37,'Senkung',{'text-anchor':'middle',style:'font-size:4px'});return svg;
}
