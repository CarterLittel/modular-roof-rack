const fs=require('fs');
const D=Math.PI/180;
let s=[];
const W=1600,H=1000;
const C={ink:'#1f2933',link:'#3d5a80',linkL:'#98c1d9',ok:'#2a9d8f',no:'#d1495b',bone:'#f4ead5',boneS:'#8a7a5c',mut:'#6b7785'};
function txt(x,y,t,o={}){s.push(`<text x="${x}" y="${y}" font-size="${o.size||18}" font-weight="${o.w||400}" fill="${o.fill||C.ink}" text-anchor="${o.a||'middle'}" font-family="Helvetica,Arial,sans-serif">${t}</text>`)}
// chain from list of joint points
function chain(pts,col=C.link){
  for(let i=0;i<pts.length-1;i++){const [x1,y1]=pts[i],[x2,y2]=pts[i+1];const a=Math.atan2(y2-y1,x2-x1)/D;const L=Math.hypot(x2-x1,y2-y1);
    s.push(`<g transform="translate(${x1},${y1}) rotate(${a})"><rect x="-6" y="-13" width="${L+12}" height="26" rx="7" fill="${C.linkL}" stroke="${col}" stroke-width="2.5"/><rect x="4" y="-13" width="${L-8}" height="6" fill="${col}" opacity=".55"/></g>`);}
  pts.forEach(([x,y])=>s.push(`<circle cx="${x}" cy="${y}" r="4.5" fill="${col}"/>`));
}
function walk(x,y,a0,L,turns){const p=[[x,y]];let a=a0;for(const t of turns){x+=L*Math.cos(a*D);y+=L*Math.sin(a*D);p.push([x,y]);a+=t;}return p;}
function dial(cx,cy,r,okFrom,okTo,blkLabel,okLabel,heading=0){
  // heading 0 = pointing right; ok wedge spans angles (deg, screen, clockwise positive)
  s.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f6f7f9" stroke="#d5dae0"/>`);
  const arc=(a1,a2,fill,op)=>{const x1=cx+r*Math.cos(a1*D),y1=cy+r*Math.sin(a1*D),x2=cx+r*Math.cos(a2*D),y2=cy+r*Math.sin(a2*D);const lg=Math.abs(a2-a1)>180?1:0;const sw=a2>a1?1:0;s.push(`<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${lg} ${sw} ${x2},${y2} Z" fill="${fill}" opacity="${op}"/>`)};
  arc(okFrom.a1,okFrom.a2,C.no,.85); arc(okTo.a1,okTo.a2,C.ok,.8);
  s.push(`<line x1="${cx}" y1="${cy}" x2="${cx+r*Math.cos(heading*D)}" y2="${cy+r*Math.sin(heading*D)}" stroke="${C.ink}" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${cx}" cy="${cy}" r="4" fill="${C.ink}"/>`);
}
s.push(`<rect width="${W}" height="${H}" fill="#ffffff"/>`);
txt(W/2,52,'Bends a lot one way, locks the other: the link chain works like a spine',{size:32,w:700});
txt(W/2,86,'Backward bend is blocked almost immediately. Forward bend is free over a wide range.',{size:19,fill:C.mut});
// column headers
txt(470,140,'BACKWARD (concave)',{size:22,w:700,fill:C.no});
txt(1130,140,'FORWARD (convex)',{size:22,w:700,fill:C.ok});
s.push(`<line x1="800" y1="120" x2="800" y2="960" stroke="#e3e7eb" stroke-width="2"/>`);
s.push(`<line x1="40" y1="535" x2="1560" y2="535" stroke="#e3e7eb" stroke-width="2"/>`);
// row labels
s.push(`<text transform="translate(58,350) rotate(-90)" font-size="22" font-weight="700" fill="${C.link}" text-anchor="middle" font-family="Helvetica,Arial">LINK CHAIN (Wings v5)</text>`);
s.push(`<text transform="translate(58,750) rotate(-90)" font-size="22" font-weight="700" fill="${C.boneS}" text-anchor="middle" font-family="Helvetica,Arial">HUMAN SPINE</text>`);

// ---- Chain backward: flat chain, ghost attempted upward curl crossed out
const L=62;
{ // ghost
  const turnsG=[ -12,-12,-12,-12,-12];
  const right=walk(470,330,0,L,[-14,-14,-14]); const left=walk(470,330,180,L,[14,14,14]);
  const g=[...left.reverse(),...right.slice(1)];
  s.push(`<polyline points="${g.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${C.no}" stroke-width="3" stroke-dasharray="8 7" opacity=".7"/>`);
  txt(470,215,'✕  ends-up bend blocked',{size:18,fill:C.no,w:700});
  const R=walk(470,330,0,L,[0,0,0]),Lf=walk(470,330,180,L,[0,0,0]);
  chain([...Lf.reverse(),...R.slice(1)]);
  // load arrows on top (flat platform)
  for(const x of [330,410,530,610]) s.push(`<path d="M${x},262 l0,34 m-7,-10 l7,10 l7,-10" stroke="${C.mut}" stroke-width="2.5" fill="none"/>`);
  txt(470,390,'Plates butt together and the strap pulls them closed,',{size:17,fill:C.mut});
  txt(470,412,'so it stays flat and rigid: a board for skis or cargo.',{size:17,fill:C.mut});
  {const dx=650,dy=478,r=48;s.push(`<circle cx="${dx}" cy="${dy}" r="${r}" fill="#f6f7f9" stroke="#d5dae0"/>`);
  s.push(`<path d="M${dx},${dy} L${dx+r*Math.cos(-1*D)},${dy+r*Math.sin(-1*D)} A${r},${r} 0 0 0 ${dx-r},${dy} Z" fill="${C.no}" opacity=".15"/>`);
  txt(dx,dy-14,'blocked',{size:13,fill:C.no});
  s.push(`<line x1="${dx}" y1="${dy}" x2="${dx+r*Math.cos(-1*D)}" y2="${dy+r*Math.sin(-1*D)}" stroke="${C.no}" stroke-width="5"/>`);
  s.push(`<line x1="${dx}" y1="${dy}" x2="${dx+r}" y2="${dy}" stroke="${C.ink}" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${dx}" cy="${dy}" r="4" fill="${C.ink}"/>`);}
  txt(590,482,'about 1° per joint',{size:20,w:700,a:'end',fill:C.no});
  txt(590,506,'(closed pitch, strap tight)',{size:15,a:'end',fill:C.mut});
}
// ---- Chain forward: wraps over a hull
{
  const cx=1130,top=225;
  s.push(`<path d="M${cx-250},420 Q${cx-235},${top+22} ${cx},${top+20} Q${cx+235},${top+22} ${cx+250},420 Z" fill="#ffd8a8" stroke="#e8a35b" stroke-width="2"/>`);
  txt(cx,385,'kayak / surfboard',{size:16,fill:'#b56a1f'});
  const t=[18,22,26,28];
  const R=walk(cx+L/2,top,0,L,t), Lf=walk(cx-L/2,top,180,L,t.map(v=>-v));
  chain([...Lf.reverse(),...R]);
  txt(cx,450,'Each joint opens freely to wrap curved items.',{size:17,fill:C.mut});
  // dial forward
  const dx=1440,dy=478,r=48;
  s.push(`<circle cx="${dx}" cy="${dy}" r="${r}" fill="#f6f7f9" stroke="#d5dae0"/>`);
  const wedge=(a2,op)=>{const x2=dx+r*Math.cos(a2*D),y2=dy+r*Math.sin(a2*D);s.push(`<path d="M${dx},${dy} L${dx+r},${dy} A${r},${r} 0 0 1 ${x2},${y2} Z" fill="${C.ok}" opacity="${op}"/>`)};
  wedge(117,.35); wedge(78,.85);
  s.push(`<line x1="${dx}" y1="${dy}" x2="${dx+r}" y2="${dy}" stroke="${C.ink}" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${dx}" cy="${dy}" r="4" fill="${C.ink}"/>`);
  txt(1370,482,'up to ~78° per joint',{size:20,w:700,a:'end',fill:C.ok});
  txt(1370,506,'(~117° fold stop when extended)',{size:15,a:'end',fill:C.mut});
}

// ---- Spine figures (side view, facing right)
function figure(px,py,total,label){
  const N=17,seg=11;
  // legs
  s.push(`<path d="M${px},${py} L${px+6},${py+70} L${px+2},${py+140} l24,0" stroke="${C.boneS}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  // pelvis
  s.push(`<ellipse cx="${px}" cy="${py}" rx="22" ry="15" fill="${C.bone}" stroke="${C.boneS}" stroke-width="2.5"/>`);
  let x=px,y=py-12,a=-90;const step=total/N;const pts=[];
  for(let i=0;i<N;i++){a+=step; const nx=x+seg*Math.cos(a*D),ny=y+seg*Math.sin(a*D);pts.push([x,y,nx,ny,a]);x=nx;y=ny;}
  // ribs
  const ribs=pts.slice(4,13);
  ribs.forEach(([x1,y1,x2,y2,aa])=>{const n=(aa+90)*D;s.push(`<path d="M${x1},${y1} q${32*Math.cos(n)},${32*Math.sin(n)} ${8*Math.cos(aa*D)+36*Math.cos(n)},${8*Math.sin(aa*D)+36*Math.sin(n)}" stroke="${C.boneS}" stroke-width="2" fill="none" opacity=".6"/>`)});
  pts.forEach(([x1,y1,x2,y2,aa])=>{s.push(`<g transform="translate(${(x1+x2)/2},${(y1+y2)/2}) rotate(${aa})"><rect x="-6" y="-9" width="12" height="18" rx="4" fill="${C.bone}" stroke="${C.boneS}" stroke-width="2"/></g>`)});
  // shoulder & arm (hangs down)
  const sh=pts[3+9]; const sx=sh[2],sy=sh[3];
  s.push(`<path d="M${sx},${sy} l${4},${55} l${6},${50}" stroke="${C.boneS}" stroke-width="7" fill="none" stroke-linecap="round"/>`);
  // neck + skull
  const hx=x+28*Math.cos(a*D),hy=y+28*Math.sin(a*D);
  s.push(`<circle cx="${hx}" cy="${hy}" r="25" fill="${C.bone}" stroke="${C.boneS}" stroke-width="2.5"/>`);
  const fa=(a+90)*D; s.push(`<circle cx="${hx+11*Math.cos(fa)+4*Math.cos(a*D)}" cy="${hy+11*Math.sin(fa)+4*Math.sin(a*D)}" r="4" fill="${C.boneS}"/>`);
  // upright ghost
  s.push(`<line x1="${px}" y1="${py-12}" x2="${px}" y2="${py-235}" stroke="${C.mut}" stroke-width="1.5" stroke-dasharray="6 6"/>`);
}
figure(400,805,-30);
figure(1060,805,95);
// spine dials
{
  const r=52;
  let dx=650,dy=720; s.push(`<circle cx="${dx}" cy="${dy}" r="${r}" fill="#f6f7f9" stroke="#d5dae0"/>`);
  // heading up (-90), backward = toward -x
  const x2=dx+r*Math.cos(-120*D),y2=dy+r*Math.sin(-120*D);
  s.push(`<path d="M${dx},${dy} L${dx},${dy-r} A${r},${r} 0 0 0 ${x2},${y2} Z" fill="${C.no}" opacity=".85"/>`);
  s.push(`<line x1="${dx}" y1="${dy}" x2="${dx}" y2="${dy-r}" stroke="${C.ink}" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${dx}" cy="${dy}" r="4" fill="${C.ink}"/>`);
  txt(650,805,'~25–30° backward',{size:20,w:700,fill:C.no});
  txt(650,828,'facet joints and spinous',{size:15,fill:C.mut});
  txt(650,846,'processes jam together',{size:15,fill:C.mut});
  dx=1440;dy=720; s.push(`<circle cx="${dx}" cy="${dy}" r="${r}" fill="#f6f7f9" stroke="#d5dae0"/>`);
  const x3=dx+r*Math.cos(0*D),y3=dy+r*Math.sin(0*D);
  s.push(`<path d="M${dx},${dy} L${dx},${dy-r} A${r},${r} 0 0 1 ${x3+0.01},${y3} Z" fill="${C.ok}" opacity=".85"/>`);
  s.push(`<line x1="${dx}" y1="${dy}" x2="${dx}" y2="${dy-r}" stroke="${C.ink}" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${dx}" cy="${dy}" r="4" fill="${C.ink}"/>`);
  txt(1440,805,'~90° forward',{size:20,w:700,fill:C.ok});
  txt(1440,828,'discs compress at the front,',{size:15,fill:C.mut});
  txt(1440,846,'vertebrae fan open at the back',{size:15,fill:C.mut});
}
txt(W/2,975,'Link values: Wings v5 keyed (v4 body) collision sweeps. Backward lock loosens to ~6° at 50 mm pitch if the strap is slack. Spine values are typical whole-trunk ranges, rounded. Not to scale.',{size:14,fill:C.mut});
fs.writeFileSync('out.html',`<!DOCTYPE html><html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${s.join('\n')}</svg></body></html>`);
fs.writeFileSync('out.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s.join('\n')}</svg>`);
