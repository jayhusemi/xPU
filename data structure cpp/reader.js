import {ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, BookOpen, Check, CircleCheck,
  ChevronDown, ChevronRight, CodeXml, Copy, Info, Lightbulb, ListChecks, Maximize2,
  Menu, Minimize2, Moon, Play, RotateCcw, Search, Square, SquareTerminal, Sun, X} from 'lucide';
import {chapters as classics} from './book.js';
import {chapters as study, pageFor, pdf} from './study/chapters.js';
import {check, headers, nodes, program, exampleProgram} from './runner.js';
import {figure} from './figures.js';
import {editor} from './editor.js';

const $ = selector => document.querySelector(selector);
const icon = (parts, size=17) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24"
  fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${
  parts.map(([tag, props])=>`<${tag} ${Object.entries(props).map(([k,v])=>`${k}="${v}"`).join(' ')}/>`).join('')
}</svg>`;
const button = (action, label, glyph, extra='') => `<button data-action="${action}" title="${label}" aria-label="${label}" class="square ${extra}">${icon(glyph)}</button>`;
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const pad = n => String(n).padStart(2,'0');
const fmt = x => Array.isArray(x) ? `[${x.map(fmt).join(', ')}]` : JSON.stringify(x);
const key = navigator.platform.includes('Mac') ? '⌘' : 'Ctrl';
const tracks = [study,classics];
const all = tracks.flatMap(chapters=>chapters.flatMap((c,i)=>c.questions.map((q,j)=>({...q,i,j,chapters}))));
let chapters=study;
const scratch = {id:'playground', standalone:true, title:'Playground', starter:`#include <iostream>
using namespace std;

int main() {
    int n;
    if (cin >> n) cout << n * n << '\\n';
    return 0;
}`};
const examples = tracks.flatMap(chapters=>chapters.map((chapter,i)=>({
  id:exampleId(chapters,i), i, chapters, standalone:true, title:chapter.title,
  starter:chapters===study?chapter.program:exampleProgram(chapter,i),
}))).filter(example=>example.starter);
function exampleId(track,i) {
  return `${track===study?'ctci-':''}example-${i+1}`;
}
let q, view, worker, timer, active=false, reference=false, previous, memory={};
function load(k, fallback) {
  if (Object.hasOwn(memory,k)) return memory[k];
  try { return JSON.parse(localStorage.getItem('fieldnotes:'+k)) ?? fallback; }
  catch { return memory[k] ?? fallback; }
}
function store(k,v) {
  memory[k] = v;
  try { localStorage.setItem('fieldnotes:'+k, JSON.stringify(v)); }
  catch { $('#storage').hidden=false; }
}
const solved = new Set(load('solved',[]));
const saved = new Set(load('saved',[]));
const grind = 'https://www.techinterviewhandbook.org/grind75?weeks=26&hours=40';
const handbook = 'https://www.techinterviewhandbook.org/best-practice-questions/';
const external = (url,name) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ${icon(ArrowUpRight,14)}</a>`;
function source(item) {
  if (typeof item.source === 'string') {
    const page=pageFor(item.source);
    return `CtCI, 6th ed. · §${item.source} · ${external(`${pdf}#page=${page}`,`PDF p. ${page}`)}`;
  }
  const slug = item.source === 51 ? 'n-queens' : item.id;
  return external(`https://leetcode.com/problems/${slug}/`, `LeetCode ${item.source}`)
    + ` <span>·</span> ` + (item.source === 347 ? external(handbook,'Handbook') : external(grind,'Grind 169'));
}
function inputs(item, test) {
  const names = item.signature.split('(')[1].slice(0,-1).split(',').map(x=>x.trim().split(' ').at(-1));
  if (item.source === 141) names.push('pos');
  return names.map((x,i)=>`${x} = ${fmt(test[i])}`).join(', ');
}
$('#app').innerHTML = `
<header>
  ${button('menu','Toggle chapters',Menu,'mobile')}
  <a class="brand" href="#ctci-1.1"><span>${icon(BookOpen,22)}</span>C++ Fieldnotes</a>
  <span class="descriptor"></span>
  <div class="tools"><a href="#playground" aria-label="Open playground" title="Playground">${icon(SquareTerminal,18)} <span>Playground</span></a>
  ${button('saved','Bookmarks',Bookmark)}<span id="theme"></span></div>
</header>
<div id="shade" data-action="menu"></div>
<aside>
  <div class="collections" aria-label="Study tracks">
    <a href="#ctci-1.1">CtCI <b>189</b></a><a href="#two-sum">Classics <b>36</b></a>
  </div>
  <button class="search" data-action="search">${icon(Search)} Search book <kbd>${key} K</kbd></button>
  <div class="progress"><div>Your progress <span id="total"></span></div><div class="track"><div></div></div></div>
  <div class="label tocTitle">Chapters</div><nav aria-label="Chapters"></nav>
  <button class="guide" data-action="guide">${icon(Info)} Book guide &amp; sources</button>
</aside>
<main><div id="storage" hidden>Local storage is unavailable. Back up your code before leaving this page.</div><div id="page"></div></main>
<dialog><div class="dialogHead"><h2></h2>${button('close','Close',X)}</div><div id="panel"></div></dialog>`;

function setTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  $('#theme').innerHTML = button('theme',dark?'Use light theme':'Use dark theme',dark?Sun:Moon);
}
setTheme(load('dark',false));
function progress() {
  const isBook=chapters===study;
  $('.descriptor').textContent=isBook?'Cracking the Coding Interview · 6th edition':'Data Structures & Algorithms';
  document.querySelectorAll('.collections a').forEach((link,i)=>{
    link.setAttribute('aria-current',tracks[i]===chapters?'true':'false');
  });
  const questions=all.filter(item=>item.chapters===chapters);
  const completed=questions.filter(x=>solved.has(x.id)).length;
  $('#total').textContent = `${completed} / ${questions.length} ${isBook?'complete':'solved'}`;
  $('.track div').style.width = `${100*completed/questions.length}%`;
  $('nav').innerHTML = chapters.map((c,i)=>{
    const current = i===q.i;
    const done = c.questions.every(x=>solved.has(x.id));
    return `<a class="chapter ${current?'current':''}" href="#${c.questions[0].id}">
        <span>${done?icon(CircleCheck,15):pad(i+1)}</span>${c.title}${icon(current?ChevronDown:ChevronRight,14)}</a>
        ${current?`<div class="nested">${c.questions.map(item=>
          `<a href="#${item.id}" ${item.id===q.id?'aria-current="page"':''}>${solved.has(item.id)?icon(CircleCheck,14):'<i></i>'}<span>${isBook?item.source+' · ':''}${esc(item.title)}</span></a>`
        ).join('')}</div>`:''}`;
  }).join('');
}
function nextLinks() {
  const track=all.filter(x=>x.chapters===chapters);
  const idx = track.findIndex(x=>x.id===q.id);
  const prev=track[idx-1], next=track[idx+1];
  return `<footer>
    ${prev?`<a href="#${prev.id}">${icon(ArrowLeft)}<span>${prev.title}</span></a>`:'<span></span>'}
    ${next?`<a href="#${next.id}"><span>${next.i===q.i?'Next problem':'Next chapter'}: ${next.i===q.i?next.title:chapters[next.i].title}</span>${icon(ArrowRight)}</a>`
      :`<a href="#${track[0].id}">Back to the start ${icon(ArrowRight)}</a>`}</footer>`;
}
function chapterPage() {
  const c = chapters[q.i], example = q.cases?.[0];
  const exampleLink=c.language?`<span class="label">${c.language} · read only</span>`:
    `<a href="#${exampleId(chapters,q.i)}">${icon(Play,14)} Try this example</a>`;
  return `<section class="hero">
      <div><div class="eyebrow label">Chapter ${pad(q.i+1)} <span>/ ${chapters.length}</span></div>
      <h1>${c.title}</h1><p>${c.intro}</p>
      <button data-action="lesson" aria-controls="lesson" aria-expanded="false">${icon(BookOpen,16)} Concepts &amp; ${c.language||'C++'} example ${icon(ChevronDown,15)}</button></div>
      <div class="art">${figure(c.diagram??q.i)}</div>
    </section>
    <section id="lesson" class="note" hidden>
      <div><h3>Core concepts</h3><p>${c.lesson}</p><p>${c.trace}</p></div>
      <div><pre>${esc(c.snippet)}</pre>${exampleLink}</div>
    </section>
    <div class="rule"></div>
    <div class="workspace"><article>
      <div class="meta"><span class="label">${chapters===study?`Question ${q.source}`:`Problem ${pad(q.j+1)} / ${pad(c.questions.length)}`}</span>
      <span class="level ${q.level}">${q.level}</span><span id="mark"></span></div>
      <h2>${esc(q.title)}</h2><p>${esc(q.prompt)}</p>
      <div class="example">
        ${q.discussion?`<div class="label">Scenario</div><p>${esc(q.scenario)}</p>`:`<div class="label">Example</div>
        <div class="io"><b>Input</b><code>${esc(inputs(q,example))}</code>
        <b>Output</b><code>${esc(fmt(example.at(-1)))}</code></div>
        <p>${esc(q.why)}</p>`}
      </div>
      <details><summary>${icon(Lightbulb)} Hint ${icon(ChevronDown,15)}</summary><p>${esc(q.hint)}</p></details>
      ${q.discussion?'':`<details id="method"><summary>${icon(BookOpen)} Approach &amp; complexity ${icon(ChevronDown,15)}</summary>
        <p>${esc(q.method)}</p><div class="cost"><b>Time</b> ${esc(q.time)}<br><b>Space</b> ${esc(q.space)}</div></details>`}
      <div class="sources">Source: ${source(q)}</div>
    </article>${q.discussion?discussion():lab()}</div>${nextLinks()}`;
}
function discussion() {
  const answer=q.method.split('~~~').map((part,i)=>i%2 ?
    `<pre>${esc(part.trim())}</pre>` : part.trim().split('\n').filter(Boolean).map(s=>`<p>${esc(s)}</p>`).join('')
  ).join('');
  return `<section class="discussion" aria-label="Written practice">
    <label for="response">${icon(BookOpen,18)} Your answer</label>
    <textarea id="response" rows="7" placeholder="Write your reasoning, assumptions and an example…"></textarea>
    <div class="reviewbar"><span id="noteState">Self-assessed</span>
      <button data-action="review" aria-pressed="${solved.has(q.id)}">${reviewLabel()}</button></div>
    <details id="answer"><summary>${icon(BookOpen)} Worked answer ${icon(ChevronDown,15)}</summary>
      ${answer}</details>
    <details><summary>${icon(ListChecks)} Self-check ${icon(ChevronDown,15)}</summary><p>${esc(q.review)}</p></details>
  </section>`;
}
function reviewLabel() {
  return solved.has(q.id)?`${icon(CircleCheck)} Reviewed · Undo`:`${icon(Check)} Mark reviewed`;
}
function playground() {
  const chapter=chapters[q.i];
  const back=chapter && (previous?.i!==q.i || previous?.chapters!==chapters) ? chapter.questions[0] : previous || all[0];
  return `<div class="scratch"><div class="eyebrow label">${chapter?'Chapter example':'C++17 · Clang'}</div><h1>${q.title}</h1>
    <p>${chapter?chapter.trace:'Write a complete program with main(). Input is sent to cin when you run it.'}</p>${lab()}
    <footer><a href="#${back.id}">${icon(ArrowLeft)} Return to ${back.title}</a></footer></div>`;
}
function lab() {
  return `<section id="lab" aria-label="Code runner">
    <div class="console">
      <div class="bar">
        <button data-action="mine" aria-pressed="true">${icon(CodeXml,18)} ${q.standalone?'main.cpp':'Your code'}</button>
        ${!q.standalone?'<button data-action="solution" aria-pressed="false">Solution</button>':''}
        <div class="labtools">${button('copy','Copy code',Copy)}${button('reset','Reset code',RotateCcw)}
          <span id="expand">${button('expand','Expand editor',Maximize2)}</span></div>
      </div>
      <div id="editor"></div>
      <div class="runbar">
        ${q.standalone?'<span>C++17</span>':`<button data-action="headers" title="Show preloaded headers and types">C++17 ${icon(Info,14)}</button>`}
        <span class="shortcut">${key} ↵</span><button id="run" data-action="run"></button>
      </div>
    </div>
    ${q.standalone?`<label class="stdin">Standard input<textarea id="stdin" rows="2" spellcheck="false">${esc(load('input:'+q.id,q===scratch?'7':''))}</textarea></label>`:''}
    <div class="result"><button data-action="tests" aria-expanded="false" aria-controls="tests">
      ${icon(ListChecks,18)}<span id="status" aria-live="polite"></span>${icon(ChevronDown,16)}
    </button><div id="tests" hidden></div></div>
  </section>`;
}
function bookmark() {
  const on = saved.has(q.id);
  $('#mark').innerHTML=button('bookmark',on?'Remove bookmark':'Bookmark problem',Bookmark,on?'marked':'');
}
function render() {
  if (active) stop();
  if (q && !q.standalone) previous=q;
  q = [scratch,...examples,...all].find(x=>x.id===location.hash.slice(1))||all[0];
  chapters=q.chapters || chapters;
  document.title = `${q.title} · C++ Fieldnotes`;
  view?.destroy();
  view=null;
  document.body.classList.remove('expanded','open');
  $('dialog').close();
  $('#page').innerHTML=q.standalone?playground():chapterPage();
  progress();
  if (!q.standalone) bookmark();
  else $('#stdin').oninput = e=>store('input:'+q.id, e.target.value);
  if (q.discussion) {
    $('#response').value=load(q.id,'');
    $('#response').oninput=e=>{
      store(q.id,e.target.value);
      $('#noteState').textContent=$('#storage').hidden?'Saved locally':'Session only';
    };
  } else mount(false);
  window.scrollTo(0,0);
  const current=$('nav [aria-current]')||$('.current');
  if (current) current.scrollIntoView({block:'nearest'});
}
function mount(show) {
  reference = show;
  $('#editor').replaceChildren();
  view = editor($('#editor'),show?q.solution:load(q.id,q.starter),show, value=>store(q.id,value));
  $('[data-action="mine"]').setAttribute('aria-pressed',String(!show));
  $('[data-action="solution"]')?.setAttribute('aria-pressed',String(show));
  $('[data-action="reset"]').disabled=show;
  if (show) $('#method').open=true;
  updateRunButton();
  showCases();
  toggleTests(!!q.standalone);
}
function toggleTests(open) {
  $('#tests').hidden=!open;
  $('[data-action="tests"]').setAttribute('aria-expanded', String(open));
}
function updateRunButton() {
  $('#run').innerHTML=active ? `${icon(Square,14)} Stop` : `${icon(Play,15)} ${q.standalone?'Run code':reference?'Run solution':'Run tests'}`;
}
function showCases(result) {
  const tests = result?.tests;
  if (q.standalone) {
    $('#status').textContent = 'Output';
    $('#tests').textContent = 'Run your program to see its output.';
    return;
  }
  const passed=tests?.filter(t=>t.ok).length, count=q.cases.length;
  $('#status').textContent=tests?`${passed} / ${count} passed${reference?' · Reference solution':''}`:`Test cases (${count})`;
  $('#status').className=tests?(passed===count?'success':'fail'):'';
  $('#tests').innerHTML=q.cases.map((test,i)=>{
    const t = tests?.[i];
    return `<div class="case"><strong class="${t?t.ok?'success':'fail':''}">${t?t.ok?'Passed':'Failed':'Case'} ${i+1}</strong>
      <code>${esc(inputs(q,test))}</code>
      <div>Expected <code>${esc(fmt(test.at(-1)))}</code>${t?` · Received <code>${esc(fmt(t.value))}</code>`:''}</div></div>`;
  }).join('') + (result?.log?`<pre>${esc(result.log)}</pre>`:'');
  if (passed===count && !reference) {
    solved.add(q.id);
    store('solved',[...solved]);
    progress();
  }
}
function finish() {
  clearTimeout(timer);
  active=false;
  updateRunButton();
}
function stop(message='Run stopped') {
  worker?.terminate();
  worker=null;
  finish();
  $('#status').textContent=message;
  $('#tests').textContent='';
}
function error(message) {
  stop('Unable to run');
  $('#status').className='fail';
  $('#tests').textContent=message;
  toggleTests(true);
}
function run() {
  if (active) return stop();
  const code = view.state.doc.toString();
  active=true;
  updateRunButton();
  toggleTests(true);
  $('#status').className='';
  $('#status').textContent = worker?'Compiling & running…':'Starting offline compiler…';
  $('#tests').textContent='';
  $('#run').scrollIntoView({block:'nearest'});
  timer=setTimeout(()=>error('Time limit reached. Check for an infinite loop or excessive recursion.'),30000);
  try {
    let assets;
    if (!worker) {
      const url = URL.createObjectURL(new Blob([$('#compiler').textContent], {type:'text/javascript'}));
      worker = new Worker(url);
      URL.revokeObjectURL(url);
      assets = $('#assets').textContent;
      worker.onerror = e => error(e.message || 'The compiler could not start. Try a current desktop browser.');
    }
    worker.onmessage=({data})=>{
      if (data.status) { $('#status').textContent=data.status; return; }
      if (data.error) return error(data.error);
      finish();
      if (view.state.doc.toString()!==code) {
        $('#status').textContent='Code changed. Run again to verify.';
        return;
      }
      const r = data.result;
      try {
        if (q.standalone) {
          $('#status').textContent=r.errors.length?'Compiler diagnostics':`Output · exit ${r.exitCode}`;
          $('#tests').textContent=r.errors.join('\n') || r.output || '(no output)';
        } else showCases(check(q,r));
        if (r.runMs!=null) $('#status').textContent+=` · ${r.runMs.toFixed(1)} ms`;
      } catch (e) {
        $('#status').textContent=r.errors.length?'Compiler diagnostics':'Runtime error';
        $('#status').className='fail';
        $('#tests').textContent=e.message;
      }
    };
    worker.postMessage({assets, code:q.standalone?code:program(q,code), input:$('#stdin')?.value});
  } catch(e) { error(e.message); }
}
function modal(title,html) {
  $('.dialogHead h2').textContent=title;
  $('#panel').innerHTML=html;
  $('#panel').scrollTop=0;
  if (!$('dialog').open) $('dialog').showModal();
}
function results(items) {
  return items.map(x=>`<a class="match" href="#${x.id}"><span>${x.chapters===study?`CtCI ${x.source}`:`Classics ${pad(x.i+1)}`} · ${x.chapters[x.i].title}</span>${esc(x.title)}</a>`).join('');
}
function search() {
  modal('Search both tracks','<input id="query" type="search" placeholder="Question number, title or keyword" aria-label="Search book"><div id="matches"></div>');
  const input=$('#query');
  input.oninput=()=>{
    const term=input.value.trim().toLowerCase().replace(/^(?:ctci\s*|§\s*)/,'');
    const numbered=/^\d+\.\d+$/.test(term);
    const items=all.filter(x=>numbered?x.chapters===study && x.source===term:
      [x.title,x.chapters[x.i].title,x.prompt,x.method,x.source].join(' ').toLowerCase().includes(term));
    if (term) items.sort((a,b)=>Number(b.title.toLowerCase().includes(term))-Number(a.title.toLowerCase().includes(term)));
    $('#matches').innerHTML=results(items)||'<p>No matching exercises.</p>';
  };
  input.onkeydown=e=>{ if(e.key==='Enter') $('.match')?.click(); };
  input.oninput();
  input.focus();
}
function guide() {
  modal('Book guide & sources',`
    <p><b>CtCI 189</b> follows the 17 numbered question chapters of Gayle Laakmann McDowell’s <i>Cracking the Coding Interview</i>, 6th edition (2015). <b>Classics 36</b> retains the original topic-based track. Switch tracks above the chapter list, or search both with ${key} + K. Enter a number such as 4.10 to jump to a question.</p>
    <p>Open the concepts section to study a worked example. For discussions, write an answer before comparing it with the worked answer and self-check. Mark it reviewed when ready. This is self-assessment; Java, SQL and threaded examples are for reading, not execution.</p>
    <h3>Working in C++17</h3>
    <p>Edit the function in Your code. Keep its name and arguments. Select C++17 below the editor to see the available headers and node types. Press ${key} + Enter to run. For custom input or a complete program, open <a href="#playground">Playground</a>.</p>
    <p>Clang runs locally in WebAssembly. The 30-second limit includes compilation. Reported execution times exclude compilation and are not benchmarks. Tests check the listed outputs, not algorithmic complexity or every possible input.</p>
    <p>Only passing all cases from Your code marks a problem solved. Drafts, bookmarks and completion stay in this browser when local storage is available. Switch tabs with the editor buttons; Escape then Tab leaves the code editor.</p>
    <h3>Reading complexity</h3>
    <p>O(1) stays bounded as input grows. O(log n) roughly adds a step when n doubles. O(n) grows in proportion to n; O(n²) can quadruple. Space estimates exclude inputs and returned results, and include the recursion stack. Assume sums, sizes and outputs fit the declared types unless noted.</p>
    <h3>Question sources</h3>
    <p>PDF links use page positions in the supplied 712-page file. Keep the original PDF next to this HTML file to open those links. Neither reading the study guide nor running C++ requires the PDF.</p>
    <p>Classics includes selections from Yangshun Tay’s ${external(grind,'Grind 169')} and ${external(handbook,'Tech Interview Handbook')}, and two adaptations of CtCI §2.2 and §5.6.</p>
    <p>Prompts, examples, signatures and tests are written for this book. Some adapt the original interfaces or specify tie-breaking rules. These are published practice questions, not claims about any particular employer.</p>
    <details><summary>Software &amp; font licenses ${icon(ChevronDown)}</summary><pre id="licenseText"></pre></details>`);
  $('#licenseText').textContent=JSON.parse($('#licenses').textContent);
}
function expand() {
  const on=document.body.classList.toggle('expanded');
  $('#expand').innerHTML=button('expand',on?'Exit expanded editor':'Expand editor',on?Minimize2:Maximize2);
  view.requestMeasure();
}
const actions={
  run, search, guide, expand,
  review:btn=>{
    if (solved.has(q.id)) solved.delete(q.id); else solved.add(q.id);
    store('solved',[...solved]);
    btn.setAttribute('aria-pressed',String(solved.has(q.id)));
    btn.innerHTML=reviewLabel();
    progress();
  },
  menu:()=>document.body.classList.toggle('open'),
  close:()=>$('dialog').close(),
  theme:()=>{setTheme(!document.documentElement.classList.contains('dark'));store('dark',document.documentElement.classList.contains('dark'));},
  bookmark:()=>{if(saved.has(q.id)) saved.delete(q.id); else saved.add(q.id);store('saved',[...saved]);bookmark();},
  saved:()=>modal('Bookmarks',results(all.filter(x=>saved.has(x.id)))||'<p>Use the bookmark beside a problem to save it here.</p>'),
  lesson:btn=>{const el=$('#lesson');el.hidden=!el.hidden;btn.setAttribute('aria-expanded',String(!el.hidden));},
  tests:()=>toggleTests($('#tests').hidden),
  headers:()=>modal('Included before your code',`<pre>${esc(headers+nodes(q))}</pre><p>The runner adds main() and all test cases after your function.</p>`),
  reset:()=>{
    if(!reference && confirm('Replace your draft with the starter code?')) {
      view.dispatch({changes:{from:0,to:view.state.doc.length,insert:q.starter}});
      showCases();
    }
  },
  copy:async btn=>{
    try { await navigator.clipboard.writeText(view.state.doc.toString());btn.innerHTML=icon(Check);setTimeout(()=>btn.innerHTML=icon(Copy),1300); }
    catch { modal('Copy code',`<pre>${esc(view.state.doc.toString())}</pre>`); }
  },
  mine:()=>switchTab(false), solution:()=>switchTab(true),
};
function switchTab(show) {
  if (reference===show) return;
  if (active) stop();
  view.destroy();
  mount(show);
}
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(link) {
    $('dialog').close();
    document.body.classList.remove('open');
  }
  const btn=event.target.closest('[data-action]');
  if (btn) actions[btn.dataset.action](btn);
});
document.addEventListener('keydown',event=>{
  if ($('dialog').open) return;
  if (event.key==='Escape') {
    if (document.body.classList.contains('expanded')) expand();
    document.body.classList.remove('open');
  }
  if (!(event.ctrlKey || event.metaKey)) return;
  if (event.key.toLowerCase()==='k') { event.preventDefault(); search(); }
  if (event.key==='Enter' && !q.discussion) { event.preventDefault(); run(); }
},true);
window.addEventListener('hashchange', render);
render();
