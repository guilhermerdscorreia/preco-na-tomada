// Interação das páginas públicas: tomada da casa, filtros sem recarregar, contagem de cliques e pedidos.
import { montarLista, escreverFiltros, lerFiltros, pecaHTML, destaqueHTML, TIPOS, VOLTAGENS, slugify } from './nucleo.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const guardar = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) { /* navegador sem armazenamento */ } };
const ler = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const enviar = (rota, corpo) => { const t = JSON.stringify(corpo); try { if (navigator.sendBeacon && navigator.sendBeacon(rota, t)) return; } catch (e) { /* usa o fetch */ } fetch(rota, { method: 'POST', body: t, keepalive: true }).catch(() => {}); };
document.documentElement.classList.add('com-js');

/* ---------- prateleira ---------- */
const prat = $('#prateleira'), form = $('#filtros');
if (prat && form) {
  const POR = Number(prat.dataset.pagina), base = prat.dataset.base, recorte = prat.dataset.recorte, cod = base.split('/').pop();
  let todas = null, grupos = [], mostrando = POR;
  const buscar = async () => {
    if (todas) return todas;
    const r = await fetch('/api/ofertas');
    if (!r.ok) throw new Error('sem ofertas');
    const l = await r.json();
    todas = l.filter((o) => recorte === 'categoria' ? TIPOS[o.tipo].categoria === cod : recorte === 'tipo' ? o.tipo === cod : recorte === 'marca' ? slugify(o.marca) === cod : true);
    return todas;
  };
  const estado = () => lerFiltros(new URLSearchParams(new FormData(form)));
  const marcar = (v) => $$('.soquete').forEach((s) => s.setAttribute('aria-pressed', String(s.dataset.volt === v)));
  const desenhar = () => {
    prat.innerHTML = grupos.length ? grupos.slice(0, mostrando).map(pecaHTML).join('') :
      '<div class="vazio"><p><strong>Nenhuma oferta com esses filtros agora.</strong></p><p>Tente outra faixa de preço ou outra loja.</p><button class="botao-leve" type="button" id="limpar">Limpar filtros</button></div>';
    $('#mais').hidden = grupos.length <= mostrando;
  };
  const aplicar = async () => {
    const f = estado();
    marcar(f.v);
    let r;
    try { r = montarLista(await buscar(), f, base === '/'); } catch (e) { location.href = base + escreverFiltros(f); return; }
    grupos = r.grupos;
    const dest = $('#destaque'); if (dest) dest.innerHTML = r.destaque ? destaqueHTML(r.destaque) : '';
    mostrando = POR;
    history.replaceState(null, '', base + escreverFiltros(f));
    $('#contagem').textContent = r.total + (r.total === 1 ? ' produto' : ' produtos') + (f.v ? ' para tomada de ' + VOLTAGENS[f.v] : '');
    desenhar();
  };
  const escolherVolt = (v) => { const r = form.querySelector('input[name=v][value="' + v + '"]'); if (r) r.checked = true; guardar('tomada', v); return aplicar(); };

  form.addEventListener('submit', (e) => { e.preventDefault(); aplicar(); });
  form.addEventListener('change', (e) => { if (e.target.name === 'v') guardar('tomada', e.target.value); aplicar(); });
  $$('.soquete').forEach((s) => {
    const tocar = (e) => { e.preventDefault(); escolherVolt(s.getAttribute('aria-pressed') === 'true' ? '' : s.dataset.volt); };
    s.addEventListener('click', tocar);
    s.addEventListener('keydown', (e) => { if (e.key === ' ') tocar(e); });
  });
  $('#mais button').addEventListener('click', async () => { if (!grupos.length) { try { grupos = montarLista(await buscar(), estado(), base === '/').grupos; } catch (e) { return; } } mostrando += POR; desenhar(); });
  prat.addEventListener('click', (e) => { if (e.target.id !== 'limpar') return; const v = estado().v; form.reset(); $$('select', form).forEach((s) => { s.selectedIndex = 0; }); const q = form.querySelector('[name=q]'); if (q) q.remove(); escolherVolt(v); });

  // quem já escolheu a voltagem encontra o site filtrado na próxima visita
  const naUrl = new URLSearchParams(location.search).get('v'), salva = ler('tomada');
  if (naUrl) guardar('tomada', naUrl === '127' || naUrl === '220' ? naUrl : '');
  else if (salva === '127' || salva === '220') escolherVolt(salva);
}

/* ---------- início ainda sem ofertas: a tomada escolhida também fica guardada ---------- */
if (!form) {
  const soq = $$('.soquete'), marcar = (v) => soq.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.volt === v)));
  const u = new URLSearchParams(location.search).get('v');
  if (u === '127' || u === '220') guardar('tomada', u);
  if (soq.length && ler('tomada')) marcar(ler('tomada'));
  soq.forEach((x) => {
    const tocar = (e) => { e.preventDefault(); const v = x.getAttribute('aria-pressed') === 'true' ? '' : x.dataset.volt; guardar('tomada', v); marcar(v); };
    x.addEventListener('click', tocar);
    x.addEventListener('keydown', (e) => { if (e.key === ' ') tocar(e); });
  });
}

/* ---------- página do produto: avisa se não serve na tomada da casa ---------- */
const alerta = $('#alerta-volt'), casa = ler('tomada');
if (alerta && (casa === '127' || casa === '220')) {
  const op = JSON.parse(alerta.dataset.opcoes), serve = (x) => !x.v.length || x.v.includes(casa) || x.v.includes('bivolt');
  if (op.length && !serve(op[0])) {
    const outra = op.find(serve), diz = op[0].v.map((x) => VOLTAGENS[x]).join(' e ');
    alerta.textContent = 'Atenção: este preço é da versão ' + diz + ' e a sua tomada é ' + VOLTAGENS[casa] + '. ' +
      (outra ? 'A versão ' + VOLTAGENS[casa] + ' está ' + outra.na + (outra.preco ? ' por ' + outra.preco : '') + '. Veja a tabela “Preço em cada loja”.' : 'Não temos oferta para a sua tomada agora.');
    alerta.hidden = false;
  }
}

/* ---------- cupom, pedidos, contagens ---------- */
document.addEventListener('click', async (e) => {
  const c = e.target.closest('[data-copiar]');
  if (c) { try { await navigator.clipboard.writeText(c.dataset.copiar); const t = c.textContent; c.textContent = 'Copiado'; setTimeout(() => { c.textContent = t; }, 1600); } catch (x) { /* a pessoa copia à mão */ } }
});
for (const tipo of ['click', 'auxclick']) document.addEventListener(tipo, (e) => {
  if (tipo === 'auxclick' && e.button !== 1) return;
  const a = e.target.closest('a[data-clique]');
  if (a) enviar('/api/clique', { id: a.dataset.clique, lugar: a.dataset.lugar });
}, true);

const pedir = $('#pedir');
if (pedir) pedir.addEventListener('submit', async (e) => {
  e.preventDefault();
  const resp = $('.pedir-resposta', pedir), campo = $('#pedir-texto');
  try {
    const r = await fetch('/api/pedido', { method: 'POST', body: JSON.stringify({ texto: campo.value }) }), d = await r.json();
    resp.textContent = d.erro || 'Pedido anotado: ' + campo.value.trim() + '.';
    if (d.ok) campo.value = '';
  } catch (x) { resp.textContent = 'O pedido não foi enviado. Confira a internet e tente de novo.'; }
});

(() => {
  if (ler('visitou') === sessaoDeHoje()) return;
  const h = document.referrer ? new URL(document.referrer).hostname : '', u = new URLSearchParams(location.search).get('utm_source') || '';
  if (h === location.hostname) return;
  const x = (h + ' ' + u).toLowerCase();
  const origem = [[/google\./, 'google'], [/bing\./, 'bing'], [/duckduckgo|yahoo|ecosia/, 'outra-busca'], [/chatgpt|openai|perplexity|gemini|copilot|claude/, 'ia'], [/instagram/, 'instagram'], [/facebook|fb\./, 'facebook'], [/whatsapp|wa\.me/, 'whatsapp'],
    [/telegram|t\.me/, 'telegram'], [/youtu/, 'youtube'], [/tiktok/, 'tiktok'], [/pinterest/, 'pinterest']].find((r) => r[0].test(x));
  enviar('/api/visita', { origem: origem ? origem[1] : h ? 'outro-site' : 'direto', volta: !!ler('visitou') });
  guardar('visitou', sessaoDeHoje());
  function sessaoDeHoje() { return new Date().toISOString().slice(0, 10); }
})();
