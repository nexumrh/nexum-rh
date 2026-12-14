// Partes comuns de dividir.mjs e montar.mjs.
import { createRequire } from 'module';
const req = createRequire(import.meta.url);
let terser;
try { terser = req('terser'); } catch { terser = req('/home/claude/ferramentas/node/node_modules/terser/main.js'); }
let acornMod; try { acornMod = req('acorn'); } catch { acornMod = req('/home/claude/ferramentas/node/node_modules/acorn/dist/acorn.js'); }
export const acorn = acornMod;
export const MIN = { compress: false, mangle: false, format: { comments: 'all', quote_style: 3, wrap_func_args: true } };
export const BONITO = { compress: false, mangle: false, format: { beautify: true, comments: 'all', quote_style: 3 } };
export const minify = async (src, op) => (await terser.minify(src, op)).code;
export const RE_SCRIPT = /<script>([\s\S]*?)<\/script>/g;
export const RE_PARTE = /<script>(\s*)\/\*@parte ([\w./-]+)\*\/(\s*)<\/script>/g;
