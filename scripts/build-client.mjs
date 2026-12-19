import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const outFile = join(rootDir, 'client', 'client.js');

mkdirSync(dirname(outFile), { recursive: true });

const result = await esbuild.build({
  entryPoints: [join(rootDir, 'src', 'client', 'index.tsx')],
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'browser',
  target: ['es2022'],
  jsx: 'automatic',
  external: [
    'react',
    'react-dom',
    'react/jsx-runtime',
    'react/jsx-dev-runtime',
    '@deepseek-ai/*',
  ],
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  minify: false,
  sourcemap: false,
});

const rawCode = result.outputFiles[0].text;
const wrapped = [
  'window.__ModuleLoader__.load({ id: "dsh-touguji", factory: (require) => {',
  '  var module = { exports: {} };',
  '  var exports = module.exports;',
  '  Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });',
  rawCode,
  '  return module.exports;',
  '}});',
  '',
].join('\n');

writeFileSync(outFile, wrapped, 'utf8');
console.log(`Built ${outFile} (${Buffer.byteLength(wrapped, 'utf8')} bytes)`);
