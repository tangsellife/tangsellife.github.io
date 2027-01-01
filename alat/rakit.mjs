// Merakit versi rilis: semua modul (termasuk three) jadi satu berkas kecil supaya HP tidak bolak-balik meminta puluhan berkas.
// Pakai: node alat/rakit.mjs [folder keluaran] [versi]
import { build } from 'esbuild'; import { cp, rm, readFile, writeFile, readdir, stat } from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const AKAR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), D = path.resolve(process.argv[2] || path.join(AKAR, 'dist')), V = (process.argv[3] || Date.now().toString(36)).slice(0, 8), S = path.join(AKAR, 'public');
await rm(D, { recursive: true, force: true }); await cp(S, D, { recursive: true }); await rm(path.join(D, 'js'), { recursive: true });
await build({ entryPoints: [path.join(S, 'js/main.js')], outfile: path.join(D, 'js/main.js'), bundle: true, minify: true, format: 'esm', target: 'es2022', legalComments: 'eof', logLevel: 'warning', plugins: [{ name: 'muat-belakangan', setup(b) { b.onLoad({ filter: /public[\\/]js[\\/].*\.js$/ }, async a => ({ contents: (await readFile(a.path, 'utf8')).replaceAll('import(`../', '(p=>import(p))(`../') })); } }] });
// model dan cahaya langit tetap dimuat belakangan; alamatnya relatif terhadap js/main.js
const ganti = async (f, a, b) => { const p = path.join(D, f), t = await readFile(p, 'utf8'); if (!a.test(t)) throw new Error('pola tidak ada di ' + f); await writeFile(p, t.replace(a, b)); };
await ganti('index.html', /<script type="importmap">[\s\S]*?<\/script>\n?/, ''); await ganti('index.html', /src="js\/main\.js"/, `src="js/main.js?v=${V}"`); await ganti('sw.js', /tangsel-\d+/, 'tangsel-' + V);
let n = 0, u = 0; for (const f of await readdir(D, { recursive: true })) { const s = await stat(path.join(D, f)); if (s.isFile()) { n++; u += s.size; } } console.log(`rakit ${V}: ${n} berkas, ${(u / 1e6).toFixed(1)} MB, main.js ${((await stat(path.join(D, 'js/main.js'))).size / 1e6).toFixed(2)} MB`);
