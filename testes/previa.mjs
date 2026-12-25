// Monta uma página única, para mostrar o site sem publicar. Lê o site local (npm run dev) já com os exemplos.
// Uso: node testes/previa.mjs saida.html
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
const B = 'http://localhost:8787', ler = (f) => readFileSync(new URL('../site/' + f, import.meta.url), 'utf8');
const paginas = {}, fila = ['/'];
const pedaco = (h, a, b) => h.slice(h.indexOf(a) + a.length, h.indexOf(b));
let topo = '', rodape = '';
while (fila.length) {
  const u = fila.shift(); if (paginas[u]) continue;
  const h = await (await fetch(B + u)).text();
  if (!topo) { topo = '<header' + pedaco(h, '<header', '</header>') + '</header>'; rodape = '<footer' + pedaco(h, '<footer', '</footer>') + '</footer>'; }
  const m = pedaco(h, '<main id="conteudo">', '</main>');
  paginas[u] = { t: pedaco(h, '<title>', '</title>'), c: (h.match(/<a href="([^"]+)" aria-current/) || [])[1] || '', m };
  for (const x of (h + m).matchAll(/href="(\/(?:oferta|categoria|tipo|marca)\/[^"?#]+|\/(?:sobre|transparencia|privacidade|termos|voltagem))"/g)) if (!paginas[x[1]]) fila.push(x[1]);
}
const ofertas = await (await fetch(B + '/api/ofertas')).json();
for (const o of ofertas) for (const r of ['/oferta/' + o.slug]) if (!paginas[r]) { const h = await (await fetch(B + r)).text(); paginas[r] = { t: pedaco(h, '<title>', '</title>'), c: (h.match(/<a href="([^"]+)" aria-current/) || [])[1] || '', m: pedaco(h, '<main id="conteudo">', '</main>') }; }
const js = (await build({ entryPoints: [new URL('../site/js/site.js', import.meta.url).pathname], bundle: true, write: false, format: 'esm', charset: 'utf8', legalComments: 'none' })).outputFiles[0].text;
const fonte = readFileSync(new URL('../site/fonts/archivo.woff2', import.meta.url)).toString('base64');
const limpa = (s) => s.replaceAll('/img/eletros.svg#', '#');
const dados = limpa(JSON.stringify({ paginas, ofertas })).replace(/</g, '\\u003c');
const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Prévia do Choque de Preço</title>
<meta name="claude:search" content="Prévia navegável de um site brasileiro de ofertas de eletrodomésticos, com produtos, marcas e preços inventados. A pessoa escolhe a tomada da casa, 127 V ou 220 V, filtra as ofertas, compara lojas e vê histórico de preço. Visual branco com tomadas desenhadas em branco e vermelho.">
<style>${ler('css/site.css').replace('/fonts/archivo.woff2', 'data:font/woff2;base64,' + fonte)}
:root{color-scheme:light}.previa-aviso{background:#fdf1c4;color:#1c2b34;padding:9px 16px;text-align:center;font-size:.92rem}.previa-nota{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#1c2b34;color:#fff;padding:12px 20px;border-radius:4px;font-weight:600;z-index:9;width:max-content;max-width:92vw}</style></head><body>
<div hidden>${ler('img/eletros.svg')}</div>
<p class="previa-aviso">Prévia: os produtos, as marcas e os preços são inventados.</p>
${topo}<main id="conteudo">${limpa(paginas['/'].m)}</main>${rodape}
<div class="previa-nota" role="status" hidden></div>
<script type="application/json" id="previa-dados">${dados}</script>
<script type="module">
const PREVIA = JSON.parse(document.getElementById('previa-dados').textContent), nota = document.querySelector('.previa-nota');
let relogio;
const avisar = (t) => { nota.textContent = t; nota.hidden = false; clearTimeout(relogio); relogio = setTimeout(() => { nota.hidden = true; }, 2600); };
// sem servidor aqui: as respostas vêm dos dados desta página
const fetch = async (rota) => ({ ok: true, json: async () => rota === '/api/ofertas' ? structuredClone(PREVIA.ofertas) : { ok: true } });
const navigator = { sendBeacon: () => true, clipboard: self.navigator.clipboard };
const history = { replaceState() {} };
function iniciar() {
${limpa(js)}
}
function ir(caminho, busca) {
  const [p, q] = caminho.split('?'), pg = PREVIA.paginas[p]; if (!pg) { avisar('Esta página não entrou na prévia.'); return; }
  const v = new URLSearchParams(q || '').get('v');
  try { if (v) localStorage.setItem('tomada', v); } catch (e) { /* sem armazenamento */ }
  document.getElementById('conteudo').innerHTML = pg.m;
  document.querySelectorAll('.secoes a').forEach((a) => a.getAttribute('href') === pg.c ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  iniciar();
  if (busca) { const f = document.getElementById('filtros'), i = document.createElement('input'); i.type = 'hidden'; i.name = 'q'; i.value = busca; f.append(i); f.dispatchEvent(new Event('submit', { cancelable: true })); document.getElementById('ofertas').scrollIntoView(); }
  else scrollTo(0, 0);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]'); if (!a || a.classList.contains('soquete')) return;
  const h = a.getAttribute('href');
  if (a.dataset.clique) { e.preventDefault(); avisar('No site publicado, este botão abre a loja com o seu link de afiliado.'); }
  else if (h.startsWith('/')) { e.preventDefault(); ir(h); }
  else if (/^(https|mailto):/.test(h)) { e.preventDefault(); avisar('Link de exemplo.'); }
});
document.querySelector('.busca').addEventListener('submit', (e) => { e.preventDefault(); const q = document.getElementById('q').value.trim(); if (q) ir('/', q); });
iniciar();
</script></body></html>`;
writeFileSync(process.argv[2] || 'previa.html', html);
console.log(Object.keys(paginas).length + ' páginas, ' + Math.round(html.length / 1024) + ' KB');
