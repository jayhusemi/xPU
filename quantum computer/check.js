const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM,VirtualConsole}=require('jsdom');
const {simulate,runCircuit}=require('./models');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
for (const [gates,probs] of [
  [['HA','HA'],[1,0,0,0]],
  [['HA','ZA','HA'],[0,0,1,0]],
  [['HA','CX'],[.5,0,0,.5]],
  [['HA','CX','HA','HB'],[.5,0,0,.5]],
  [['XA','XB','CX'],[0,0,1,0]]
]) runCircuit(gates).forEach((v,i)=>close(v*v,probs[i]));
for (const [k,x,j,v] of [
  ['circuit',180,1,100],['ion',90,0,50],['atom',2,0,1/64],['photon',180,0,0],
  ['cv',0,1,1],['spin',180,1,100],['diamond',100,0,.04*Math.sqrt(500)],
  ['nmr',5,0,6.25],['anneal',.5,2,-.5],['cat',4,1,.08],['topo',10,1,2.8],
  ['lattice',Math.PI/2,1,100],['molecule',1,1,100],['surface',1000,0,100*.999**1000]
]) close(simulate(k,x)[j][1],v);
const errors=[];
const log = new VirtualConsole();
log.on('jsdomError', e=>errors.push(e.message));
const {window:w} = new JSDOM(fs.readFileSync('Book/Quantum.html','utf8'),{
  runScripts:'dangerously',url:'https://test.invalid/',pretendToBeVisual:true,virtualConsole:log,
  beforeParse(window){window.scrollTo=()=>{}}
});
const doc=w.document;
const $=s=>doc.querySelector(s);
const go=hash=>{
  w.history.replaceState({},'',`#${hash}`);
  w.render();
  assert.ok($('h1').textContent.length>2);
};
assert.deepEqual(errors,[]);
const links=[...doc.querySelectorAll('nav a')].map(a=>a.hash.slice(1));
for(const id of links){
  go(id);
  if($('#param')){
    const input=$('#param');
    for(const x of [input.min,input.max]){input.value=x;input.oninput();assert.ok(!$('#values').textContent.includes('NaN'))}
    $('#go').click();$('#go').click();$('#restore').click();
  }
}
go('p1');
$('#bell').click();$('#sample').click();
assert.ok($('#counts').textContent.includes('01: 0')&&$('#counts').textContent.includes('10: 0'));
$('#phase').click();assert.ok($('#state').textContent.includes('100.0%'));
go('catalog');
const entries=[...doc.querySelectorAll('.entry')];
assert.ok(entries.length>=86);
$('#query').value='Heron';$('#query').oninput();assert.equal(doc.querySelectorAll('.entry').length,1);
for (const el of entries){
  go(el.hash.slice(1));
  assert.ok($('video').src.startsWith('data:video/mp4;base64,'));
  assert.ok($('#param') && $('img.plate') && $('main a[target="_blank"]'));
}
go('compare/0/1');
assert.equal($('#pick1').value,'1');
assert.equal($('#pick0').options.length,entries.length);
assert.deepEqual(errors,[]);
console.log(`Circuit tests, 14 models, ${links.length} sections, ${entries.length} full profiles, search, controls and comparison passed.`);
w.close();
