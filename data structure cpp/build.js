import {readdirSync, writeFileSync} from 'node:fs';
import {assets, bundle, read, encode} from './bundle.js';

const fonts = [
  ['DM Sans','@fontsource-variable/dm-sans','wght'],
  ['Source Serif','@fontsource-variable/source-serif-4','wght'],
  ['Plex Mono','@fontsource/ibm-plex-mono','400'],
].map(([family,pkg,weight])=>{
  const file = `${pkg.split('/')[1]}-latin-${weight}-normal.woff2`;
  return `@font-face{font-family:"${family}";font-weight:${weight==='wght'?'100 900':400};font-display:swap;src:url(data:font/woff2;base64,${encode(`node_modules/${pkg}/files/${file}`)}) format("woff2")}`;
}).join('\n');
const licenses = Object.entries(JSON.parse(read('package-lock.json')).packages)
  .filter(([path,pkg])=>path && !pkg.dev && !path.includes('esbuild'))
  .flatMap(([path])=>readdirSync(path).filter(file=>/^(LICENSE|THIRD-PARTY-NOTICES)/.test(file))
    .map(file=>`${path.slice(13)} · ${file}\n${read(path+'/'+file)}`))
  .join('\n\n');
const [compiler,reader] = await Promise.all([bundle('compiler.js'),bundle('reader.js')]);
const html = `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>C++ Fieldnotes · Data Structures &amp; Algorithms</title>
<style>${fonts}\n${read('style.css')}</style>
</head><body>
<noscript>Enable JavaScript to read this interactive C++ book and use its offline compiler.</noscript>
<div id="app"></div>
<script type="application/json" id="licenses">${JSON.stringify(licenses).replaceAll('<','\\u003c')}</script>
<script type="text/plain" id="compiler">${compiler}</script>
<script type="application/json" id="assets">${assets()}</script>
<script>${reader}</script>
</body></html>`;
writeFileSync('index.html', html);
console.log(`Wrote offline index.html (${(Buffer.byteLength(html)/1e6).toFixed(1)} MB)`);
