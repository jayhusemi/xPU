// Small textbook illustrations, expressed in the same coordinate system.
export function figure(index) {
  const ink = 'var(--green)', orange = 'var(--rust)';
  const text = (x,y,s,color=ink,size=15) =>
    `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="middle" dominant-baseline="central">${s}</text>`;
  const path = (d,color=ink,arrow=false) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.5" ${arrow?'marker-end="url(#tip)"':''}/>`;
  const line = (x,y,a,b) => path(`M${x} ${y}L${a} ${b}`);
  const arrow = d => path(d,orange,true);
  const box = (x,y,w,h,active=false,r=5) =>
    `<rect x="${x-w/2}" y="${y-h/2+3}" width="${w}" height="${h}" rx="${r}" fill="${ink}"/>
    <rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="${r}" fill="${active?'var(--mint)':'var(--paper)'}" stroke="${ink}" stroke-width="1.6"/>`;
  const node = (x,y,s,on) => box(x,y,34,34,on,17) + text(x,y,s);
  const row = (a,y,lit=[],label=false,step=44) => a.map((n,i)=>{
    const x=160+(i-(a.length-1)/2)*step;
    return box(x,y,step-4,39,lit.includes(i)) + text(x,y,n,ink,17)
      + (label ? text(x,y-36,i,'var(--muted)',12) : '');
  }).join('');
  const tree = (a,lit) =>
    path('M65 81L160 25L255 81M24 135L65 81L106 135M214 135L255 81L296 135')
    + [[160,25],[65,81],[255,81],[24,135],[106,135],[214,135],[296,135]]
      .map(([x,y],i)=>node(x,y,a[i],lit.includes(i))).join('');
  const bars = (spans,active) => spans.map(([a,b],i)=>{
    const y=20+i*34;
    return box((a+b)/2,y,b-a,20,active.includes(i));
  }).join('');
  const card = (x,y,s,on=false,w=112) => box(x,y,w,38,on)+text(x,y,s,ink,14);
  const pair = (a,b,s) => card(70,90,a)+card(250,90,b,true)
    + arrow('M134 90h49') + text(160,40,s,orange,14);
  const diagrams = [
    () => row([4,7,4,9],61,[0,2],true,58)
      + arrow('M73 90Q73 117 108 125') + arrow('M189 90Q189 104 162 114')
      + text(177,132,'count[4] = 2',orange,16),
    () => row([...'sliding'],76,[1,2,3,4],false,40)
      + path('M57 46V34H223V46',orange) + arrow('M82 115H245') + text(140,17,'window',orange,13),
    () => [4,8,2].map((v,i)=>box(45+96*i,80,54,42,i===0)+text(45+96*i,80,v)
      + arrow(`M${78+96*i} 80h${i===2?26:28}`)).join('')
      + text(45,36,'head',orange,13)+text(288,115,'null',orange,13),
    () => [2,8,4].map((x,i)=>box(66,43+i*34,65,30,!i)+text(66,43+i*34,x)).join('')
      + arrow('M102 43h28') + rowRight() + text(66,148,'LIFO',orange,13)+text(222,148,'FIFO',orange,13),
    () => row([2,4,6,8,9,11,13],82,[3],true,41) + arrow('M160 136V111')+text(160,149,'mid',orange,13),
    () => tree([8,3,10,1,6,9,14],[0,1,4]),
    () => tree([2,4,6,9,5,8,7],[0]),
    () => path('M49 83L137 28L252 48L271 130L137 120L49 83M137 28V120L252 48')
      + [[49,83],[137,28],[137,120],[252,48],[271,130]].map(([x,y],i)=>node(x,y,'ABCDE'[i],i<3)).join(''),
    () => tree(['∅','0','1','00','01','10','11'],[0,1,4]),
    () => row([1,1,2,3,5,8],90,[3,4],true,46)
      + arrow('M183 120Q229 166 272 120') + arrow('M229 60Q252 14 275 60'),
    () => bars([[20,292],[55,113],[122,197],[206,275]],[1,2,3]),
    () => row([1,0,1,0],37,[0,2]) + row([0,0,1,0],80,[2])
      + row([1,0,0,0],130,[0]) + text(45,80,'^',orange,23)+line(62,105,257,105),
    () => row([1,0,0,0,1],60,[0,4])+text(160,120,'5 bits · 32 patterns',orange),
    () => card(160,32,'Seat',true,186)+card(160,75,'− taken : bool',false,186)
      +card(160,118,'+ reserve()',false,186),
    () => card(65,80,'Router',true)+[30,80,130].map((y,i)=>arrow(`M128 80L197 ${y}`)
      +card(258,y,`Node ${i+1}`,false,106)).join(''),
    () => row([17,18,19],80,[1],false,72)+text(160,27,'boundary',orange,14)
      +arrow('M160 39v15')+text(160,135,'age ≥ 18',orange),
    () => pair('owner','object','unique_ptr'),
    () => pair('Label','Badge','runtime dispatch'),
    () => card(66,80,'Project',true)+[32,80,128].map((y,i)=>line(122,80,200,y)
      +card(254,y,`Ticket ${i+1}`,false,108)).join(''),
    () => card(68,42,'Worker A',true)+card(68,122,'Worker B')+card(248,82,'Mutex',true)
      +arrow('M128 42L187 72')+path('M128 122L166 95M159 89L173 101',orange),
  ];
  function rowRight() {
    return [4,8,2].map((n,i)=>box(174+i*45,80,40,39,i===0)+text(174+i*45,80,n)).join('')+arrow('M149 80h-27');
  }
  return `<svg class="diagram" viewBox="0 0 320 165" aria-hidden="true">
    <defs><marker id="tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1L7 4L1 7" fill="none" stroke="${orange}" stroke-width="1.4"/></marker></defs>
    ${diagrams[index]()}</svg>`;
}
