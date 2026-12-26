// یک فایل HTML تکی برای امتحان بازی با دابل‌کلیک (بدون سرور): dist/abadi-preview.html
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../public/', import.meta.url);
const read = p => readFileSync(new URL(p, root));
const js = (await build({ entryPoints: [fileURLToPath(new URL('js/main.js', root))], bundle: true, write: false, format: 'iife', charset: 'utf8' })).outputFiles[0].text;
const font = read('assets/fonts/AradVF.woff2').toString('base64');
const css = ['base', 'screens', 'game'].map(n => read(`css/${n}.css`).toString()).join('\n')
    .replace('../assets/fonts/AradVF.woff2', 'data:font/woff2;base64,' + font);
const html = read('index.html').toString()
    .replace(/\s*<link rel="(preload|stylesheet)"[^>]*>/g, '')
    .replace(/\s*<script[^>]*><\/script>/g, '')
    .replace('</head>', () => `<style>${css}</style>\n</head>`)
    .replace('</body>', () => `<script>${js.replace(/<\/script/g, '<\\/script')}</script>\n</body>`);
mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('../dist/abadi-preview.html', import.meta.url), html);
