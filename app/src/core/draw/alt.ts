// @ts-nocheck
// Zeichenbausteine aus dem alten Zeichnungstrainer (zeichnung/src/index.html), unverändert übernommen (03.12.2026).
// Grund: Die Normzeichnungen der Kapitel «Form und Lage: Zeichnungen» und «Normteile» sollen gleich aussehen wie bisher.
// Masse in mm (A4 quer 297 × 210). CSS-Klassen des alten Trainers werden hier als Attribute gesetzt (KLASSE).
export const NS = 'http://www.w3.org/2000/svg';
const SCHRIFT = "'osifont', 'Arial Narrow', 'Roboto Condensed', sans-serif";
const KLASSE = {
  thick: { stroke: '#000', 'stroke-width': 0.5, fill: 'none', 'stroke-linejoin': 'round' },
  thin: { stroke: '#000', 'stroke-width': 0.25, fill: 'none' },
  hidden: { stroke: '#000', 'stroke-width': 0.35, fill: 'none', 'stroke-dasharray': '3 1' },
  center: { stroke: '#000', 'stroke-width': 0.25, fill: 'none', 'stroke-dasharray': '9 1.2 1.2 1.2' },
  cut: { stroke: '#000', 'stroke-width': 0.7, fill: 'none' },
  hatch: { fill: 'url(#altHatch)', stroke: '#000', 'stroke-width': 0.5, 'stroke-linejoin': 'round' },
};
function stil(attrs) {
  const a = { ...attrs };
  const k = a.class;
  if (k && KLASSE[k]) { Object.assign(a, { ...KLASSE[k], ...Object.fromEntries(Object.entries(attrs).filter(([n]) => n !== 'class')) }); }
  for (const n in a) if (typeof a[n] === 'string') a[n] = a[n].replace('url(#arr)', 'url(#altArr)').replace('url(#arrS)', 'url(#altArrS)');
  return a;
}
export function E(tag, attrs = {}, ...kids) {
  const e = document.createElementNS(NS, tag);
  const a = stil(attrs);
  for (const k in a) e.setAttribute(k, a[k]);
  if (tag === 'text') { e.setAttribute('font-family', SCHRIFT); if (!a['font-size'] && !(a.style || '').includes('font-size')) e.setAttribute('font-size', '3.5'); if (!a.fill) e.setAttribute('fill', '#000'); }
  if (tag === 'rect' && !a.class && !a.fill && !a.stroke) { e.setAttribute('fill', '#fff'); e.setAttribute('stroke', '#000'); e.setAttribute('stroke-width', '0.25'); }
  for (const c of kids) { if (c == null) continue; e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }
  return e;
}
export function defs() {
  const d = E('defs');
  d.innerHTML = '<pattern id="altHatch" patternUnits="userSpaceOnUse" width="2.5" height="2.5" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2.5" stroke="#000" stroke-width=".25"/></pattern>'
    + '<marker id="altArr" viewBox="0 0 10 5.2" refX="10" refY="2.6" markerWidth="3.2" markerHeight="1.7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0,0 L10,2.6 L0,5.2 z" fill="#000"/></marker>'
    + '<marker id="altArrS" viewBox="0 0 10 5.2" refX="10" refY="2.6" markerWidth="4" markerHeight="2.1" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0,0 L10,2.6 L0,5.2 z" fill="#000"/></marker>';
  return d;
}
export function L(g,x1,y1,x2,y2,cls='thin',extra={}){const l=E('line',{x1,y1,x2,y2,class:cls,...extra});g.appendChild(l);return l;}
export function P(g,pts,cls='thick',extra={}){const p=E('polyline',{points:pts.map(p=>p.join(',')).join(' '),class:cls,...extra});g.appendChild(p);return p;}
export function PG(g,pts,cls='hatch'){const p=E('polygon',{points:pts.map(p=>p.join(',')).join(' '),class:cls});g.appendChild(p);return p;}
export function PATH(g,d,cls='thick',extra={}){const p=E('path',{d,class:cls,...extra});g.appendChild(p);return p;}
export function T(g,x,y,txt,extra={}){const t=E('text',{x,y,...extra},txt);g.appendChild(t);return t;}
export function C(g,cx,cy,r,cls='thick'){const c=E('circle',{cx,cy,r,class:cls});g.appendChild(c);return c;}
export const TODAY='2026-11-16';

// A4 quer: 297 x 210. Rahmen: links 20, sonst 10. Schriftfeld ISO 7200, 180 breit.
export function sheet(o){
  const W=297,Hh=210;
  const s=E('svg',{viewBox:`0 0 ${W} ${Hh}`,role:'img','aria-label':o.title||'Zeichnung'});s.appendChild(defs());
  if(o.voll) s.appendChild(E('rect',{x:0,y:0,width:W,height:Hh,fill:'#fff'}));
  const g=E('g');s.appendChild(g);
  // Neu (04.12.): Ohne Rahmen und Schriftfeld. Die App zeigt das Schriftfeld schon unter dem Bild,
  // und einpassen() kann so auf die Zeichnung zuschneiden (am Handy etwa 3-mal grösser). o.voll = altes A4-Blatt.
  if(!o.voll){s.dataset.massstab=String(640/W);return {svg:s,g};}
  g.appendChild(E('rect',{x:20,y:10,width:267,height:190,class:'thick'}));
  // Schriftfeld
  const bx=107,by=160,bw=180,bh=40;
  g.appendChild(E('rect',{x:bx,y:by,width:bw,height:bh,class:'thick'}));
  const lab=(x,y,t)=>T(g,x,y,t,{'font-size':'2'});
  const val=(x,y,t,fs=3.5)=>T(g,x,y,t,{'font-size':fs});
  // linker Teil 110 breit
  L(g,bx,by+12,bx+110,by+12,'thin');L(g,bx,by+32,bx+110,by+32,'thin');L(g,bx+110,by,bx+110,by+bh,'thick');
  lab(bx+1.5,by+2.8,'Werkstoff / Werkstoff-Nr.');val(bx+1.5,by+9.5,o.material||'');
  lab(bx+1.5,by+14.8,'Titel, Zusätzlicher Titel');val(bx+1.5,by+23,o.title,6);val(bx+1.5,by+29.5,o.subtitle||'',3.5);
  lab(bx+1.5,by+34.8,'Firma');val(bx+1.5,by+38.8,'Lernwerkstatt',3.5);
  // rechter Teil 70 breit
  const rx=bx+110;
  L(g,rx,by+12,bx+bw,by+12,'thin');
  L(g,rx+30,by,rx+30,by+12,'thin');L(g,rx+52,by,rx+52,by+12,'thin');
  lab(rx+1.5,by+2.8,'Dokumentenstatus');val(rx+1.5,by+9.5,'Freigegeben');
  // Projektionssymbol Methode 1 + A4
  const px=rx+33,py=by+4.5;
  PATH(g,`M${px},${py-1.6} L${px+4.5},${py-3} L${px+4.5},${py+3} L${px},${py+1.6} Z`,'thin');
  C(g,px+10,py,3,'thin');C(g,px+10,py,1.6,'thin');
  val(rx+36,by+10.6,'A4',3);
  lab(rx+54,by+2.8,'Massstab');val(rx+55,by+9.5,o.scale||'1:1');
  [[12,'Erstellt durch','E. W.'],[18.5,'Genehmigt von',''],[25,'Ausgabedatum',TODAY]].forEach(([dy,l,v],i)=>{L(g,rx,by+dy+6.5,bx+bw,by+dy+6.5,'thin');lab(rx+1.5,by+dy+2.8,l);val(rx+26,by+dy+5.4,v,3);});
  L(g,rx+24,by+12,rx+24,by+32,'thin');
  L(g,rx+44,by+32,rx+44,by+bh,'thin');L(g,rx+56,by+32,rx+56,by+bh,'thin');
  lab(rx+1.5,by+34.8,'Sachnummer');val(rx+1.5,by+38.8,o.partno||'',3);
  lab(rx+45.5,by+34.8,'Änd.');val(rx+47,by+38.8,'-',3);
  lab(rx+57.5,by+34.8,'Blatt');val(rx+58.5,by+38.8,'1/1',3);
  // Allgemeine Angaben über dem Schriftfeld
  T(g,bx+82,by-17,'Tolerierung ISO 8015',{'font-size':'3.5'});
  T(g,bx+82,by-11.5,'Allgemeintoleranzen ISO 2768-mK',{'font-size':'3.5'});
  T(g,bx+82,by-2,'ISO 13715',{'font-size':'3.5'});
  {const ex=bx+109,ey=by-3.5;P(g,[[ex-4,ey+2.6],[ex,ey]],'thin');L(g,ex,ey-4.5,ex,ey,'thin');L(g,ex,ey,ex+10,ey,'thin');T(g,ex+1.2,ey-1,'-0,4',{'font-size':'3.5'});
   const ix=bx+134;P(g,[[ix-4,ey+2.6],[ix,ey]],'thin');L(g,ix,ey-4.5,ix,ey,'thin');L(g,ix,ey,ix+10,ey,'thin');T(g,ix+1.2,ey-1,'+0,4',{'font-size':'3.5'});}
  // Allgemeines Oberflächenzeichen
  if(o.ra){surf(g,bx+38,by-3,o.ra,!o.raOnly);}
  return {svg:s,g};
}
// Oberflächenzeichen ISO 1302, Materialabtrag gefordert. Spitze auf (x,y). H1=5, H2=11, Schenkel 60 Grad
export function surf(g,x,y,v,general=false){
  P(g,[[x-2.89,y-5],[x,y],[x+6.35,y-11],[x+20,y-11]],'thin');L(g,x-2.89,y-5,x+2.89,y-5,'thin');
  T(g,x+6.6,y-6.6,'Ra '+v,{'font-size':'3.5'});
  if(general){const bx=x+25;PATH(g,`M${bx-3},${y-11} Q${bx-6},${y-5.5} ${bx-3},${y}`,'thin');P(g,[[bx-1.3,y-5],[bx+1.6,y],[bx+7.9,y-11]],'thin');PATH(g,`M${bx+8.5},${y-11} Q${bx+11.5},${y-5.5} ${bx+8.5},${y}`,'thin');}
}
// Masslinie. opt: ted (theoretisch exaktes Mass im Rahmen), arrowsOut, dx/dy (Masszahl verschieben)
export function dim(g,x1,y1,x2,y2,off,txt,opt={}){
  const horiz=y1===y2&&!opt.vert;const ov=1.5;const w=txt.length*2.2+1.8;
  const box=(cx,by)=>{if(opt.ted)return E('rect',{x:cx-w/2,y:by-4.1,width:w,height:4.7,class:'thin'});return null;};
  if(horiz){
    const y=y1+off,s=Math.sign(off)||1;
    if(!opt.noext){L(g,x1,y1,x1,y+s*ov);L(g,x2,y2,x2,y+s*ov);}
    const a=Math.min(x1,x2),b=Math.max(x1,x2);
    if(opt.arrowsOut){L(g,a-7,y,a,y,'thin',{'marker-end':'url(#arr)'});L(g,b+7,y,b,y,'thin',{'marker-end':'url(#arr)'});L(g,a,y,b,y);}
    else L(g,a,y,b,y,'thin',{'marker-start':'url(#arr)','marker-end':'url(#arr)'});
    const tx=(a+b)/2+(opt.dx||0)+(opt.sh||0);
    if(opt.dx){const e=opt.dx>0?tx+w/2:tx-w/2;L(g,opt.dx>0?b:a,y,e,y);}
    const r=box(tx,y-1);if(r)g.appendChild(r);
    T(g,tx,y-1.1,txt,{'text-anchor':'middle'});
  }else{
    const x=x1+off,s=Math.sign(off)||1;
    if(!opt.noext){L(g,x1,y1,x+s*ov,y1);L(g,x2,y2,x+s*ov,y2);}
    const a=Math.min(y1,y2),b=Math.max(y1,y2);
    if(opt.dy&&(b-a)<10){L(g,x,a-7,x,a,'thin',{'marker-end':'url(#arr)'});L(g,x,b+7,x,b,'thin',{'marker-end':'url(#arr)'});L(g,x,a,x,b);}
    else L(g,x,a,x,b,'thin',{'marker-start':'url(#arr)','marker-end':'url(#arr)'});
    const ty=(a+b)/2+(opt.dy||0)+(opt.sh||0);
    if(opt.dy){L(g,x,opt.dy<0?a:b,x,opt.dy<0?ty-w/2:ty+w/2);}
    const gg=E('g',{transform:`rotate(-90 ${x-1} ${ty})`});const r=box(x-1,ty);if(r)gg.appendChild(r);
    T(gg,x-1,ty-0.1,txt,{'text-anchor':'middle'});g.appendChild(gg);
  }
}
// Radius-/Hinweismass mit Pfeil
export function note(g,x,y,txt,tx,ty){L(g,tx,ty,x,y,'thin',{'marker-end':'url(#arr)'});L(g,tx,ty,tx+(txt.length*2.2+1)*(tx<x?-1:1),ty,'thin');T(g,tx+(tx<x?-1:1)*1,ty-1,txt,{'text-anchor':tx<x?'end':'start'});}
// Toleranzrahmen (x,y links oben), Höhe 7, Symbol als Normschrift-Glyphe
export const SYM={
  geradheit:{ch:'⏤',n:'Geradheit',k:'Form'},ebenheit:{ch:'⏥',n:'Ebenheit',k:'Form'},rundheit:{ch:'○',n:'Rundheit',k:'Form'},zylindrizitaet:{ch:'⌭',n:'Zylinderform (Zylindrizität)',k:'Form'},
  linienprofil:{ch:'⌒',n:'Linienprofil',k:'Form/Lage'},flaechenprofil:{ch:'⌓',n:'Flächenprofil',k:'Form/Lage'},
  parallelitaet:{ch:'//',n:'Parallelität',k:'Richtung'},rechtwinkligkeit:{ch:'⊥',n:'Rechtwinkligkeit',k:'Richtung'},neigung:{ch:'∠',n:'Neigung',k:'Richtung'},
  position:{ch:'⌖',n:'Position',k:'Ort'},koaxialitaet:{ch:'◎',n:'Koaxialität / Konzentrizität',k:'Ort'},symmetrie:{ch:'⌯',n:'Symmetrie',k:'Ort'},
  rundlauf:{ch:'↗',n:'Rundlauf / Planlauf',k:'Lauf'},gesamtlauf:{ch:'⌰',n:'Gesamtlauf',k:'Lauf'}
};
export function frame(g,x,y,sym,val,datums=[],opts={}){
  const grp=E('g',{class:'frame'+(opts.cls?' '+opts.cls:'')});const h=7;
  const vw=Math.max(9,val.length*2.3+3);let cx=x;
  grp.appendChild(E('rect',{x:cx,y,width:7,height:h,fill:'#fff',stroke:'#000','stroke-width':0.25}));
  T(grp,cx+3.5,y+5.3,SYM[sym]?SYM[sym].ch:'',{'text-anchor':'middle','font-size':4.6});cx+=7;
  grp.appendChild(E('rect',{x:cx,y,width:vw,height:h,fill:'#fff',stroke:'#000','stroke-width':0.25}));T(grp,cx+vw/2,y+4.9,val,{'text-anchor':'middle'});cx+=vw;
  for(const d of datums){const dw=Math.max(7,d.length*2.3+2.5);grp.appendChild(E('rect',{x:cx,y,width:dw,height:h,fill:'#fff',stroke:'#000','stroke-width':0.25}));T(grp,cx+dw/2,y+4.9,d,{'text-anchor':'middle'});cx+=dw;}
  g.appendChild(grp);return {el:grp,x,y,w:cx-x,h,cx:x+(cx-x)/2,r:cx};
}
export function tol(g,fx,fy,sym,val,dats,pts,opts={}){
  const f=frame(g,fx,fy,sym,val,dats,opts);
  if(pts&&pts.length){const st=pts[0][0]<=fx?[f.x,fy+3.5]:[f.r,fy+3.5];leader(g,[st,...pts]);}
  return f;
}
export function leader(g,pts){if(pts.length<2)return null;return P(g,pts,'thin',{'marker-end':'url(#arr)'});}
// Bezug: Dreieck (Basis 3,5, Höhe 3) mit Basis auf (x,y), dir = weg vom Element; dann Linie und Kästchen 6x6
export function datum(g,x,y,letter,dir,len=6){
  const grp=E('g',{class:'datum'});const b=1.75,h=3;let tri,lx,ly,bx,by;
  if(dir==='up'){tri=[[x-b,y],[x+b,y],[x,y-h]];lx=x;ly=y-h-len;bx=x-3;by=ly-6;}
  if(dir==='down'){tri=[[x-b,y],[x+b,y],[x,y+h]];lx=x;ly=y+h+len;bx=x-3;by=ly;}
  if(dir==='left'){tri=[[x,y-b],[x,y+b],[x-h,y]];lx=x-h-len;ly=y;bx=lx-6;by=y-3;}
  if(dir==='right'){tri=[[x,y-b],[x,y+b],[x+h,y]];lx=x+h+len;ly=y;bx=lx;by=y-3;}
  grp.appendChild(E('polygon',{points:tri.map(p=>p.join(',')).join(' '),fill:'#000'}));
  L(grp,tri[2][0],tri[2][1],lx,ly);
  grp.appendChild(E('rect',{x:bx,y:by,width:6,height:6,class:'thin'}));
  T(grp,bx+3,by+4.6,letter,{'text-anchor':'middle'});
  g.appendChild(grp);return grp;
}
export function ctr(g,x1,y1,x2,y2){L(g,x1,y1,x2,y2,'center');}
// Stufenwelle: segs = [[Durchmesser, Länge, Fase links, Fase rechts], ...]. An jedem Absatz geht die Kante über den ganzen Durchmesser.
export function shaft(g,x0,cy,segs){
  let x=x0;const xs=[x0];
  segs.forEach(([d,l,cl=0,cr=0],i)=>{
    const r=d/2,xe=x+l;
    // Mantellinien oben und unten (mit Fasen)
    P(g,[[x+cl,cy-r],[xe-cr,cy-r]]);P(g,[[x+cl,cy+r],[xe-cr,cy+r]]);
    if(cl){P(g,[[x,cy-r+cl],[x+cl,cy-r]]);P(g,[[x,cy+r-cl],[x+cl,cy+r]]);L(g,x+cl,cy-r,x+cl,cy+r,'thick');}
    if(cr){P(g,[[xe-cr,cy-r],[xe,cy-r+cr]]);P(g,[[xe-cr,cy+r],[xe,cy+r-cr]]);L(g,xe-cr,cy-r,xe-cr,cy+r,'thick');}
    // Stirnfläche links: volle Linie über den grösseren Durchmesser
    const prev=i?segs[i-1][0]/2:0;const R=Math.max(r-cl,prev-(i?segs[i-1][3]||0:0));
    L(g,x,cy-R,x,cy+R,'thick');
    if(i===segs.length-1)L(g,xe,cy-r+cr,xe,cy+r-cr,'thick');
    x=xe;xs.push(x);
  });
  return xs;
}
// Schnittverlauf: Endstriche dick, Pfeile in Blickrichtung, Buchstaben
export function section(g,x1,y1,x2,y2,letter,dir){ // dir: 'down','up','left','right' Blickrichtung
  const dx=Math.sign(x2-x1),dy=Math.sign(y2-y1);const el=7;
  L(g,x1,y1,x1+dx*el,y1+dy*el,'cut');L(g,x2,y2,x2-dx*el,y2-dy*el,'cut');
  L(g,x1+dx*el,y1+dy*el,x2-dx*el,y2-dy*el,'center');
  const v={down:[0,1],up:[0,-1],left:[-1,0],right:[1,0]}[dir];
  [[x1+dx*2,y1+dy*2,-1],[x2-dx*2,y2-dy*2,1]].forEach(([px,py,side])=>{
    const sx=px-v[0]*9,sy=py-v[1]*9;L(g,sx,sy,px-v[0]*1,py-v[1]*1,'thin',{'marker-end':'url(#arrS)'});
    // Buchstabe aussen neben dem Pfeilende
    if(v[1]){T(g,sx+side*(dx||1)*3,sy+(v[1]>0?-2:5),letter,{'font-size':'5','text-anchor':side*(dx||1)>0?'start':'end'});}
    else{T(g,sx-v[0]*2,sy+side*(dy||1)*3+(side*(dy||1)>0?4:0),letter,{'font-size':'5','text-anchor':v[0]>0?'end':'start'});}
  });
}
export function viewLabel(g,x,y,t){T(g,x,y,t,{'font-size':'5','text-anchor':'middle'});}

export function svgS(w, h) { const s = E('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': 'Zeichnung' }); s.appendChild(defs()); const g = E('g'); s.appendChild(g); return { svg: s, g }; }
