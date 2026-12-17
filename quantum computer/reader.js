const $ = id => document.getElementById(id);
const {topics,products,refs,primer,comparison,glossary,routes,edition,scope,media} = book;
const keys = Object.keys(topics);
const pad = n => String(n).padStart(2,'0');
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link = (id,label) => `<a href="#${id}">${esc(label)}</a>`;
const external = (url,s) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(s)} ↗</a>`;
const label = p => `${p.vendor} · ${p.product}`;
const pic = (k,alt) => `<img class="plate" src="data:image/png;base64,${media[k].pic}" alt="${esc(alt)}">`;
const heading = (tag,h) => `<div class="tag">${esc(tag)}</div><h1>${esc(h)}</h1>`;
const paragraphs = rows => rows.map(([h,p])=>`<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join('');
const cite = ids => `<footer><div class="tag">Further reading</div>${ids.map(n=>`<p>${n} · ${external(refs[n-1][1],refs[n-1][0])}</p>`).join('')}</footer>`;
const items = [
  ['home','How to use this book','Start here'],
  ...primer.map(([h],i)=>['p'+i,h,i===0?'01   Foundations':'']),
  ...keys.map((k,i)=>[k,pad(i+1)+'   '+topics[k].title,i===0?'02   Illustrated labs':'']),
  ['matrix','Technology comparison','03   Compare'],
  ...comparison.map(([h],i)=>['w'+i,h]),
  ['catalog','Product directory','04   Field guide'],
  ['compare','Compare two products'],
  ['terms','Glossary','05   Reference'],
  ['sources','Sources & scope']
];
$('nav').innerHTML = items.map(([id,h,group])=>(group?`<div class="group">${group}</div>`:'')+link(id,h)).join('');
let playing = 0;
let filters = {q:'',tech:'',stage:''};
function home() {
  return `<div class="hero"><img alt="Gold and turquoise waves overlapping" src="data:image/jpeg;base64,${book.cover}">
    <div><div class="tag">Illustrated field guide &nbsp; / &nbsp; ${edition}</div><h1>How Quantum<br>Computers Work</h1>
    <p>From your first bit to the machines behind it</p></div></div>
    <div class="links"><a class="primary" href="#p0">Start reading →</a>${link('p1','Try the circuit lab')}${link('catalog','Browse all '+products.length+' profiles')}</div>
    <h2>Begin with a prediction</h2>
    <p>A detector clicks half the time. Add one more instruction and it never clicks. Where did the other half go? The first two lessons let you test the answer before meeting any hardware.</p>
    ${paragraphs([
      ['No background required','Read the four foundations in order. Then pick any of the 14 illustrated labs. The first three explain why a cold circuit, a charged atom and a neutral atom can run related experiments using very different tools.'],
      ['For a class','Each lab includes a 21-second silent film with captions, a diagram, an adjustable model and a worked answer. The three numbered steps expand on the film in text. Use the teaching plan for a 50-minute lesson.'],
      ['For product research',`${products.length} profiles cover ${new Set(products.map(p=>p.vendor)).size} named developers and project teams. Search by name or compare any pair. Each profile has an exercise and reuses a family-level lab, not a vendor emulator. The directory includes research and historical systems.`],
      ['About this edition',scope]
    ])}
    <p>All teaching media run offline. Only external sources need a connection. The companion PDF contains the readings, diagrams, worked examples, directory and sources. The drawings are conceptual, not hardware photographs.</p>`;
}

function circuitLab() {
  return `<div class="lab"><div class="tag">Interactive · two qubits</div><h2>Make a circuit</h2>
    <p>Append a gate or load an example. CX uses A as control. Reset returns to 00.</p>
    <div class="controls">${['HA','XA','ZA','HB','XB','ZB','CX'].map(g=>`<button data-gate="${g}">${g==='CX'?'CX':g[0]+' on '+g[1]}</button>`).join('')}</div>
    <div class="controls"><button id="bell">Bell pair</button><button id="phase">H → Z → H</button><button id="undo">Undo</button><button id="reset">Reset</button></div>
    <p id="sequence"></p><div id="state" aria-live="polite"></div>
    <div class="controls"><button id="sample">Sample 100 shots</button><button id="many">Sample 1,000 shots</button></div><p id="counts" aria-live="polite"></p></div>`;
}
function attachCircuit() {
  let seq=[];
  const outcomes=['00','01','10','11'];
  function draw() {
    $('sequence').textContent='00  →  '+(seq.join('  →  ')||'No gates yet');
    document.querySelectorAll('[data-gate]').forEach(b=>b.disabled=seq.length>=40);
    $('undo').disabled=!seq.length;
    $('state').innerHTML=runCircuit(seq).map((v,i)=>bar(outcomes[i],v*v,`${(100*v*v).toFixed(1)}% · amp ${v.toFixed(3)}`)).join('');
    $('counts').textContent=seq.length>=40?'40-gate limit. Undo or reset to continue.':'';
  }
  document.querySelectorAll('[data-gate]').forEach(b=>b.onclick=()=>{seq.push(b.dataset.gate);draw()});
  $('undo').onclick=()=>{seq.pop();draw()};
  $('reset').onclick=()=>{seq=[];draw()};
  $('bell').onclick=()=>{seq=['HA','CX'];draw()};
  $('phase').onclick=()=>{seq=['HA','ZA','HA'];draw()};
  function sample(n) {
    const prob=runCircuit(seq).map(v=>v*v), counts=[0,0,0,0];
    for(let i=0;i<n;i++){
      let r=Math.random(), j=0;
      while(j<3 && r>=prob[j]) r-=prob[j++];
      counts[j]++;
    }
    $('counts').textContent=outcomes.map((s,i)=>`${s}: ${counts[i]}`).join('  ·  ');
  }
  $('sample').onclick=()=>sample(100);
  $('many').onclick=()=>sample(1000);
  draw();
}
function bar(name,fraction,value) {
  return `<div class="bar"><b>${name}</b><div><i style="width:${Math.max(0,Math.min(100,100*fraction))}%"></i></div><span>${value}</span></div>`;
}
function lab(k) {
  const l=topics[k], [name,min,max,step,val]=l.knob;
  return `<section class="lab"><div class="tag">Model lab / ${esc(l.title)}</div>
    <h2>Predict, then test</h2><p>${esc(l.exercise)}</p>
    <div class="range"><label for="param">${esc(name)}</label><output id="amount" for="param"></output></div>
    <input id="param" type="range" min="${min}" max="${max}" step="${step}" value="${val}">
    <div class="controls"><button id="go">Animate sweep</button><button id="restore">Reset</button></div>
    <div id="values"></div><p class="small" id="units"></p>
    <p>${esc(l.model)}</p><details><summary>Check your prediction</summary><p>${esc(l.answer)}</p></details></section>
    <h3>Watch the illustrated explanation</h3>
    <video controls playsinline preload="none" aria-label="Silent captioned lesson on ${esc(l.title)}" poster="data:image/png;base64,${media[k].pic}" src="data:video/mp4;base64,${media[k].movie}"></video>
    <p class="small">21 seconds · silent with on-screen captions · schematic, not to scale</p>
    <details><summary>Film transcript</summary>${l.steps.map(([s])=>`<p>${esc(s)}</p>`).join('')}</details>`;
}
function attachLab(k) {
  const slider=$('param'), [,min,max,step,def,u]=topics[k].knob;
  const fmt=x=>Number(x.toFixed(4)).toString();
  function update() {
    const x=Number(slider.value), vals=simulate(k,x);
    $('amount').textContent=fmt(x)+u;
    const lo=k==='anneal'?-2:0;
    const hi=({anneal:3,cv:4.5,diamond:2,cat:.4,atom:64})[k]||100;
    $('values').innerHTML=vals.map(([n,v,unit])=>bar(n,(v-lo)/(hi-lo),fmt(v)+unit)).join('');
    $('units').textContent=k==='anneal'?'Costs from −2 to 3. Lowest: '+vals.filter(r=>Math.abs(r[1]-Math.min(...vals.map(q=>q[1])))<1e-9).map(r=>r[0]).join(', '):
      `Bar scale: 0 to ${hi}${vals[0][2]}. `+(k==='atom'?'Read the numbers for small shifts.':'');
  }
  function stop(){cancelAnimationFrame(playing);playing=0;$('go').textContent='Animate sweep'}
  slider.oninput=()=>{stop();update()};
  $('restore').onclick=()=>{stop();slider.value=def;update()};
  $('go').onclick=()=>{
    if(playing){stop();return}
    const start=performance.now();
    $('go').textContent='Pause';
    const tick=now=>{
      const t=Math.min(1,Math.max(0,(now-start)/10000));
      slider.value=min+step*Math.round((max-min)*t/step);
      update();
      if(t===1)stop();else playing=requestAnimationFrame(tick);
    };
    playing=requestAnimationFrame(tick);
  };
  update();
}
function topic(k) {
  const l=topics[k];
  return heading('Illustrated lab   /   '+pad(keys.indexOf(k)+1),l.title)+
    `<p class="lead">${esc(l.question)}</p>${pic(k,l.steps.map(r=>r[0]).join(' '))}
    ${paragraphs(l.steps.map(([h,p],i)=>[`${i+1}. ${h}`,p]))}
    ${paragraphs([['Advantage',l.pro],['Limitation',l.con]])}${lab(k)}
    <h2>Systems in this chapter</h2>`+products.map((p,i)=>p.tech===k?`<p>${link('item'+i,label(p))} · ${p.status}</p>`:'').join('')+cite(l.refs);
}
function profile(i) {
  const p=products[i], l=topics[p.tech];
  return heading(p.vendor,p.product)+`<p>${link(p.tech,l.title)} · ${p.status} · ${p.year}</p>
    <p class="small">${esc(routes[p.status])}</p><p class="lead">${esc(p.what)}</p>`+
    paragraphs([['Strength',p.pro],['Constraint',p.con],['Try it on paper',p.try]])+
    `<p>Source · ${external(p.url,p.source)}</p>
    <div class="links">${link('compare/'+i+'/'+(i===0?1:0),'Compare with another system')}${link('catalog','Back to directory')}</div>
    <h2>Inside the technology</h2><p>The illustration, tutorial, film and simulation below explain a related principle of ${link(p.tech,l.title)}. They do not reproduce this product’s layout, controls or measured performance.</p>
    ${pic(p.tech,l.title+' family diagram')}${paragraphs(l.steps)}${lab(p.tech)}${cite(l.refs)}`;
}
function matrix(){
  return heading('Comparison / hardware and encodings','Which approach fits?')+
    `<p>Choose a task before comparing size. Follow a family name to its lab and primary reading.</p>
    <div class="scroll"><table><thead><tr><th>Technology</th><th>Useful for</th><th>Strength</th><th>Constraint</th></tr></thead><tbody>`+
    keys.map(k=>{const l=topics[k];return `<tr><td>${link(k,l.title)}</td><td>${esc(l.use)}</td><td>${esc(l.pro)}</td><td>${esc(l.con)}</td></tr>`}).join('')+
    '</tbody></table></div>';
}
const options = rows => rows.map(([v,s])=>`<option value="${v}">${esc(s)}</option>`).join('');
function catalog(){
  return heading('Field guide','Product directory')+`<p>Compare developers, hardware families and specific experiments. Dates refer to evidence, not necessarily launch. “n.d.” means no year assigned. Access labels are snapshots, not live availability.</p>
    <p>${link('compare','Compare two profiles')} · ${link('sources','Selection and access definitions')}</p>
    <div class="filters"><input aria-label="Find developer or system" id="query" type="search" placeholder="Developer or system">
    <select aria-label="Technology filter" id="tech"><option value="">All technologies</option>${options(keys.map(k=>[k,topics[k].title]))}</select>
    <select aria-label="Access filter" id="stage"><option value="">All stages</option>${options(Object.keys(routes).map(s=>[s,s]))}</select></div>
    <p id="found" aria-live="polite"></p><div id="list"></div>`;
}
function attachCatalog(){
  const q=$('query'),t=$('tech'),s=$('stage');
  q.value=filters.q;t.value=filters.tech;s.value=filters.stage;
  function show(){
    filters={q:q.value,tech:t.value,stage:s.value};
    let n=0;
    $('list').innerHTML=products.map((p,i)=>{
      if((t.value&&p.tech!==t.value)||(s.value&&p.status!==s.value)||!label(p).toLowerCase().includes(q.value.trim().toLowerCase()))return '';
      n++;
      return `<a class="entry" href="#item${i}"><b>${esc(p.vendor)}</b><span>${esc(p.product)}</span><small>${esc(topics[p.tech].title)} · ${p.status} · ${p.year}</small></a>`;
    }).join('');
    $('found').textContent=n?`${n} of ${products.length} profiles`:'No matches. Remove a filter or shorten the name.';
  }
  q.oninput=t.onchange=s.onchange=show;show();
}
function compare(a,b) {
  const opts=options(products.map((p,i)=>[i,label(p)]));
  return heading('Field guide','Compare two systems')+`<p>Match the task and the access route first. A stated capacity is not a benchmark. Open either product for the tutorial.</p>
    <div class="pair">${[a,b].map((i,j)=>{
      const p=products[i],l=topics[p.tech];
      return `<section><select id="pick${j}" aria-label="System ${j+1}">${opts}</select>
      <h2>${link('item'+i,p.product)}</h2><p>${esc(p.vendor)}</p>${pic(p.tech,l.title)}
      <p>${link(p.tech,l.title)} · ${p.status} · ${p.year}</p>${paragraphs([['What it does',p.what],['Strength',p.pro],['Constraint',p.con],['Paper lab',p.try]])}
      ${external(p.url,p.source)}</section>`}).join('')}</div>
      <p>${a===b?'Both selections are the same. Choose another system.':products[a].tech===products[b].tech?'Shared family: compare supported instructions, readout and usable connections.':'Different families: verify both support the proposed task. Compare end-to-end cost for the same output quality.'}</p>`;
}
function render() {
  cancelAnimationFrame(playing);playing=0;
  const [id,aa,bb]=(location.hash.slice(1)||'home').split('/');
  const a=products[+aa]?+aa:0,b=products[+bb]?+bb:products.findIndex(p=>p.vendor==='IBM');
  const index=items.findIndex(r=>r[0]===id);
  const item=/^item\d+$/.test(id)?Number(id.slice(4)):-1;
  const page=/^[pw]\d+$/.test(id)?(id[0]==='p'?primer:comparison)[+id.slice(1)]:null;
  let html='';
  if(page) html=heading(id[0]==='p'?'Foundations':'Workshop',page[0])+(id==='p1'?circuitLab():'')+paragraphs(page[1])+cite(page[2]);
  else if(keys.includes(id)) html=topic(id);
  else if(products[item])html=profile(item);
  else if(id==='catalog')html=catalog();
  else if(id==='compare')html=compare(a,b);
  else if(id==='matrix')html=matrix();
  else if(id==='terms')html=heading('Reference','Glossary')+paragraphs(glossary);
  else if(id==='sources')html=heading(edition,'Sources & scope')+`<p>${esc(scope)}</p><p>Profiles cite the developer, research paper or host locally. Treat capabilities as reported, not independently benchmarked. Strengths, limitations and exercises are editorial interpretations. Dates identify evidence years; undated pages are marked n.d. A profile may combine a reported system and a vendor roadmap; future goals are not results.</p>`+paragraphs(Object.entries(routes))+cite(refs.map((r,i)=>i+1));
  else html=home();
  if(index>=0)html+=`<div class="links">${index?link(items[index-1][0],'← '+items[index-1][1]):''}${index+1<items.length?link(items[index+1][0],items[index+1][1]+' →'):link('home','Back to start')}</div>`;
  $('content').innerHTML=html;
  if(id==='p1')attachCircuit();
  if(keys.includes(id)||products[item])attachLab(products[item]?.tech||id);
  if(id==='catalog')attachCatalog();
  if(id==='compare') [a,b].forEach((v,j)=>{
    const sel=$('pick'+j);sel.value=v;
    sel.onchange=()=>location.hash=`compare/${$('pick0').value}/${$('pick1').value}`;
  });
  document.querySelectorAll('nav a').forEach(e=>e.classList.toggle('active',e.hash==='#'+(item>=0?'catalog':id)));
  document.body.classList.remove('open');
  $('menu').setAttribute('aria-expanded','false');
  document.title=$('content').querySelector('h1').innerText+' · Quantum field guide';
  window.scrollTo(0,0);$('content').focus({preventScroll:true});
}
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',document.body.classList.toggle('open'));
$('nav').onclick=e=>{if(e.target.closest('a')){document.body.classList.remove('open');$('menu').setAttribute('aria-expanded','false')}};
window.addEventListener('hashchange',render);
render();
