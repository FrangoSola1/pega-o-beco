import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const ler = caminho => readFileSync(new URL('../' + caminho, import.meta.url));
const html = ler('index.html').toString('utf8');
const jogo = ler('jogo.js').toString('utf8');

assert.match(html, /<meta http-equiv="Content-Security-Policy"[^>]*script-src 'self';/);
assert.doesNotMatch(html, /<script\b(?![^>]*\bsrc=)[^>]*>/i, 'Use arquivos JavaScript externos.');

for (const nome of ['three.min.js', 'miku.js', 'GLTFLoader.js']) {
  const esperado = 'sha384-' + createHash('sha384').update(ler(nome)).digest('base64');
  const escapar = valor => valor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const nomeExato = escapar(nome);
  const hashExato = escapar(esperado);
  const fonte = nome === 'GLTFLoader.js' ? jogo : html;
  const inclusao = nome === 'GLTFLoader.js'
    ? new RegExp(`s\\.integrity='${hashExato}';\\s+s\\.src='${nomeExato}';`)
    : new RegExp(`<script[^>]+src="${nomeExato}(?:\\?[^"\\s]*)?"[^>]+integrity="${hashExato}"`);
  assert.match(fonte, inclusao, `A integridade publicada de ${nome} diverge do arquivo. Use ${esperado}.`);
}
