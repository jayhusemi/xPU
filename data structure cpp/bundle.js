import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

export const read = path => readFileSync(path, 'utf8');
export const encode = path => readFileSync(path).toString('base64');
export async function bundle(entry) {
  const result = await build({
    entryPoints: [entry], write: false, bundle: true, minify: true,
    platform: 'browser', format: 'iife', target: 'es2022',
  });
  return result.outputFiles[0].text;
}
export function assets() {
  const root = 'node_modules/@live-codes/clang-wasm/assets/';
  const manifest = 'runtime-manifest.v1.json';
  const {compiler} = JSON.parse(read(root + manifest));
  const names = [manifest, ...['clang','lld','memfs','sysroot'].map(k => compiler[k].asset)];
  return JSON.stringify(Object.fromEntries(names.map(k => [k, encode(root + k)])));
}
