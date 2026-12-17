import {Worker} from 'node:worker_threads';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {assets, bundle} from './bundle.js';
import {chapters} from './book.js';
import {chapters as study, pageFor} from './study/chapters.js';
import {headers, program, check} from './runner.js';

// Exercise the browser bundle with the same embedded assets and message contract.
const worker = new Worker(`
  const {parentPort} = require('node:worker_threads');
  globalThis.postMessage = data => parentPort.postMessage(data);
  globalThis.SharedArrayBuffer = undefined;
  ${await bundle('compiler.js')}
  parentPort.on('message', data => globalThis.onmessage({data}));`, {eval:true});
let files = assets();
async function run(code, input) {
  worker.postMessage({code, input, assets:files});
  files = undefined;
  while (true) {
    const [data] = await once(worker, 'message', {signal:AbortSignal.timeout(60000)});
    if (data.error) throw Error(data.error);
    if (data.result) return data.result;
  }
}
try {
  const expected=[9,8,6,12,8,10,12,14,8,11,6,11,8,7,7,26,26];
  assert.deepEqual(study.map(c=>c.questions.length),expected);
  for (const [i,c] of study.entries()) {
    for (const [j,q] of c.questions.entries()) {
      assert.equal(q.source,`${i+1}.${j+1}`);
      assert.ok(pageFor(q.source)>=102 && pageFor(q.source)<=202);
      for (const key of ['title','prompt','hint','method',...(q.discussion ?
        ['scenario','review'] : ['signature','starter','solution','time','space','why'])])
        assert.ok(q[key]?.trim(),`${q.source}: missing ${key}`);
      if (!q.discussion) assert.ok(q.cases.length>=3);
    }
    if (c.program) {
      const result=await run(c.program);
      assert.equal(result.exitCode,0,`${c.title}: ${result.errors.join('\n')}`);
      assert.equal(result.output.trim(),c.expected,c.title);
    } else assert.ok(c.language && c.snippet);
  }
  const all = [...chapters,...study].flatMap(c => c.questions);
  assert.equal(new Set(all.map(q => q.id)).size, 225);
  const questions=all.filter(q=>!q.discussion);
  let count = 0;
  for (const q of questions) {
    const result = await run(program(q, q.solution));
    const {tests} = check(q, result);
    assert.ok(tests.every(x => x.ok), `${q.source} ${q.title}: ${JSON.stringify(tests)}`);
    count += tests.length;
    console.log(`${q.title}: ${tests.length} passed`);
  }
  const first = questions[0];
  const wrong = await run(program(first, first.starter));
  assert.ok(check(first, wrong).tests.every(t => !t.ok));
  const bad = await run(program(first, 'I am invalid C++;'));
  assert.match(bad.errors.join('\n'), /solution.cpp:1/);
  const scratch = await run(headers + 'int main(){ int x; cin >> x; cout << x*2; }', '21');
  assert.equal(scratch.output.trim(), '42');
  console.log(`All ${count} checks across ${questions.length} solutions passed; wrong answers, diagnostics and stdin verified.`);
} finally {
  await worker.terminate();
}
