// @ts-nocheck
// Alte Aufgaben «Form und Lage: Zeichnungen» (zeichnung/src/index.html, t1–t14), Zeichnungen unverändert übernommen (03.12.2026).
// Wird in ./aufgaben.ts ins neue Format übersetzt. Hier nichts mehr neu schreiben.
import { C, E, L, P, PATH, PG, T, ctr, datum, dim, leader, note, section, shaft, sheet, surf, tol, viewLabel } from '../../../core/draw/alt';

/** Rahmen der letzten Zeichnung mit mk(): id, Symbol, Wert, Bezüge, Nummer. */
export let RAHMEN: { id: string; sym: string; val: string; dats: string[]; n: number }[] = [];
const mkf = (g) => {
  RAHMEN = [];
  return (id, fx, fy, sym, val, dats, pts) => {
    const f = tol(g, fx, fy, sym, val, dats, pts);
    const n = RAHMEN.length + 1;
    RAHMEN.push({ id, sym, val, dats, n });
    g.appendChild(E('circle', { cx: fx + 1.5, cy: fy - 3.2, r: 2.9, fill: '#fff', stroke: '#1d5a9e', 'stroke-width': 0.4 }));
    T(g, fx + 1.5, fy - 1.9, String(n), { 'text-anchor': 'middle', 'font-size': 3.6, fill: '#1d5a9e', 'font-weight': 700 });
    return f;
  };
};
export const tasks: any[] = [];
tasks.push({id:'t1',type:'Zeichnung lesen',title:'Bolzen mit Lagerzapfen',
text:'Lies die drei Eintragungen in der Zeichnung. Beantworte die Fragen.',
draw(){
  const {svg,g}=sheet({title:'Bolzen',subtitle:'Spannvorrichtung',material:'11SMnPb30+C/1.0718',partno:'LW 101 001',ra:'6,3'});
  const cy=75,xa=70,xb=136,xc=166;
  ctr(g,xa-6,cy,xc+6,cy);
  shaft(g,xa,cy,[[16,66,1,0],[10,30,0,1]]);
  dim(g,xa,cy+8,xb,cy+8,24,'66 ±0,5');
  dim(g,xb,cy+8,xc,cy+8,14,'30');
  dim(g,xa+1,cy-8,xa+1,cy+8,-13,'⌀16 h9');
  dim(g,xc-1,cy-5,xc-1,cy+5,15,'⌀10 g6',{dy:-14});
  note(g,xa+0.5,cy+7.5,'1×45°',xa-5,cy+18);
  note(g,xc-0.5,cy+4.5,'1×45°',xc+7,cy+16);
  surf(g,xa+44,cy-8,'0,8');surf(g,xb+4,cy-5,'1,6');
  datum(g,xa-12,cy-8,'A','up',5);
  tol(g,xa+22,36,'zylindrizitaet','0,01',[],[[xa+16,39.5],[xa+16,cy-8]]);
  tol(g,xc+2,36,'rundlauf','0,05',['A'],[[xc-4,39.5],[xc-4,cy-5]]);
  return svg;
},
questions:[
 {q:'Was bedeutet die Eintragung Zylindrizität 0,01 am Durchmesser 16?',opts:[
  'Die Mantelfläche liegt zwischen zwei koaxialen Zylindern im Abstand 0,01.',
  'Der Durchmesser 16 darf überall höchstens 0,01 vom Nennmass abweichen.',
  'Die Achse liegt in einem Zylinder mit ⌀0,01 um die Achse von Bezug A.',
  'Beim Drehen um die Achse darf die Messuhr höchstens 0,01 ausschlagen.'
 ],a:0,
  why:'Zylindrizität ist eine Formtoleranz. Die Toleranzzone ist der Raum zwischen zwei koaxialen Zylindern. Der radiale Abstand ist 0,01. Sie begrenzt Rundheit, Geradheit und Parallelität der Mantellinien zusammen. Mit dem Durchmesser-Mass hat sie nichts zu tun.'},
 {q:'Das Bezugsdreieck A steht in der Verlängerung der Masslinie ⌀16. Was ist der Bezug?',opts:[
  'Die Mantelfläche des Durchmessers 16.',
  'Die Achse des Durchmessers 16.',
  'Die linke Stirnfläche.',
  'Die Achse des Durchmessers 10.'],a:1,
  why:'Regel: Steht das Bezugsdreieck in der Verlängerung einer Masslinie, dann ist der Bezug die Achse oder die Mittelebene. Steht es direkt auf der Kontur, dann ist der Bezug die Fläche.'},
 {q:'Was bedeutet Einfacher Lauf (auch Rundlauf) 0,05 A am Durchmesser 10?',opts:[
  'Der Durchmesser 10 darf höchstens 0,05 vom Nennmass abweichen.',
  'Die Achse des ⌀10 darf höchstens 0,05 von der Achse A versetzt sein.',
  'Beim Drehen um die Achse A schlägt die Messuhr am ⌀10 höchstens 0,05 aus.',
  'Die Mantelfläche des ⌀10 liegt zwischen zwei Zylindern im Abstand 0,05.'
 ],a:2,
  why:'Rundlauf ist eine Lauftoleranz. Man dreht das Teil um die Bezugsachse A. Eine Messuhr tastet den ⌀10 radial ab. Der Zeiger darf höchstens 0,05 ausschlagen. Rundlauf erfasst Rundheit und Koaxialität zusammen.'}
]});

/* 2 Lesen: Flanschplatte */
tasks.push({id:'t2',type:'Zeichnung lesen',title:'Flanschplatte',
text:'Die Platte wird mit der Unterseite auf ein Gehäuse geschraubt. Die Bohrung ⌀30 H7 zentriert ein Lager. Der Schnitt C-C liegt nach Methode 1 unter der Vorderansicht.',
draw(){
  const {svg,g}=sheet({title:'Flanschplatte',subtitle:'Lagergehäuse',material:'S235JR/1.0038',partno:'LW 102 004',ra:'12,5'});
  // Massstab 0,9 (16.12.): Platte kleiner, Rahmen über dem Teil, Seitenansicht näher. So wird die Schrift am Handy grösser.
  const k=0.9,mx=92,my=72,s=40*k,r=8*k,l=30*k,rb=4.5*k,R=15*k,f=0.8*k;
  PATH(g,`M${mx-s+r},${my-s} H${mx+s-r} A${r},${r} 0 0 1 ${mx+s},${my-s+r} V${my+s-r} A${r},${r} 0 0 1 ${mx+s-r},${my+s} H${mx-s+r} A${r},${r} 0 0 1 ${mx-s},${my+s-r} V${my-s+r} A${r},${r} 0 0 1 ${mx-s+r},${my-s} Z`);
  ctr(g,mx-s-4,my,mx+s+4,my);ctr(g,mx,my-s-4,mx,my+s+4);
  C(g,mx,my,R);C(g,mx,my,R+f);
  [[mx-l,my-l],[mx+l,my-l],[mx-l,my+l],[mx+l,my+l]].forEach(([x,y])=>{C(g,x,y,rb);ctr(g,x-6.5,y,x+6.5,y);ctr(g,x,y-6.5,x,y+6.5);});
  dim(g,mx-s,my-s,mx+s,my-s,-14,'80',{sh:14});
  dim(g,mx-l,my-l,mx+l,my-l,-6-(s-l),'60',{sh:14});
  dim(g,mx+l,my-l,mx+l,my+l,s-l+15,'60',{sh:13});
  dim(g,mx+s,my-s,mx+s,my+s,22,'80',{sh:13});
  note(g,mx-s+r*0.29,my+s-r*0.29,'R8',mx-s-5,my+s+7);
  // Rahmen oben links: Pfeil zur Bohrung, kreuzt keine Masslinie
  T(g,mx-s-18,my-s-29.5,'4× ⌀9');
  tol(g,mx-s-18,my-s-28,'position','⌀0,2',['A','B'],[[mx-s-24,my-s-24.5],[mx-s-24,my-l],[mx-l-rb,my-l]]);
  section(g,mx-s-9,my,mx+s+6,my,'C','down');
  // Schnitt C-C
  const yt=136,yb=yt+12*k,x0=mx-s,x1=mx+s,cxm=mx;
  viewLabel(g,mx,120,'C-C');
  PG(g,[[x0,yt],[cxm-R-f,yt],[cxm-R,yt+f],[cxm-R,yb-f],[cxm-R-f,yb],[x0,yb]]);
  PG(g,[[cxm+R+f,yt],[x1,yt],[x1,yb],[cxm+R+f,yb],[cxm+R,yb-f],[cxm+R,yt+f]]);
  // Kanten der Bohrung hinter der Schnittebene
  L(g,cxm-R-f,yt,cxm+R+f,yt,'thick');L(g,cxm-R-f,yb,cxm+R+f,yb,'thick');
  L(g,cxm-R,yt+f,cxm+R,yt+f,'thick');L(g,cxm-R,yb-f,cxm+R,yb-f,'thick');
  ctr(g,cxm,yt-4,cxm,yb+5);
  dim(g,cxm-R,yt,cxm+R,yt,-8,'⌀30 H7');
  tol(g,x0-14,yt-11.5,'rechtwinkligkeit','0,05',['A'],[[cxm-R,yt-8]]);
  datum(g,cxm+R,yt-8,'B','right',3);
  surf(g,x1-5,yt,'1,6');
  dim(g,x1,yt,x1,yb,20,'12');
  datum(g,x0+6,yb,'A','down',2);
  tol(g,mx-16,yb+4,'ebenheit','0,02',[],[[mx-22,yb+7.5],[mx-22,yb]]);
  // Seitenansicht von links
  const sx=mx+s+29,sw=12*k;
  g.appendChild(E('rect',{x:sx,y:my-s,width:sw,height:2*s,class:'thick'}));
  L(g,sx,my-R,sx+sw,my-R,'hidden');L(g,sx,my+R,sx+sw,my+R,'hidden');
  [my-l,my+l].forEach(y=>{L(g,sx,y-rb,sx+sw,y-rb,'hidden');L(g,sx,y+rb,sx+sw,y+rb,'hidden');ctr(g,sx-3,y,sx+sw+3,y);});
  ctr(g,sx-4,my,sx+sw+4,my);
  return svg;
},
questions:[
 {q:'Die Ebenheit 0,02 hat keinen Bezug. Warum ist das richtig?',opts:[
  'Der Konstrukteur hat den Bezug vergessen. Die Zeichnung ist fehlerhaft.',
  'Eine Formtoleranz prüft nur das Element selbst. Sie braucht keinen Bezug.',
  'Bei Ebenheit gilt automatisch die grösste Auflagefläche als Bezug A.',
  'Ein Bezug ist nur bei Lauftoleranzen und Positionstoleranzen nötig.'
 ],a:1,
  why:'Ebenheit, Geradheit, Rundheit und Zylindrizität sind Formtoleranzen. Sie beschreiben nur die Form des Elements selbst. Darum steht nie ein Bezug im Rahmen.'},
 {q:'Im Rahmen der Position steht «A B». Was sagt die Reihenfolge aus?',opts:[
  'A und B sind gleichwertig. Die Reihenfolge im Rahmen ist egal.',
  'A ist der Primärbezug. Das Teil wird zuerst auf A ausgerichtet.',
  'B ist der Primärbezug, weil B eine Bohrung ist und genauer misst.',
  'Die Messung darf wahlweise auf A oder auf B ausgerichtet werden.'
 ],a:1,
  why:'Die Reihenfolge im Rahmen legt das Bezugssystem fest. Primärbezug A ist die Auflagefläche. Sie richtet das Teil in 3 Freiheitsgraden aus. Sekundärbezug B ist die Zentrierbohrung. Sie legt die Mitte fest. Das entspricht dem Einbau: zuerst aufsetzen, dann zentrieren.'},
 {q:'Was bedeutet das Zeichen ⌀ vor dem Wert 0,2 bei der Position?',opts:[
  'Der Bohrungsdurchmesser darf höchstens 0,2 grösser sein als ⌀9.',
  'Die Toleranzzone ist ein Zylinder mit ⌀0,2 um die ideale Soll-Achse.',
  'Die Achse darf in X und in Y je um ±0,2 von der Sollposition abweichen.',
  'Der Bohrungsdurchmesser ⌀9 wird in der Fertigung auf 0,2 gerundet.'
 ],a:1,
  why:'Das ⌀ vor dem Wert macht die Zone zylindrisch. Die Ist-Achse der Bohrung muss im Zylinder ⌀0,2 um die Sollposition liegen. Ohne ⌀ wäre die Zone ein Raum zwischen zwei parallelen Ebenen. Das wäre hier falsch, weil die Bohrung rund ist.'}
]});

/* 3 Eintragen: Nabe */
tasks.push({id:'t3',type:'Toleranzen eintragen',title:'Nabe mit Passfedernut',
text:'Funktion: Die Passfedernut 8 P9 muss mittig zur Bohrungsachse liegen. Erlaubt ist eine Toleranzzone von 0,05 Breite. Bezug A ist schon eingetragen. Wähle Symbol, Zonenform, Wert und Bezug. Die Zeichnung zeigt deine Eingabe sofort.',
entry:{feature:'Nut 8 P9', correct:{sym:'symmetrie',val:0.05,dat:'A',dia:false}},
draw(){
  const {svg,g}=sheet({title:'Nabe',subtitle:'Riemenscheibe',material:'EN-GJL-250/5.1300',partno:'LW 103 012',ra:'6,3'});
  const cy=82;
  const x0=60,x1=90,yt=cy-30,yb=cy+30,bb=cy+12.5,nb=bb-28.3,ny=cy-Math.sqrt(12.5*12.5-16);
  ctr(g,x0-6,cy,x1+6,cy);
  PG(g,[[x0+1,yt],[x1-1,yt],[x1,yt+1],[x1,nb],[x0,nb],[x0,yt+1]]);
  PG(g,[[x0,bb-0.5],[x0+0.5,bb],[x1-0.5,bb],[x1,bb-0.5],[x1,yb-1],[x1-1,yb],[x0+1,yb],[x0,yb-1]]);
  // Kanten hinter der Schnittebene: Bohrungsenden, Fasen, Übergang Nutflanke/Bohrung
  L(g,x0,nb,x0,bb-0.5,'thick');L(g,x1,nb,x1,bb-0.5,'thick');
  L(g,x0+0.5,ny,x0+0.5,bb,'thick');L(g,x1-0.5,ny,x1-0.5,bb,'thick');
  L(g,x0,ny,x1,ny,'thick');
  viewLabel(g,(x0+x1)/2,yt-12,'B-B');
  dim(g,x0,yb,x1,yb,12,'30');
  dim(g,x0+1,yt,x0+1,yb,-13,'⌀60');
  dim(g,x1,cy-12.5,x1,bb,12,'⌀25 H7');
  datum(g,x1+12,bb,'A','down',5);
  note(g,x0+0.5,yt+0.5,'1×45°',x0-5,yt-8);
  surf(g,x0+8,bb,'0,8');
  // Seitenansicht von links
  const cx=146; // näher am Schnitt (16.12., Handy)
  C(g,cx,cy,30);C(g,cx,cy,29);
  PATH(g,`M${cx-4},${ny} A12.5,12.5 0 1 0 ${cx+4},${ny}`);
  const ny2=cy-Math.sqrt(169-16);PATH(g,`M${cx-4},${ny2} A13,13 0 1 0 ${cx+4},${ny2}`);
  P(g,[[cx-4,ny],[cx-4,nb],[cx+4,nb],[cx+4,ny]]);
  ctr(g,cx-35,cy,cx+35,cy);
  // 8 P9: Masshilfslinien nach oben, Pfeile aussen
  const dy=cy-40;
  L(g,cx-4,nb,cx-4,dy-1.5);L(g,cx+4,nb,cx+4,dy-1.5);
  L(g,cx-13,dy,cx-4,dy,'thin',{'marker-end':'url(#arr)'});L(g,cx+22,dy,cx+4,dy,'thin',{'marker-end':'url(#arr)'});L(g,cx-4,dy,cx+4,dy);
  T(g,cx+8,dy-1,'8 P9');
  dim(g,cx+4,nb,cx,bb,40,'28,3');
  section(g,cx,cy-54,cx,cy+44,'B','left');
  const pv=E('g');g.appendChild(pv);
  svg._pv=pv;svg._anchor={fx:cx-54,fy:dy-3.5,pts:[[cx-4,dy]]};
  return svg;
},
explain:'Symmetrie ist eine Ortstoleranz. Die Mittelebene der Nut muss zwischen zwei parallelen Ebenen liegen. Ihr Abstand ist 0,05. Die Ebenen liegen symmetrisch zur Bezugsachse A. Kein ⌀ vor dem Wert, weil die Zone zwischen zwei Ebenen liegt. Der Pfeil steht in der Verlängerung der Masslinie 8 P9. So ist es auch im Normen-Auszug beim Kegelrad und beim Fräsdorn eingetragen.'
});

/* 4 Eintragen: Winkelstück */
tasks.push({id:'t4',type:'Toleranzen eintragen',title:'Winkelstück',
text:'Funktion: Das Winkelstück wird mit der Unterseite auf einen Tisch gespannt. Die senkrechte Anschlagfläche muss rechtwinklig zur Unterseite stehen. Die Toleranzzone darf 0,1 breit sein. Wähle Symbol, Zonenform, Wert und Bezug. Dann beantworte die Frage zum Bezugsdreieck.',
entry:{feature:'Anschlagfläche', correct:{sym:'rechtwinkligkeit',val:0.1,dat:'A',dia:false}},
draw(){
  const {svg,g}=sheet({title:'Winkelstück',subtitle:'Anschlag',material:'S355J2/1.0577',partno:'LW 104 020',ra:'12,5'});
  const x0=50,yb=84;
  P(g,[[x0,yb],[x0+70,yb],[x0+70,yb-15],[x0+15,yb-15],[x0+15,yb-60],[x0,yb-60],[x0,yb]]);
  [x0+35,x0+55].forEach(xx=>{L(g,xx-4.5,yb,xx-4.5,yb-15,'hidden');L(g,xx+4.5,yb,xx+4.5,yb-15,'hidden');ctr(g,xx,yb-18,xx,yb+3);});
  dim(g,x0,yb,x0+70,yb,17,'70');
  dim(g,x0+70,yb-15,x0+70,yb,8,'15');
  dim(g,x0,yb-60,x0,yb,-12,'60');
  dim(g,x0,yb-60,x0+15,yb-60,-8,'15');
  surf(g,x0+62,yb-15,'1,6');
  datum(g,x0+8,yb,'A','down',4);
  const ty=117;
  g.appendChild(E('rect',{x:x0,y:ty,width:70,height:40,class:'thick'}));
  L(g,x0+15,ty,x0+15,ty+40,'thick');
  [x0+35,x0+55].forEach(xx=>{C(g,xx,ty+20,4.5);ctr(g,xx-7,ty+20,xx+7,ty+20);ctr(g,xx,ty+13,xx,ty+27);});
  dim(g,x0+70,ty,x0+70,ty+40,8,'40',{sh:9});
  dim(g,x0+70,ty+20,x0+70,ty+40,16,'20');
  dim(g,x0,ty,x0+35,ty,-6,'35');dim(g,x0+35,ty,x0+55,ty,-6,'20');
  T(g,x0+86,ty+8,'2× ⌀9');leader(g,[[x0+86,ty+9],[x0+55+3.9,ty+20-2.2]]);
  const pv=E('g');g.appendChild(pv);
  svg._pv=pv;svg._anchor={fx:x0+34,fy:yb-45.5,pts:[[x0+15,yb-42]]};
  return svg;
},
extraQ:{q:'Wo muss das Bezugsdreieck A stehen, damit der Bezug die Unterseite ist?',opts:[
  'Auf der Kontur der Unterseite oder auf ihrer Verlängerung.',
  'In der Verlängerung der Masslinie 70, direkt am Masspfeil.',
  'Auf der Mittellinie des Fusses, mittig unter dem Teil.',
  'Direkt am Toleranzrahmen, rechts neben dem letzten Feld.'
 ],a:0,
  why:'Ist der Bezug eine Fläche, dann steht das Dreieck direkt auf der Konturlinie dieser Fläche. Steht das Dreieck in der Verlängerung einer Masslinie, dann ist der Bezug eine Achse oder Mittelebene.'},
explain:'Rechtwinkligkeit ist eine Richtungstoleranz. Die Anschlagfläche muss zwischen zwei parallelen Ebenen liegen. Ihr Abstand ist 0,1. Beide Ebenen stehen senkrecht zum Bezug A. Kein ⌀, weil eine Fläche toleriert ist. Ohne Bezug wäre die Eintragung sinnlos. Rechtwinklig zu was?'
});

/* 5 Fehler finden: Getriebewelle */
tasks.push({id:'t5',type:'Fehler finden',title:'Getriebewelle',
text:'In dieser Zeichnung sind zwei der vier Toleranzrahmen falsch. Klicke die falschen Rahmen an. Dann prüfe.',
errors:['e1','e2'],
draw(){
  const {svg,g}=sheet({title:'Getriebewelle',subtitle:'Vorgelege',material:'C45E/1.1191',partno:'LW 105 033',ra:'3,2'});
  // Massstab 0,8 (13.12.): Welle kürzer gezeichnet, damit die Schrift am Handy grösser wird. Masszahlen unverändert.
  const cy=72,k=0.8;
  const xs=shaft(g,60,cy,[[20*k,30*k,1,0],[30*k,50*k,0,0],[40*k,40*k,0,0],[30*k,30*k,0,1]]);const x=xs[4];
  const r1=10*k,r2=15*k,r3=20*k;
  ctr(g,xs[0]-6,cy,x+3.5,cy);
  dim(g,xs[0],cy+r3,xs[1],cy+r3,10,'30');
  dim(g,xs[1],cy+r3,xs[2],cy+r3,10,'50');
  dim(g,xs[2],cy+r3,xs[3],cy+r3,10,'40');
  dim(g,xs[3],cy+r3,xs[4],cy+r3,10,'30');
  dim(g,xs[0],cy+r3,xs[4],cy+r3,19,'150');
  dim(g,xs[0]+1,cy-r1,xs[0]+1,cy+r1,-9,'⌀20 k6');
  dim(g,x-1,cy-r2,x-1,cy+r2,9,'⌀30 k6');
  dim(g,xs[3],cy-r3,xs[3],cy+r3,x-xs[3]+17,'⌀40');
  note(g,xs[0]+0.5,cy+r1-0.5,'1×45°',xs[0]+6,cy+r1+6.5);
  surf(g,xs[0]+6,cy-r1,'0,8');surf(g,xs[3]+4,cy-r2,'0,8');
  datum(g,x+8,cy+r2,'A','down',6);
  const mk=mkf(g);
  // Pfeil in Verlängerung der Masslinie ⌀20 (Achse)
  mk('k1',xs[0]-4,22,'koaxialitaet','⌀0,02',['A'],[[xs[0]-8,25.5],[xs[0]-8,cy-r1]]);
  mk('k2',xs[1]+14,22,'zylindrizitaet','0,01',[],[[xs[1]+10,25.5],[xs[1]+10,cy-r2]]);
  mk('e2',xs[2]+16,22,'rundlauf','0,03',[],[[xs[2]+12,25.5],[xs[2]+12,cy-r3]]);
  // Rahmen 4 unten links an der Massgrenzlinie der Stirnfläche (spart Breite)
  L(g,x,cy+r3+20,x,cy+r3+27);
  mk('e1',x-31,cy+r3+23.5,'ebenheit','0,02',['A'],[[x,cy+r3+27]]);
  return svg;
},
explainMap:{
 e1:'Falsch. Ebenheit ist eine Formtoleranz. Ein Bezug ist nicht erlaubt. Richtig wäre: Ebenheit 0,02 ohne Bezug. Will man die Stirnfläche zur Achse A beziehen, dann nimmt man Planlauf 0,02 A oder Rechtwinkligkeit 0,02 A.',
 e2:'Falsch. Rundlauf ist eine Lauftoleranz. Sie braucht immer eine Bezugsachse. Um welche Achse soll das Teil drehen? Richtig wäre: Rundlauf 0,03 A.',
 k1:'Richtig. Koaxialität ist eine Ortstoleranz. Der Bezug A ist vorhanden. Der Pfeil steht in der Verlängerung der Masslinie ⌀20, also gilt die Toleranz für die Achse. Das ⌀ vor dem Wert ist richtig, weil die Zone ein Zylinder um die Bezugsachse ist.',
 k2:'Richtig. Zylindrizität ist eine Formtoleranz. Kein Bezug, kein ⌀ vor dem Wert. Der Wert ist der radiale Abstand der beiden Zylinder.'}
});

/* 6 Fehler finden: Lagerbock */
tasks.push({id:'t6',type:'Fehler finden',title:'Lagerbock',
text:'Auch hier sind zwei der vier Rahmen falsch. Schau genau auf das Bezugssystem. Klicke die falschen Rahmen an.',
errors:['e1','e2'],
draw(){
  const {svg,g}=sheet({title:'Lagerbock',subtitle:'Welle ⌀20',material:'EN-GJL-200/5.1300',partno:'LW 106 041',ra:'12,5'});
  const x0=48,yb=96;
  P(g,[[x0,yb],[x0+90,yb],[x0+90,yb-15],[x0+65,yb-15],[x0+65,yb-70],[x0+25,yb-70],[x0+25,yb-15],[x0,yb-15],[x0,yb]]);
  const bx=x0+45,by=yb-50;
  C(g,bx,by,10);C(g,bx,by,10.8);
  ctr(g,bx-14,by,bx+14,by);ctr(g,bx,by-14,bx,by+14);
  [x0+12,x0+78].forEach(xx=>{L(g,xx-4.5,yb,xx-4.5,yb-15,'hidden');L(g,xx+4.5,yb,xx+4.5,yb-15,'hidden');ctr(g,xx,yb-18,xx,yb+3);});
  dim(g,x0+90,yb-15,x0+90,yb,8,'15');
  dim(g,x0+25,yb-70,x0,yb,-43,'70');
  dim(g,bx-14,by,x0,yb,-39,'50');
  T(g,bx+27,by-13,'⌀20 H7');leader(g,[[bx+27,by-12],[bx+7.07,by-7.07]]);
  surf(g,x0+48,yb-70,'1,6');
  datum(g,x0+5,yb,'A','down',3);
  const ty=112;
  g.appendChild(E('rect',{x:x0,y:ty,width:90,height:30,class:'thick'}));
  L(g,x0+25,ty,x0+25,ty+30,'thick');L(g,x0+65,ty,x0+65,ty+30,'thick');
  L(g,bx-10,ty,bx-10,ty+30,'hidden');L(g,bx+10,ty,bx+10,ty+30,'hidden');
  ctr(g,bx,ty-3,bx,ty+33);
  [x0+12,x0+78].forEach(xx=>{C(g,xx,ty+15,4.5);ctr(g,xx,ty+8,xx,ty+22);});
  ctr(g,x0-4,ty+15,x0+94,ty+15);
  dim(g,x0+12,ty+30,x0+78,ty+30,7,'66');
  dim(g,x0,ty+30,x0+90,ty+30,13,'90');
  dim(g,x0,ty,x0,ty+30,-8,'30');
  dim(g,x0+25,ty,x0+65,ty,-6,'40');
  const mk=mkf(g);
  T(g,158,ty+9.5,'2× ⌀9');
  mk('e1',152,ty+11,'position','0,2',['A'],[[x0+78+4.5,ty+14.6]]);
  mk('e2',146,100,'rechtwinkligkeit','0,05',['A'],[[x0+86,103.5],[x0+86,yb]]);
  mk('k1',36,12,'parallelitaet','0,1',['A'],[[x0+31,15.5],[x0+31,yb-70]]);
  mk('k2',152,by-8,'rundheit','0,02',[],[[bx+9.95,by-1]]);
  return svg;
},
explainMap:{
 e1:'Falsch. Die Bohrungen sind rund. Die Toleranzzone der Position muss ein Zylinder sein. Es fehlt das ⌀ vor dem Wert: Position ⌀0,2 A. Ohne ⌀ wäre die Zone nur in einer Richtung begrenzt.',
 e2:'Falsch. Die Unterseite ist selbst der Bezug A. Ein Element kann nicht rechtwinklig zu sich selbst sein. Für die Unterseite passt eine Formtoleranz, zum Beispiel Ebenheit 0,05 ohne Bezug.',
 k1:'Richtig. Parallelität ist eine Richtungstoleranz. Die Oberseite wird auf die Unterseite A bezogen. Das ist sinnvoll und vollständig.',
 k2:'Richtig. Rundheit ist eine Formtoleranz. Kein Bezug. Kein ⌀, denn die Zone liegt zwischen zwei konzentrischen Kreisen mit Abstand 0,02.'}
});

/* 7 Toleranzzone: Führungsleiste */
tasks.push({id:'t7',type:'Toleranzzone',title:'Führungsleiste – Geradheit',
text:'Die Oberkante der Führungsleiste hat die Eintragung Geradheit 0,1. Unten siehst du die Kante stark vergrössert. Drei Leisten wurden gemessen. Welche sind in Ordnung?',
draw(){
  const {svg,g}=sheet({title:'Führungsleiste',subtitle:'Schlitten',material:'16MnCr5/1.7131',partno:'LW 107 050',ra:'3,2'});
  const x0=60,y0=52,len=120;
  g.appendChild(E('rect',{x:x0,y:y0,width:len,height:14,class:'thick'}));
  [x0+20,x0+100].forEach(xx=>{L(g,xx-3.3,y0,xx-3.3,y0+14,'hidden');L(g,xx+3.3,y0,xx+3.3,y0+14,'hidden');ctr(g,xx,y0-3,xx,y0+17);});
  dim(g,x0,y0+14,x0+len,y0+14,10,'120');
  dim(g,x0+len,y0,x0+len,y0+14,8,'14');
  surf(g,x0+70,y0,'0,8');
  tol(g,x0+46,30,'geradheit','0,1',[],[[x0+40,33.5],[x0+40,y0]]);
  const ty=90;
  g.appendChild(E('rect',{x:x0,y:ty,width:len,height:20,class:'thick'}));
  [x0+20,x0+100].forEach(xx=>{C(g,xx,ty+10,3.3);ctr(g,xx,ty+4,xx,ty+16);});
  ctr(g,x0-4,ty+10,x0+len+4,ty+10);
  dim(g,x0+len,ty,x0+len,ty+20,8,'20');
  dim(g,x0,ty+20,x0+20,ty+20,10,'20');
  dim(g,x0+20,ty+20,x0+100,ty+20,10,'80');
  T(g,x0+len+11,ty-3,'2× ⌀6,6');leader(g,[[x0+len+11,ty-2],[x0+100+2.6,ty+10-2]]);
  return svg;
},
zone(){
  // In Blatt-Massen gezeichnet (data-mm), drei Spalten unter der Zeichnung (13.12., Handy).
  const s=E('svg',{viewBox:'0 0 297 50','data-mm':'1'});const g=E('g');s.appendChild(g);
  const profiles=[{n:'Leiste 1',dev:0.06,c:'#1f7a3a'},{n:'Leiste 2',dev:0.12,c:'#b3261e'},{n:'Leiste 3',dev:0.10,c:'#0b5fa5'}];
  profiles.forEach((p,i)=>{
    const ox=60+i*49,oy=19,w=38;
    T(g,ox,5,p.n,{'font-size':'3.5','font-family':'Barlow','font-weight':'600'});
    T(g,ox,10.5,'gemessen: '+p.dev.toFixed(2).replace('.',','),{'font-size':'3.5','font-family':'Barlow'});
    L(g,ox,oy,ox+w,oy,'thin',{'stroke-dasharray':'2 1'});L(g,ox,oy+20,ox+w,oy+20,'thin',{'stroke-dasharray':'2 1'});
    T(g,ox+w+1,oy+11,'0,1',{'font-size':'3.5'});
    const amp=p.dev*200;
    let d='';for(let k=0;k<=w;k++){const t=k/w;const yv=oy+20-amp*(0.5-0.5*Math.cos(t*2*Math.PI));d+=(k?'L':'M')+(ox+k)+','+yv.toFixed(2)+' ';}
    g.appendChild(E('path',{d,stroke:p.c,'stroke-width':'.9',fill:'none'}));
  });
  T(g,60,48,'Vergrösserung 200:1',{'font-size':'3.5',fill:'#5f6670','font-family':'Barlow'});
  return s;
},
questions:[
 {q:'Wie sieht die Toleranzzone der Geradheit 0,1 für diese Kante aus?',opts:[
  'Ein Zylinder mit Durchmesser 0,1 um die ideale gerade Kante.',
  'Zwei parallele Geraden im Abstand 0,1 in der Zeichnungsebene.',
  'Ein Kreis mit Radius 0,1 um jeden einzelnen Punkt der Kante.',
  'Zwei parallele Ebenen im Abstand 0,1 um die ganze Fläche.'
 ],a:1,
  why:'Die Kante ist eine Linie in der Ansicht. Für eine Linie ist die Zone der Bereich zwischen zwei parallelen Geraden. Ihr Abstand ist der Toleranzwert 0,1. Ein Zylinder gilt nur für Achsen und nur mit ⌀ vor dem Wert.'},
 {q:'Welche Leisten sind in Ordnung?',multi:true,opts:['Leiste 1 (0,06)','Leiste 2 (0,12)','Leiste 3 (0,10)'],a:[0,2],
  why:'Die ganze Kante muss zwischen den beiden Geraden liegen. Leiste 1 mit 0,06 passt. Leiste 3 mit genau 0,10 passt auch, der Grenzwert ist erlaubt. Leiste 2 mit 0,12 ragt aus der Zone. Sie ist Ausschuss oder muss nachgearbeitet werden.'}
]});

/* 8 Toleranzzone: Stufenwelle */
tasks.push({id:'t8',type:'Toleranzzone',title:'Stufenwelle – Koaxialität',
text:'Der Zapfen ⌀12 muss koaxial zur Bezugsachse A sein. Eintragung: Koaxialität ⌀0,05 A. Unten siehst du den Querschnitt mit der Toleranzzone.',
draw(){
  const {svg,g}=sheet({title:'Stufenwelle',subtitle:'Antrieb',material:'C45E/1.1191',partno:'LW 108 061',ra:'3,2'});
  const cy=80,xa=70,xb=130,xc=170;
  ctr(g,xa-6,cy,xc+6,cy);
  shaft(g,xa,cy,[[30,60,1,0],[12,40,0,1]]);
  dim(g,xa+1,cy-15,xa+1,cy+15,-13,'⌀30 h7');
  dim(g,xc-1,cy-6,xc-1,cy+6,13,'⌀12 h6',{dy:-15});
  dim(g,xa,cy+15,xb,cy+15,12,'60');dim(g,xb,cy+15,xc,cy+15,12,'40');
  dim(g,xa,cy+15,xc,cy+15,20,'100');
  note(g,xa+0.5,cy-14.5,'1×45°',xa-5,cy-24);note(g,xc-0.5,cy+5.5,'1×45°',xc+7,cy+15);
  surf(g,xa+30,cy-15,'0,8');surf(g,xb+8,cy-6,'0,8');
  datum(g,xa-12,cy+15,'A','down',5);
  tol(g,140,36,'koaxialitaet','⌀0,05',['A'],[[xc+12,39.5],[xc+12,cy-6]]);
  return svg;
},
zone(){
  // In Blatt-Massen gezeichnet (data-mm), Kreis links, Legende rechts (16.12., Handy).
  const s=E('svg',{viewBox:'0 0 297 58','data-mm':'1'});const g=E('g');s.appendChild(g);
  const cx=84,cy=30,R=22,e=0.015,px=cx+e/0.025*R;
  g.appendChild(E('circle',{cx,cy,r:R,class:'thin','stroke-dasharray':'2 1'}));
  ctr(g,cx-26,cy,cx+26,cy);ctr(g,cx,cy-26,cx,cy+26);
  T(g,cx-2,cy-2,'A',{'font-size':'3.5','text-anchor':'end'});
  g.appendChild(E('circle',{cx:px,cy,r:1.8,fill:'#b3261e'}));
  L(g,cx,cy+3,cx,cy+12);L(g,px,cy+3,px,cy+12);
  L(g,cx,cy+10.5,px,cy+10.5,'thin',{'marker-start':'url(#arr)','marker-end':'url(#arr)'});
  T(g,(cx+px)/2,cy+9,'e',{'font-size':'3.5','text-anchor':'middle'});
  [['Kreis = Zone ⌀0,05','#000'],['Mitte = Bezugsachse A','#000'],['Roter Punkt = Ist-Achse','#b3261e'],['des ⌀12, Versatz e','#b3261e'],['vergrössert gezeichnet','#5f6670']].forEach(([z,fill],n)=>T(g,118,16+n*7,z,{'font-size':'3.5',fill,'font-family':'Barlow'}));
  return s;
},
questions:[
 {q:'Wie sieht die Toleranzzone der Koaxialität ⌀0,05 A aus?',opts:[
  'Zwei parallele Ebenen im Abstand 0,05 beidseits der Achse A.',
  'Ein Zylinder mit ⌀0,05. Seine Achse ist die Bezugsachse A.',
  'Ein Kreis mit ⌀0,05 auf der Stirnfläche, um die Achse A.',
  'Der Zapfen darf ⌀12 ± 0,05 haben, gemessen zur Achse A.'
 ],a:1,
  why:'Das ⌀ vor dem Wert macht die Zone zylindrisch. Die Ist-Achse des ⌀12 muss überall im Zylinder ⌀0,05 liegen. Der Zylinder liegt genau auf der Bezugsachse A.'},
 {q:'Wie gross darf der Achsversatz e höchstens sein? Gib den Wert in mm ein.',num:true,a:0.025,
  why:'Die Zone hat den Durchmesser 0,05. Die Ist-Achse darf also nach jeder Seite höchstens den Radius abweichen. Radius = 0,05 / 2 = 0,025 mm. Das ist ein häufiger Fehler: Der Wert im Rahmen ist der Durchmesser, nicht der Versatz.'}
]});

/* 9 Lesen: Lagerplatte, Parallelität Achse zu Achse */
tasks.push({id:'t9',type:'Zeichnung lesen',title:'Lagerplatte mit zwei Bohrungen',
text:'In den beiden Bohrungen laufen zwei Wellen mit Zahnrädern. Die Achsen müssen parallel sein. Lies die Eintragung im Schnitt B-B.',
draw(){
  const {svg,g}=sheet({title:'Lagerplatte',subtitle:'Zahnradstufe',material:'EN-GJL-250/5.1300',partno:'LW 109 070',ra:'6,3'});
  const x0=56,yt=32,yb=112,cx=x0+25,y1=54,y2=90;
  g.appendChild(E('rect',{x:x0,y:yt,width:50,height:80,class:'thick'}));
  C(g,cx,y2,10);C(g,cx,y1,6);
  ctr(g,cx-14,y2,cx+14,y2);ctr(g,cx-10,y1,cx+10,y1);
  dim(g,x0,yb,x0+50,yb,20,'50');
  dim(g,x0+50,yt,x0+50,yb,10,'80');
  dim(g,cx-10,y1,cx-10,y2,-27,'36 ±0,02');
  dim(g,cx-14,y2,x0,yb,-23,'22');
  section(g,cx,yt-9,cx,yb+9,'B','right');
  // Schnitt B-B (Ansicht von links, rechts angeordnet)
  const sx=131,sw=15; // Schnitt näher an der Vorderansicht (16.12., Handy)
  viewLabel(g,sx+sw/2,yt-8,'B-B');
  PG(g,[[sx,yt],[sx+sw,yt],[sx+sw,y1-6],[sx,y1-6]]);
  PG(g,[[sx,y1+6],[sx+sw,y1+6],[sx+sw,y2-10],[sx,y2-10]]);
  PG(g,[[sx,y2+10],[sx+sw,y2+10],[sx+sw,yb],[sx,yb]]);
  L(g,sx,y1-6,sx,y1+6,'thick');L(g,sx+sw,y1-6,sx+sw,y1+6,'thick');
  L(g,sx,y2-10,sx,y2+10,'thick');L(g,sx+sw,y2-10,sx+sw,y2+10,'thick');
  ctr(g,sx-4,y1,sx+sw+4,y1);ctr(g,sx-4,y2,sx+sw+4,y2);
  dim(g,sx+sw,y1-6,sx+sw,y1+6,13,'⌀12 H7',{dy:-15});
  tol(g,sx+sw+19,yt-10,'parallelitaet','⌀0,03',['A'],[[sx+sw+13,yt-6.5],[sx+sw+13,y1-6]]);
  dim(g,sx+sw,y2-10,sx+sw,y2+10,13,'⌀20 H7');
  datum(g,sx+sw+13,y2+10,'A','down',5);
  dim(g,sx,yb,sx+sw,yb,10,'15');
  return svg;
},
questions:[
 {q:'Der Pfeil des Toleranzrahmens steht in der Verlängerung der Masslinie ⌀12 H7. Was ist toleriert?',opts:[
  'Die Wandfläche der Bohrung ⌀12.',
  'Die Achse der Bohrung ⌀12.',
  'Der Durchmesser ⌀12.',
  'Die Stirnfläche der Platte.'],a:1,
  why:'Steht der Pfeil in der Verlängerung der Masslinie, dann ist das abgeleitete Element toleriert. Bei einer Bohrung ist das die Achse. Steht der Pfeil deutlich neben der Masslinie auf der Kontur, dann ist die Fläche toleriert.'},
 {q:'Wie sieht die Toleranzzone der Parallelität ⌀0,03 A aus?',opts:[
  'Zwei parallele Ebenen im Abstand 0,03, parallel zur Bezugsachse A.',
  'Ein Zylinder mit ⌀0,03, der parallel zur Bezugsachse A liegt.',
  'Ein Zylinder mit ⌀0,03, dessen Achse die Bezugsachse A ist.',
  'Zwei konzentrische Kreise im Abstand 0,03 um die Bezugsachse A.'
 ],a:1,
  why:'Das ⌀ vor dem Wert macht die Zone zum Zylinder. Der Zylinder ist parallel zur Bezugsachse A ausgerichtet. Die Ist-Achse der Bohrung ⌀12 muss ganz in diesem Zylinder liegen. So steht es auch in Tabelle 186/1 im Normen-Auszug.'},
 {q:'Begrenzt die Parallelitätstoleranz auch den Achsabstand 36?',opts:[
  'Ja. Der Achsabstand 36 darf dann höchstens um 0,03 abweichen.',
  'Nein. Sie begrenzt nur die Richtung. Für den Abstand gilt 36 ±0,02.',
  'Ja. Der Achsabstand 36 darf dann nur um die Hälfte, 0,015, abweichen.',
  'Nein. Für den Achsabstand 36 gilt in diesem Fall gar keine Toleranz.'
 ],a:1,
  why:'Richtungstoleranzen legen nur die Richtung fest. Der Zylinder ⌀0,03 darf sich parallel verschieben. Den Ort begrenzt hier das Mass 36 ±0,02. Will man den Ort geometrisch tolerieren, dann braucht man eine Positionstoleranz.'}
]});

/* 10 Lesen: Lochplatte mit TED-Massen */
tasks.push({id:'t10',type:'Zeichnung lesen',title:'Lochplatte mit theoretisch exakten Massen',
text:'Die sechs Bohrungen nehmen Passstifte auf. Ihre Lage ist mit einer Positionstoleranz festgelegt. Achte auf die Masse im Rahmen.',
draw(){
  const {svg,g}=sheet({title:'Lochplatte',subtitle:'Vorrichtung',material:'C45E/1.1191',partno:'LW 110 082',ra:'3,2'});
  // Massstab 0,8 (16.12.): Platte kleiner gezeichnet, damit die Schrift am Handy grösser wird. Masszahlen unverändert.
  const k=0.8,x0=50,yt=42,yb=yt+50*k,xr=x0+120*k,rb=5*k;const hx=[x0+20*k,x0+60*k,x0+100*k],hy=[yb-38*k,yb-12*k];
  g.appendChild(E('rect',{x:x0,y:yt,width:120*k,height:50*k,class:'thick'}));
  hy.forEach(y=>{ctr(g,hx[0]-7,y,hx[2]+7,y);hx.forEach(x=>{C(g,x,y,rb);});});
  hx.forEach(x=>ctr(g,x,yt+3,x,yb-3));
  dim(g,x0,yb,hx[0],yb,10,'20',{ted:1});dim(g,hx[0],yb,hx[1],yb,10,'40',{ted:1});dim(g,hx[1],yb,hx[2],yb,10,'40',{ted:1});
  dim(g,x0,hy[1],x0,yb,-10,'12',{ted:1});dim(g,x0,hy[0],x0,hy[1],-10,'26',{ted:1});
  dim(g,x0,yb,xr,yb,20,'120');
  dim(g,xr,yt,xr,yb,9,'50');
  datum(g,xr-7,yb,'B','down',3);
  datum(g,x0,yt+3,'C','left',5);
  T(g,hx[1]+14,20.5,'6× ⌀10 H7');
  tol(g,hx[1]+14,22,'position','⌀0,1',['A','B','C'],[[hx[1]+8,25.5],[hx[1]+rb*0.29,hy[0]-rb*0.96]]);
  // Seitenansicht
  const sx=xr+20,sw=10*k;
  g.appendChild(E('rect',{x:sx,y:yt,width:sw,height:50*k,class:'thick'}));
  hy.forEach(y=>{L(g,sx,y-rb,sx+sw,y-rb,'hidden');L(g,sx,y+rb,sx+sw,y+rb,'hidden');ctr(g,sx-3,y,sx+sw+3,y);});
  dim(g,sx,yb,sx+sw,yb,10,'10');
  datum(g,sx+sw,yt+25*k,'A','right',3);
  return svg;
},
questions:[
 {q:'Die Masse 20, 40, 12 und 26 stehen in einem rechteckigen Rahmen. Was bedeutet das?',opts:[
  'Es sind Prüfmasse. Die Kontrolle muss sie besonders genau messen.',
  'Es sind theoretisch exakte Masse. Sie legen die ideale Lage fest.',
  'Es sind Hilfsmasse. Sie dienen nur zur Information für die Werkstatt.',
  'Es sind Rohmasse. Sie gelten für das Teil vor der Bearbeitung.'
 ],a:1,
  why:'Masse im Rahmen sind theoretisch exakte Masse, abgekürzt TED. Sie bestimmen den idealen Ort der Bohrungsachse. An diesem Ort sitzt die Toleranzzone. Hilfsmasse stehen dagegen in runden Klammern.'},
 {q:'Gilt für das Mass 40 im Rahmen die Allgemeintoleranz ISO 2768-m?',opts:[
  'Ja. Es gilt ±0,3 wie für jedes Mass ohne Toleranzangabe.',
  'Nein. Es ist exakt. Die Abweichung begrenzt die Position ⌀0,1.',
  'Ja. Es gilt aber nur die halbe Allgemeintoleranz, also ±0,15.',
  'Nein. Für Masse im Rahmen gilt immer die Passungstoleranz H7.'
 ],a:1,
  why:'Theoretisch exakte Masse dürfen nicht toleriert werden. Auch die Allgemeintoleranz gilt nicht. Die zulässige Abweichung steht allein im Toleranzrahmen: Die Ist-Achse muss im Zylinder ⌀0,1 um den idealen Ort liegen.'},
 {q:'Im Rahmen steht «A B C». Warum ist die Fläche A der erste Bezug?',opts:[
  'Weil A im Alphabet zuerst kommt und darum immer primär ist.',
  'Weil die Platte beim Prüfen mit der grossen Fläche A aufliegt.',
  'Weil A die kleinste Fläche ist und am genauesten gefertigt wird.',
  'Die Reihenfolge ist frei wählbar und hat beim Prüfen keine Wirkung.'
 ],a:1,
  why:'Der erste Bezug richtet das Teil am stärksten aus. Die grosse Auflagefläche A legt fest, in welche Richtung die Zylinderzonen stehen: senkrecht zu A. Die Kanten B und C legen danach die Lage in der Ebene fest. Der Normen-Auszug sagt das in der Anmerkung zur Bohrlehre ebenfalls.'}
]});

/* 11 Eintragen: Zapfenplatte */
tasks.push({id:'t11',type:'Toleranzen eintragen',title:'Zapfenplatte',
text:'Funktion: Auf dem Zapfen ⌀16 h6 sitzt ein Zahnrad. Die Achse des Zapfens muss senkrecht auf der Auflagefläche A stehen. Die Achse muss in einem Zylinder mit Durchmesser 0,01 liegen. Wähle Symbol, Zonenform, Wert und Bezug.',
entry:{feature:'Achse des Zapfens ⌀16 h6', correct:{sym:'rechtwinkligkeit',val:0.01,dat:'A',dia:true}},
draw(){
  const {svg,g}=sheet({title:'Zapfenplatte',subtitle:'Zwischenrad',material:'C45E/1.1191',partno:'LW 111 090',ra:'3,2'});
  const x0=60,yb=82,pt=yb-12,px=x0+30;
  g.appendChild(E('rect',{x:x0,y:pt,width:60,height:12,class:'thick'}));
  P(g,[[px-8,pt],[px-8,pt-29],[px-7,pt-30],[px+7,pt-30],[px+8,pt-29],[px+8,pt]]);
  L(g,px-8,pt-29,px+8,pt-29,'thick');
  ctr(g,px,pt-35,px,yb+4);
  dim(g,px-8,pt-29,px+8,pt-29,-11,'⌀16 h6',{dx:-16,arrowsOut:1});
  dim(g,px+8,pt-30,x0+60,pt,12,'30');
  dim(g,x0+60,pt,x0+60,yb,20,'12');
  datum(g,x0+10,yb,'A','down',4);
  // Draufsicht
  const ty=104;
  g.appendChild(E('rect',{x:x0,y:ty,width:60,height:40,class:'thick'}));
  C(g,px,ty+20,8);C(g,px,ty+20,7);
  ctr(g,px-12,ty+20,px+12,ty+20);ctr(g,px,ty+8,px,ty+32);
  dim(g,x0,ty+40,x0+60,ty+40,9,'60');
  dim(g,x0,ty,x0,ty+40,-9,'40');
  const pv=E('g');g.appendChild(pv);
  svg._pv=pv;svg._anchor={fx:px+22,fy:pt-43.5,pts:[[px+8,pt-40]]};
  return svg;
},
extraQ:{q:'Woran erkennt man in der Zeichnung, dass die Achse toleriert ist und nicht die Mantelfläche?',opts:[
  'Der Pfeil steht in der Verlängerung der Masslinie ⌀16 h6.',
  'Der Rahmen steht rechts vom Zapfen, auf Höhe der Achse.',
  'Im Rahmen steht der Bezug A, und A ist immer eine Achse.',
  'Der Pfeil zeigt von oben senkrecht auf die Mantellinie.'
 ],a:0,
  why:'Die Lage des Pfeils entscheidet. In der Verlängerung der Masslinie: Achse oder Mittelebene. Direkt auf der Kontur, deutlich neben der Masslinie: Fläche oder Mantellinie.'},
explain:'Rechtwinkligkeit ist eine Richtungstoleranz. Toleriert ist die Achse. Darum ist die Zone ein Zylinder und vor dem Wert steht ⌀. Der Zylinder ⌀0,01 steht senkrecht auf der Bezugsebene A. So zeigt es Tabelle 186/1 im Normen-Auszug.'
});

/* 12 Eintragen: Bundbolzen */
tasks.push({id:'t12',type:'Toleranzen eintragen',title:'Bundbolzen',
text:'Funktion: An der rechten Planfläche des Bundes liegt ein Lager an. Die Planfläche muss zwischen zwei parallelen Ebenen im Abstand 0,08 liegen. Die Ebenen stehen senkrecht zur Bezugsachse A. Wähle Symbol, Zonenform, Wert und Bezug.',
entry:{feature:'Planfläche des Bundes', correct:{sym:'rechtwinkligkeit',val:0.08,dat:'A',dia:false}},
draw(){
  const {svg,g}=sheet({title:'Bundbolzen',subtitle:'Lagerung',material:'C45E/1.1191',partno:'LW 112 101',ra:'3,2'});
  const cy=82,x0=70;
  const xs=shaft(g,x0,cy,[[16,50,1,0],[36,10,1,1]]);const xe=xs[2];
  ctr(g,x0-6,cy,xe+6,cy);
  dim(g,x0+1,cy-8,x0+1,cy+8,-13,'⌀16 h6');
  datum(g,x0-12,cy+8,'A','down',5);
  dim(g,xe-1,cy-18,xe-1,cy+18,12,'⌀36');
  dim(g,x0,cy+18,xs[1],cy+18,12,'50');dim(g,xs[1],cy+18,xe,cy+18,12,'10',{arrowsOut:1,dx:12});
  surf(g,x0+28,cy-8,'0,8');
  L(g,xe,cy-17,xe,cy-34);
  const pv=E('g');g.appendChild(pv);
  svg._pv=pv;svg._anchor={fx:xe+14,fy:cy-33.5,pts:[[xe,cy-30]]};
  return svg;
},
explain:'Rechtwinkligkeit ist eine Richtungstoleranz. Toleriert ist eine Fläche, darum steht kein ⌀ vor dem Wert. Die Zone liegt zwischen zwei parallelen Ebenen im Abstand 0,08. Die Ebenen stehen senkrecht zur Bezugsachse A. Der Pfeil zeigt auf die Masshilfslinie der Planfläche. Hinweis: Eine verwandte Angabe ist Planlauf 0,08 A. Dort misst man beim Drehen um A.'
});

/* 13 Fehler finden: Führungsschiene */
tasks.push({id:'t13',type:'Fehler finden',title:'Führungsschiene',
text:'Zwei der vier Toleranzrahmen sind falsch. Achte auf die Zonenform und auf die Bezugsbuchstaben. Klicke die falschen Rahmen an.',
errors:['e1','e2'],
draw(){
  const {svg,g}=sheet({title:'Führungsschiene',subtitle:'Lineareinheit',material:'16MnCr5/1.7131',partno:'LW 113 115',ra:'3,2'});
  // Massstab 0,75 (13.12.): Schiene kürzer gezeichnet, Rahmen 3 über dem Teil. So wird die Schrift am Handy grösser.
  const k=0.75,x0=60,yt=58,yb=yt+12*k,gt=yt-10*k,u=(v)=>x0+v*k,ro=4.5*k;
  P(g,[[x0,yb],[x0,yt],[u(30),yt],[u(30),gt],[u(130),gt],[u(130),yt],[u(160),yt],[u(160),yb],[x0,yb]]);
  [u(15),u(145)].forEach(xx=>{L(g,xx-ro,yt,xx-ro,yb,'hidden');L(g,xx+ro,yt,xx+ro,yb,'hidden');ctr(g,xx,yt-3,xx,yb+3);});
  dim(g,u(160),yt,u(160),yb,8,'12');
  dim(g,u(130),gt,u(160),yb,u(160)-u(130)+15,'22');
  datum(g,u(40),yb,'A','down',4);
  surf(g,u(60),gt,'0,8');
  const mk=mkf(g);
  mk('k1',u(108),24,'parallelitaet','0,01/100',['A'],[[u(108)-6,27.5],[u(108)-6,gt]]);
  mk('e1',u(31)+3,24,'ebenheit','⌀0,02',[],[[u(25),27.5],[u(25),yt]]);
  // Rahmen 3: Pfeil waagrecht auf die linke Stirnfläche, Rahmen darüber
  mk('e2',x0-9,38,'rechtwinkligkeit','0,05',['C'],[[x0-13,41.5],[x0-13,yt+5],[x0,yt+5]]);
  mk('k2',u(106),yb+8,'ebenheit','0,02',[],[[u(106)-6,yb+11.5],[u(106)-6,yb]]);
  // Draufsicht
  const ty=yb+24,th=30*k;
  g.appendChild(E('rect',{x:x0,y:ty,width:160*k,height:th,class:'thick'}));
  L(g,u(30),ty,u(30),ty+th,'thick');L(g,u(130),ty,u(130),ty+th,'thick');
  [u(15),u(145)].forEach(xx=>{C(g,xx,ty+th/2,ro);ctr(g,xx,ty+th/2-6,xx,ty+th/2+6);});
  ctr(g,x0-4,ty+th/2,u(164),ty+th/2);
  dim(g,x0,ty,u(160),ty,-7,'160');
  dim(g,x0,ty+th,u(30),ty+th,7,'30');dim(g,u(30),ty+th,u(130),ty+th,7,'100');
  dim(g,x0,ty,x0,ty+th,-8,'30');
  T(g,u(160)+4,ty-2,'2× ⌀9');leader(g,[[u(160)+4,ty-1],[u(145)+ro*0.8,ty+th/2-ro*0.6]]);
  return svg;
},
explainMap:{
 e1:'Falsch. Toleriert ist eine ebene Fläche. Die Zone der Ebenheit liegt zwischen zwei parallelen Ebenen. Ein ⌀ vor dem Wert ist nur erlaubt, wenn die Zone ein Zylinder oder Kreis ist, also bei Achsen und Punkten. Richtig wäre: Ebenheit 0,02.',
 e2:'Falsch. Im Rahmen steht der Bezug C. In der Zeichnung gibt es aber nur den Bezug A. Ein Bezugsbuchstabe im Rahmen muss immer an einem Bezugselement eingetragen sein. Richtig wäre: Rechtwinkligkeit 0,05 A.',
 k1:'Richtig. Die Angabe 0,01/100 ist eine einschränkende Festlegung. Die Toleranz 0,01 gilt auf jeder beliebigen Länge von 100 mm der Führungsfläche. So steht es in Fig. 201/1 im Normen-Auszug.',
 k2:'Richtig. Auch ein Bezugselement darf eine Formtoleranz haben. Das ist sogar sinnvoll: Eine ebene Auflage ergibt einen guten Bezug. Ebenheit braucht keinen Bezug.'}
});

/* 14 Toleranzzone: Position rechnen */
tasks.push({id:'t14',type:'Toleranzzone',title:'Stiftplatte – Position prüfen',
text:'Die drei Bohrungen ⌀8 H7 haben die Positionstoleranz ⌀0,1. Die Messmaschine liefert für jede Bohrung die Abweichung Δx und Δy vom idealen Ort. Unten siehst du die Toleranzzone stark vergrössert.',
draw(){
  const {svg,g}=sheet({title:'Stiftplatte',subtitle:'Vorrichtung',material:'C45E/1.1191',partno:'LW 114 120',ra:'3,2'});
  // Massstab 0,85 (13.12.): Platte kleiner gezeichnet, damit die Schrift am Handy grösser wird. Masszahlen unverändert.
  const k=0.85,x0=60,yt=50,yb=yt+40*k,u=(v)=>x0+v*k;const hx=[u(20),u(50),u(80)],hy=yb-20*k,rb=4*k;
  g.appendChild(E('rect',{x:x0,y:yt,width:100*k,height:40*k,class:'thick'}));
  ctr(g,u(12),hy,u(88),hy);hx.forEach(x=>{C(g,x,hy,rb);ctr(g,x,hy-6,x,hy+6);});
  dim(g,x0,yb,hx[0],yb,10,'20',{ted:1});dim(g,hx[0],yb,hx[1],yb,10,'30',{ted:1});dim(g,hx[1],yb,hx[2],yb,10,'30',{ted:1});
  dim(g,x0,hy,x0,yb,-10,'20',{ted:1});
  dim(g,x0,yb,u(100),yb,20,'100');
  dim(g,u(100),yt,u(100),yb,9,'40');
  datum(g,u(92),yb,'B','down',3);
  datum(g,x0,yt+4,'C','left',5);
  T(g,hx[1]+6,28.5,'3× ⌀8 H7');
  tol(g,hx[1]+6,30,'position','⌀0,1',['A','B','C'],[[hx[1]+0.5,33.5],[hx[1]+rb*0.22,hy-rb*0.97]]);
  const sx=u(100)+18,sw=8*k;
  g.appendChild(E('rect',{x:sx,y:yt,width:sw,height:40*k,class:'thick'}));
  L(g,sx,hy-rb,sx+sw,hy-rb,'hidden');L(g,sx,hy+rb,sx+sw,hy+rb,'hidden');ctr(g,sx-3,hy,sx+sw+3,hy);
  dim(g,sx,yb,sx+sw,yb,10,'8');
  datum(g,sx+sw,yt+7,'A','right',3);
  return svg;
},
zone(){
  // In Blatt-Massen gezeichnet (data-mm), drei Spalten unter der Zeichnung (13.12., Handy).
  const s=E('svg',{viewBox:'0 0 297 64','data-mm':'1'});const g=E('g');s.appendChild(g);
  const pts=[{n:'Bohrung 1',dx:0.03,dy:0.04},{n:'Bohrung 2',dx:0.04,dy:-0.04},{n:'Bohrung 3',dx:-0.05,dy:0}];
  const R=15,f=n=>(n>0?'+':'')+n.toFixed(2).replace('.',',').replace('-','−');
  pts.forEach((p,i)=>{
    const cx=74+i*50,cy=40;
    T(g,cx-21,5,p.n,{'font-size':'3.5','font-family':'Barlow','font-weight':'600'});
    T(g,cx-21,10.5,'Δx = '+f(p.dx),{'font-size':'3.4','font-family':'Barlow'});
    T(g,cx-21,16,'Δy = '+f(p.dy),{'font-size':'3.4','font-family':'Barlow'});
    g.appendChild(E('circle',{cx,cy,r:R,class:'thin','stroke-dasharray':'2 1'}));
    ctr(g,cx-18,cy,cx+18,cy);ctr(g,cx,cy-18,cx,cy+18);
    const px=cx+p.dx/0.05*R,py=cy-p.dy/0.05*R;
    L(g,px,cy,px,py,'thin',{'stroke-dasharray':'1 1'});L(g,cx,py,px,py,'thin',{'stroke-dasharray':'1 1'});
    g.appendChild(E('circle',{cx:px,cy:py,r:1.3,fill:'#0b5fa5'}));
    T(g,cx-R*0.72-10,cy-R*0.72-1,'⌀0,1',{'font-size':'3.5'});
  });
  return s;
},
questions:[
 {q:'Wie gross ist bei Bohrung 1 der Abstand e der Ist-Achse vom idealen Ort? Gib den Wert in mm ein.',num:true,a:0.05,
  why:'Formel: e = √(Δx² + Δy²). Dabei ist e der Abstand der Ist-Achse vom idealen Ort in mm. Δx und Δy sind die gemessenen Abweichungen in mm. Rechnung: e = √(0,03² + 0,04²) = √0,0025 = 0,05 mm.'},
 {q:'Welche Bohrungen sind in Ordnung?',multi:true,opts:['Bohrung 1','Bohrung 2','Bohrung 3'],a:[0,2],
  why:'Die Zone hat den Durchmesser 0,1. Der Abstand e darf also höchstens 0,05 mm sein. Bohrung 1: e = 0,05 mm, das ist genau die Grenze und erlaubt. Bohrung 2: e = √(0,04² + 0,04²) = 0,057 mm, das ist zu gross. Bohrung 3: e = 0,05 mm, erlaubt.'},
 {q:'Bei Bohrung 2 sind Δx und Δy beide kleiner als 0,05. Warum ist sie trotzdem Ausschuss?',opts:[
  'Die Zone ist ein Kreis. Es zählt der Abstand e, nicht Δx und Δy.',
  'Weil Δy negativ ist und negative Abweichungen nicht erlaubt sind.',
  'Weil die Messmaschine bei Bohrungen immer etwas zu klein misst.',
  'Weil die Summe Δx + Δy zusammen grösser als die Toleranz 0,05 ist.'
 ],a:0,
  why:'Das ⌀ vor dem Wert macht die Zone rund. In den Ecken eines gedachten Quadrats ±0,05 liegt man schon ausserhalb des Kreises. Darum muss man immer den Abstand e rechnen.'}
]});

