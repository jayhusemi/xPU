import assert from 'node:assert/strict';
import {Worker} from 'node:worker_threads';
import {JSDOM, VirtualConsole} from 'jsdom';
import {read} from './bundle.js';
import {chapters} from './book.js';
import {chapters as study,pageFor} from './study/chapters.js';

// Keep the very large base64 text node out of the DOM emulator's tokenizer.
const html = read('index.html');
const start = html.indexOf('id="assets">')+'id="assets">'.length;
const end = html.indexOf('</script>',start);
const errors = [];
const virtualConsole = new VirtualConsole().on('jsdomError',e=>errors.push(e));
const {window:w}=new JSDOM(html.slice(0,start)+html.slice(end), {
  url:'https://fieldnotes.invalid/', runScripts:'outside-only', pretendToBeVisual:true, virtualConsole,
});
const $ = s => w.document.querySelector(s);
const click = action => $(`[data-action="${action}"]`).click();
const tick = () => new Promise(resolve=>setImmediate(resolve));
const navigate = id => {
  w.history.replaceState(null, '', '#'+id);
  w.dispatchEvent(new w.HashChangeEvent('hashchange'));
};
const noop=()=>{};
w.scrollTo=w.Element.prototype.scrollIntoView=noop;
w.Range.prototype.getClientRects=()=>[];
w.Range.prototype.getBoundingClientRect=()=>new w.DOMRect();
w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
w.HTMLDialogElement.prototype.close=function(){this.open=false;};
w.URL.createObjectURL=()=> 'blob:test';
w.URL.revokeObjectURL=noop;
let worker;
w.Worker=class {
  constructor() {
    worker=new Worker(`
      const {parentPort}=require("node:worker_threads");
      globalThis.postMessage=data=>parentPort.postMessage(data);
      ${$('#compiler').textContent}
      parentPort.on("message",data=>globalThis.onmessage({data}));`,{eval:true});
    worker.on('message',data=>this.onmessage({data}));
    worker.on('error',e=>this.onerror(e));
  }
  postMessage(data) { worker.postMessage(data); }
  terminate(){worker.terminate();}
};
function execute() {
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error($('#status').textContent)),15000);
    const watcher=new w.MutationObserver(()=>{
      if ($('#run').textContent.includes('Stop')) return;
      clearTimeout(timeout);
      watcher.disconnect();
      resolve($('#status').textContent);
    });
    watcher.observe($('#run'),{childList:true});
    click('run');
  });
}
try {
  $('#assets').textContent=html.slice(start,end);
  w.eval(w.document.scripts[w.document.scripts.length-1].textContent);
  assert.equal($('h1').textContent,'Arrays & Strings');
  assert.equal($('#total').textContent,'0 / 189 complete');
  assert.equal(w.document.querySelectorAll('.chapter').length,17);
  assert.equal($('.collections a[aria-current=true]').hash,'#ctci-1.1');
  assert.equal($('.sources a').hash,'#page=102');
  click('solution');
  assert.match(await execute(), /6 \/ 6 passed/);
  assert.equal($('#total').textContent,'0 / 189 complete');
  click('search');
  $('#query').value='4.10';
  $('#query').oninput();
  assert.equal($('.match').hash,'#ctci-4.10');
  assert.equal(w.document.querySelectorAll('.match').length,1);
  click('close');
  navigate('ctci-14.2');
  assert.equal($('#run'),null);
  assert.match($('#answer pre').textContent,/LEFT JOIN/);
  $('#response').value='Use <count> on the ticket id.';
  $('#response').oninput({target:$('#response')});
  click('review');
  assert.equal($('#total').textContent,'1 / 189 complete');
  navigate('ctci-14.3');
  navigate('ctci-14.2');
  assert.equal($('#response').value,'Use <count> on the ticket id.');
  assert.equal($('[data-action="review"]').getAttribute('aria-pressed'),'true');
  click('review');
  assert.equal($('#total').textContent,'0 / 189 complete');
  navigate('two-sum');
  assert.equal($('h1').textContent, 'Arrays & Hashing');
  click('lesson');
  assert.match($('#lesson pre').textContent,/unordered_map/);
  click('search');
  $('#query').value='ladder';
  $('#query').oninput();
  assert.equal($('.match').hash,'#word-ladder');
  click('close');
  click('bookmark');
  click('saved');
  assert.equal($('.match').hash,'#two-sum');
  click('close');
  click('guide');
  assert.match($('#licenseText').textContent, /LLVM/);
  click('close');
  click('solution');
  assert.match(await execute(), /5 \/ 5 passed/);
  assert.equal($('#total').textContent,'0 / 36 solved');
  click('mine');
  assert.match(await execute(), /0 \/ 5 passed/);
  const first=chapters[0].questions[0];
  w.localStorage.setItem('fieldnotes:'+first.id,JSON.stringify(first.solution));
  navigate(first.id);
  assert.match(await execute(), /5 \/ 5 passed/);
  assert.equal($('#total').textContent,'1 / 36 solved');
  for (const chapter of [...chapters,...study]) {
    for (const q of chapter.questions) {
      navigate(q.id);
      assert.equal($('article h2').textContent,q.title);
      assert.equal($('nav [aria-current]').hash,'#'+q.id);
      assert.equal($('#lesson pre').textContent,chapter.snippet);
      if (typeof q.source==='string') assert.equal($('.sources a').hash,`#page=${pageFor(q.source)}`);
      if (q.discussion) {
        assert.ok($('#response'));
        assert.ok($('#answer').textContent.length>30);
        assert.ok(!$('#answer').textContent.includes('~~~'));
        assert.equal($('#editor'),null);
      } else {
        assert.equal(w.document.querySelectorAll('.case').length,q.cases.length);
        click('solution');
        assert.ok($('#method').open);
      }
      await tick();
    }
  }
  assert.equal($('.sources a').hash,'#page=202');
  assert.equal($('footer a:last-child').hash,'#ctci-1.1');
  navigate('ctci-example-7');
  assert.match(await execute(),/exit 0/);
  assert.equal($('#tests').textContent.trim(),'true false');
  navigate('playground');
  assert.match(await execute(),/exit 0/);
  assert.equal($('#tests').textContent.trim(),'49');
  const expected=['2','1 2 1','3','2 4','1','4','2 6','0 1 1','00 01 10 11','0 2 7 5','2 3\n4 6\n1 7','14 8'];
  for (const [i, value] of expected.entries()) {
    navigate(`example-${i+1}`);
    const status=await execute();
    assert.match(status,/exit 0/,$('#tests').textContent);
    assert.equal($('#tests').textContent.trim(),value);
  }
  assert.deepEqual(errors,[]);
  console.log('Packaged reader: both tracks, all pages, discussion notes, numbering, examples, bookmarks, stored draft, solution and practice runs, progress and playground passed.');
} finally {
  await worker?.terminate();
  w.close();
}
