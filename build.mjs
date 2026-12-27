import { build } from 'esbuild'; import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs';
mkdirSync('dist', { recursive: true }); cpSync('public', 'dist', { recursive: true });
const r = await build({ entryPoints: ['src/main.js'], bundle: true, format: 'iife', minify: true, target: 'es2022', write: false, legalComments: 'eof', charset: 'utf8' });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
// Schriften stecken in der Seite: beim Spielen wird nichts von fremden Servern geladen
const face = (fam, pkg, w) => `@font-face{font-family:"${fam}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`).toString('base64')}) format("woff2")}`;
const fonts = [500, 600, 700].map(w => face('Barlow Condensed', 'barlow-condensed', w)).concat([400, 700].map(w => face('Courier Prime', 'courier-prime', w))).join('');
const url = (process.env.RENDER_EXTERNAL_URL || process.env.SITE_URL || '').replace(/\/$/, '');
const og = url ? `<meta property="og:url" content="${url}/"><meta property="og:image" content="${url}/vorschau.jpg"><meta name="twitter:card" content="summary_large_image">` : '';
writeFileSync('dist/index.html', readFileSync('src/index.html', 'utf8').replace('/*FONTS*/', () => fonts).replace('<!--OG-->', og).replace('/*BUNDLE*/', () => js)); console.log('dist/index.html', (js.length / 1024).toFixed(0) + ' KB Code', url || '(ohne feste Adresse)');
