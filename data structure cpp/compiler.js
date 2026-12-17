import { createCompiler } from '@live-codes/clang-wasm';

let compiler;
async function load(assets) {
  // Scope the compiler's asset loader to this worker. No network or file:// fetches.
  const baseUrl = 'https://fieldnotes.invalid/';
  globalThis.fetch = async input => {
    const url = new URL(input.url || input);
    const key = url.pathname.slice(1);
    if (url.origin + '/' !== baseUrl || !Object.hasOwn(assets, key)) {
      throw Error(`Unknown compiler resource: ${key}`);
    }
    const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(assets[key])
      : Uint8Array.from(atob(assets[key]), c => c.charCodeAt(0));
    return new Response(bytes);
  };
  return createCompiler('cpp', {baseUrl, std:'gnu++17', compileArgs:['-std=c++17']});
}
globalThis.onmessage = async ({data}) => {
  try {
    if (!compiler) compiler = await load(JSON.parse(data.assets));
    postMessage({status:'Compiling & running…'});
    const result = await compiler.run(data.code, data.input ?? '');
    postMessage({result: {...result, output:result.output.slice(0, 64000), stdout:'', stderr:''}});
  } catch (error) {
    postMessage({error:error.message});
  }
};
