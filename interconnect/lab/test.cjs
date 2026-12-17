// Offline integration test. Uses jsdom for DOM events, Node's real Wasm runtime
// for computation, and no HTTP server or fetch requests.
const { JSDOM, VirtualConsole } = require("jsdom");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const html = fs.readFileSync(path.join(__dirname, "../AI-interconnects.html"), "utf8");
const downloads = [];
const errors = [];
const log = new VirtualConsole();
log.on("jsdomError", e => errors.push(e));
log.on("error", e => errors.push(e));
const dom = new JSDOM(html, {
  runScripts:"dangerously", virtualConsole:log,
  beforeParse(w) {
    w.HTMLElement.prototype.scrollIntoView = () => {};
    w.Blob = Blob;
    w.URL.createObjectURL = blob => { downloads.push(blob); return "blob:local"; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = () => {};
  }
});
const w = dom.window, d=w.document, $=id=>d.getElementById(id);
const fields=$("model").elements;
function close(a,b) {
  assert.ok(Math.abs(a-b)<1e-6+1e-10*Math.abs(b), `${a} ≠ ${b}`);
}
function change(name,value) {
  fields[name].value=value;
  fields[name].dispatchEvent(new w.Event("input",{bubbles:true}));
}
async function save() {
  $("save").click();
  return JSON.parse(await downloads.pop().text());
}
async function main() {
  assert.deepEqual(errors,[]);
  assert.equal(d.querySelectorAll("article > section.level1").length,6);
  assert.equal(d.querySelectorAll("script[src],link[rel=stylesheet],iframe,img[src]").length,0);
  const toc=[...d.querySelectorAll('a[href^="#"]')];
  for (const a of toc) assert.ok($(decodeURIComponent(a.hash.slice(1))),a.href);
  const buttons=[...d.querySelectorAll("button[data-model]")];
  assert.equal(new Set(buttons.map(b=>b.dataset.model)).size,105);
  assert.equal($("product").options.length,buttons.length);
  const timed=d.querySelector('button[value="timed"]');
  const functional=d.querySelector('button[value="functional"]');
  const outputs = [];
  for (const btn of buttons) {
    btn.click();
    assert.equal($("product").value,btn.dataset.model);
    assert.ok(!$("results").hidden,btn.dataset.model+" "+$("status").textContent);
    const {run}=await save();
    outputs.push(run);
    assert.equal(run.id,btn.dataset.model);
    assert.deepEqual(run.edited,[]);
    const s=run.stats;
    assert.equal(s.verified,1);
    assert.ok(s.elapsedNs>0 && s.lowerBoundNs>0 && s.elapsedNs+1e-5>=s.lowerBoundNs,run.id);
    assert.ok(s.busiestServiceNs<=s.elapsedNs+1e-5);
    assert.equal(s.rounds,run.roundNs.length);
    close(s.elapsedNs,run.roundNs.reduce((a,b)=>a+b,0));
    functional.click();
    const un=(await save()).run;
    assert.equal(un.mode,"functional");
    assert.equal(un.stats.elapsedNs,undefined);
    for (const key of Object.keys(un.stats)) assert.equal(s[key],un.stats[key]);
  }
  console.log(`${buttons.length} reports: functional and timed outputs agree; ${toc.length} internal links resolve.`);
  $("batch").click();
  for (let i=0;i<150 && $("batch").disabled;i++) await new Promise(r=>setTimeout(r,10));
  assert.equal(downloads.length,1,$("batchStatus").textContent);
  assert.deepEqual(JSON.parse(await downloads.pop().text()),outputs);
  $("search").value="InfiniBand";
  $("search").dispatchEvent(new w.Event("input"));
  assert.ok($("matches").querySelectorAll("a").length>4);
  change("rate",0);
  assert.equal($("results").hidden,true);
  timed.click();
  assert.equal($("results").hidden,true);
  $("reset").click();
  $("pin").click();
  change("rate",25);
  timed.click();
  assert.match($("compare").textContent,/vs\. pinned/);
  assert.equal((await save()).pinned.id,outputs.at(-1).id);
  change("graph","Split");
  assert.equal($("trunk").hidden,false);
  change("amount",0.1);
  change("unit","B");
  timed.click();
  assert.equal($("results").hidden,true);
  assert.match($("status").textContent,/whole number/);
  console.log("Batch replay, search, edited inputs, validation, pinning and JSON downloads passed.");

  const mod=new WebAssembly.Module(Buffer.from($("binary").textContent,"base64"));
  assert.deepEqual(WebAssembly.Module.imports(mod),[]);
  const engine=new WebAssembly.Instance(mod).exports;
  function check({g=0,op=0,n=2,b=1000,c=1,win=c,r=10,trunk=r,h=0,l=0,km=0,pct=100}={}) {
    const status=engine.simulate(1,g,op,n,c,win,b,r,trunk,h,l,km,pct);
    assert.equal(status,0);
    const s=Array.from({length:13},(_,i)=>engine.metric(i));
    assert.ok(s[5]>=s[4]-1e-5 && s[10]===1);
    return s;
  }
  close(check({b:256,r:32,h:3})[5],11);
  close(check({g:1,c:4})[5],125); // two hops pipelined over four chunks
  close(check({op:4})[5],100); // full duplex
  close(check({g:2,op:4})[5],200); // shared bus
  close(check({op:6,b:64,r:8,h:20,l:10})[5],70); // request + reply
  close(check({km:100,r:50,b:2**28})[5],5868709.12);
  close(check({km:1,c:2,win:1})[5],15100);
  close(check({op:1,g:1,n:9,r:100,b:100,c:1})[5],9);
  close(check({op:2,n:8,r:64,b:2**26})[5],1048576);
  close(check({g:3,n:8,trunk:2})[5],700);
  const ring=check({op:5,n:8,b:1024,r:64,l:2});
  close(ring[1],14336);
  close(ring[5],56);
  for (let g=0;g<10;++g) for (let op=0;op<8;++op)
    for (const n of [2,5,13]) check({g,op,n,b:101,c:7,win:3,h:0.5,l:3,pct:83});
  assert.equal(engine.simulate(1,4,7,384,32,32,1024,10,10,1,0,0,100),2);
  close(check()[5],100); // an aborted run must not poison subsequent runs
  assert.deepEqual(errors,[]);
  console.log("Analytic cases, 240 topology/workload combinations and event-budget recovery passed.");
}
main().catch(e=>{ console.error(e); process.exitCode=1; }).finally(()=>w.close());
