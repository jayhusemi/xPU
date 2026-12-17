import assert from 'node:assert/strict';
import {createCompiler} from '@live-codes/clang-wasm';
import {check, program} from '../runner.js';

// Run one question module independently while authoring it.
const cpp = await createCompiler('cpp', {std:'gnu++17',compileArgs:['-std=c++17']});
let failures = 0;
for (const name of process.argv.slice(2)) {
  const {default: items} = await import(`./${name}.js`);
  for (const item of items) {
    try {
      for (const key of ['title','source','prompt','method','hint',...(item.discussion ?
        ['scenario','review'] : ['why','time','space','solution','signature'])]) {
        assert.ok(typeof item[key] === 'string' && item[key].trim(),key);
      }
      if (item.discussion) continue;
      assert(item.cases.length>=3);
      const result=await cpp.run(program(item,item.solution));
      const {tests}=check(item,result);
      assert(tests.every(t=>t.ok), JSON.stringify({tests,expected:item.cases.map(c=>c.at(-1))}));
    } catch(e) {
      console.error(item.source, e.message);
      failures++;
    }
  }
  console.log(name,items.length,'items;',items.filter(x=>!x.discussion).length,'coding');
}
cpp.dispose();
if (failures) process.exitCode=1;
