// Painel: cadastro, conferência de preço, pedidos, números e configurações.
import { CATEGORIAS, TIPOS, LOJAS, VOLTAGENS, HORAS_CONFERIR, HORAS_VALIDADE, DIAS_NO_AR, esc, reais, numero, semAcento, quando, horasDesde, precoVencido, ehPublica, corte,
  arrumarOferta, agrupar, pecaHTML, fotoHTML, fotoPermitida, linkFinal, lojaDoLink, problemaNoLink, lerTitulo, lerPagina, limparNome, avisosDaOferta, parcelasTexto } from './nucleo.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let D = { ofertas: [], config: {}, pedidos: [], cliques: [], lugares: [], visitas: [], postados: [], recursos: {} };

/* ---------- conversa com o servidor ---------- */
let timer;
function recado(t, ruim) { const r = $('#recado'); r.textContent = t; r.className = ruim ? 'ruim' : ''; r.hidden = false; clearTimeout(timer); timer = setTimeout(() => { r.hidden = true; }, ruim ? 7000 : 3000); }
async function mandar(rota, corpo) {
  let r, d;
  try { r = await fetch('/admin/api/' + rota, { method: 'POST', headers: { 'x-painel': '1', 'content-type': 'application/json' }, body: JSON.stringify(corpo) }); d = await r.json(); }
  catch (e) { recado('Não salvou. Confira a internet e tente de novo.', true); return null; }
  if (d.erros || d.erro) { recado((d.erros || [d.erro]).join(' '), true); return null; }
  return d;
}
async function carregar() {
  try { const r = await fetch('/admin/api/dados', { cache: 'no-store' }); if (!r.ok) throw new Error(); D = await r.json(); }
  catch (e) { recado('Não foi possível carregar os dados. Atualize a página.', true); return; }
  desenhar();
}
const trocar = (o) => { const i = D.ofertas.findIndex((x) => x.id === o.id); if (i < 0) D.ofertas.unshift(o); else D.ofertas[i] = { ...D.ofertas[i], ...o }; };

/* ---------- abas ---------- */
const ABAS = ['ofertas', 'adicionar', 'pedidos', 'numeros', 'config'];
function aba() {
  const a = ABAS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'ofertas';
  ABAS.forEach((x) => { $('#aba-' + x).hidden = x !== a; });
  $$('#abas a').forEach((l) => { l.getAttribute('href') === '#' + a ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'); });
}
addEventListener('hashchange', () => { aba(); scrollTo(0, 0); });
const abrir = (a) => { location.hash = a; };

function desenhar() {
  const ar = D.ofertas.filter(ehPublica), conf = ar.filter((o) => horasDesde(o.conferidoEm) > HORAS_CONFERIR);
  $('#resumo').innerHTML = '<strong>' + ar.length + '</strong> no ar' + (conf.length ? ', <strong>' + conf.length + '</strong> para conferir hoje' : '');
  $('#n-pedidos').textContent = D.pedidos.length ? '(' + D.pedidos.length + ')' : '';
  $('#bt-catalogo').hidden = !D.recursos.catalogo;
  $('#tg-estado').textContent = D.recursos.telegram ? 'O robô já está ligado ao site. Falta só escolher o canal, se ainda não escolheu.' : 'Para funcionar, crie um robô no @BotFather e guarde o código dele no Cloudflare como TELEGRAM_BOT_TOKEN.';
  $('#senha-curta').hidden = !D.recursos.senhaCurta;
  listaOfertas(); listaPedidos(); numeros(); previa();
}

/* ---------- lista e conferência ---------- */
function listaOfertas() {
  const q = semAcento($('#busca-of').value).split(/\s+/).filter(Boolean), modo = $('#filtro-of').value;
  const l = D.ofertas.filter((o) => (modo === 'todas' || (modo === 'fora' ? !ehPublica(o) : ehPublica(o) && (modo !== 'conferir' || horasDesde(o.conferidoEm) > HORAS_CONFERIR))) &&
    ((t) => q.every((x) => t.includes(x)))(semAcento([o.titulo, o.marca, o.modelo, o.loja, (TIPOS[o.tipo] || {}).nome].join(' ')))).sort((a, b) => Date.parse(a.conferidoEm) - Date.parse(b.conferidoEm));
  const cl = new Map(D.cliques.map((c) => [c.id, c.semana])), post = new Map(D.postados.map((p) => [p.id, p.em]));
  $('#lista-of').innerHTML = l.map((o) => {
    const h = horasDesde(o.conferidoEm), estado = o.acabou ? '<b>Marcada como acabou</b>' : h > DIAS_NO_AR * 24 ? '<b>Fora do ar: sem conferência há mais de ' + DIAS_NO_AR + ' dias</b>' : h > HORAS_VALIDADE ? '<b>Preço escondido: confira de novo</b>' : h > HORAS_CONFERIR ? '<b>Conferir hoje</b>' : '<span class="no-ar">No ar</span>';
    return '<div class="of" data-id="' + esc(o.id) + '"><div class="of-foto">' + fotoHTML(o) + '</div><div><p class="of-nome"><a href="/oferta/' + esc(o.slug) + '" target="_blank" rel="noopener">' + esc(o.titulo) + '</a></p><p class="of-info">' + estado + '<span>' + esc(o.loja) + '</span><span>' + (o.voltagens.map((v) => VOLTAGENS[v]).join(' e ') || 'sem voltagem') + '</span>' +
      (corte(o) ? '<span>-' + corte(o) + '%</span>' : '') + '<span>conferido ' + quando(o.conferidoEm) + '</span>' + (cl.get(o.id) ? '<span>' + cl.get(o.id) + ' toques em 7 dias</span>' : '') + ((n) => (n ? '<button type="button" class="rever" data-a="editar">' + n + (n === 1 ? ' ponto' : ' pontos') + ' para rever</button>' : ''))(o.acabou ? 0 : avisosDaOferta(o).length) + (post.has(o.id) ? '<span>no Telegram ' + quando(post.get(o.id)) + '</span>' : '') + '</p></div>' +
      '<form class="of-preco"><label class="so-leitor" for="p-' + o.id + '">Preço de agora</label><input id="p-' + o.id + '" inputmode="decimal" value="' + String(o.preco.toFixed(2)).replace('.', ',') + '"><button class="botao" type="submit">Conferi</button></form>' +
      '<div class="of-acoes"><a href="' + esc(linkFinal(o, D.config) || '#') + '" target="_blank" rel="noopener">Abrir na loja</a><button type="button" data-a="editar">Editar</button><button type="button" data-a="loja">Adicionar outra loja</button><button type="button" data-a="zap">Copiar para WhatsApp</button>' +
      (D.recursos.telegram ? '<button type="button" data-a="postar">Postar no Telegram</button>' : '') + (o.acabou ? '' : '<button type="button" data-a="acabou">Acabou</button>') + '<button type="button" class="perigo" data-a="apagar">Apagar</button></div></div>';
  }).join('') || '<p class="nada">' + (D.ofertas.length ? 'Nenhuma oferta aqui com esse filtro.' : 'Nenhuma oferta ainda. <a href="#adicionar">Adicione a primeira</a>.') + '</p>';
}
$('#busca-of').addEventListener('input', listaOfertas); $('#filtro-of').addEventListener('change', listaOfertas);
$('#lista-of').addEventListener('focusin', (e) => { if (e.target.matches('.of-preco input')) e.target.select(); });
$('#lista-of').addEventListener('submit', async (e) => {
  e.preventDefault();
  const linha = e.target.closest('.of'), id = linha.dataset.id, o = D.ofertas.find((x) => x.id === id), preco = numero(e.target.querySelector('input').value), prox = linha.nextElementSibling && linha.nextElementSibling.dataset.id;
  if (!(preco > 0)) { recado('Digite o preço, por exemplo 329,90.', true); return; }
  if ((preco > o.preco * 3 || preco < o.preco / 3) && !confirm('O preço vai de ' + reais(o.preco) + ' para ' + reais(preco) + '. Está certo?')) return;
  const mudou = preco !== o.preco, r = await mandar('conferir', { id, preco });
  if (!r) return;
  trocar(r.oferta); desenhar(); recado(mudou ? 'Preço atualizado: ' + reais(preco) + (o.parcelas ? '. As parcelas antigas foram retiradas.' : '') : 'Preço confirmado.');
  const c = prox && document.getElementById('p-' + prox); if (c) c.focus();
});
$('#lista-of').addEventListener('click', async (e) => {
  const a = e.target.dataset && e.target.dataset.a; if (!a) return;
  const o = D.ofertas.find((x) => x.id === e.target.closest('.of').dataset.id);
  if (a === 'editar') { preencher(o); abrir('adicionar'); }
  if (a === 'loja') { preencher({ ...o, id: '', criadoEm: '', loja: '', link: '', preco: 0, antes: o.antes, parcelas: null, cupom: '', condicao: '', aviso: '', destaque: false }); abrir('adicionar'); $('#f-link').focus(); }
  if (a === 'zap') { try { await navigator.clipboard.writeText(textoZap(o)); recado('Texto copiado. Cole no canal do WhatsApp.'); } catch (x) { recado('O navegador não deixou copiar.', true); } }
  if (a === 'postar' && confirm('Postar agora no canal ' + (D.config.telegramChat || '') + '?\n\n' + o.titulo)) { if (await mandar('postar', { id: o.id })) { recado('Postado no Telegram.'); carregar(); } }
  if (a === 'acabou') { const r = await mandar('conferir', { id: o.id, acabou: true }); if (r) { trocar(r.oferta); desenhar(); recado('A oferta saiu da lista. A página dela continua com o histórico.'); } }
  if (a === 'apagar' && confirm('Apagar de vez esta oferta e o histórico de preço dela?\n\n' + o.titulo + '\n\nSe a oferta só acabou, prefira o botão Acabou.')) { if (await mandar('apagar', { id: o.id })) { D.ofertas = D.ofertas.filter((x) => x.id !== o.id); desenhar(); recado('Oferta apagada.'); } }
});
function textoZap(o) {
  const l = ['⚡ *' + o.titulo + '*', ''];
  if (o.voltagens.length) l.push('🔌 ' + o.voltagens.map((v) => VOLTAGENS[v]).join(' e '));
  l.push(o.antes ? 'De ~' + reais(o.antes) + '~ por *' + reais(o.preco) + '* (-' + corte(o) + '%)' : 'Por *' + reais(o.preco) + '*');
  const c = [o.condicao, parcelasTexto(o)].filter(Boolean).join(', '); if (c) l.push(c);
  if (o.cupom) l.push('🎟 Cupom: ' + o.cupom);
  l.push('', '👉 ' + linkFinal(o, D.config), '', '_O preço pode mudar a qualquer momento._');
  return l.join('\n');
}

/* ---------- formulário ---------- */
$('#f-tipo').innerHTML = '<option value="">Escolha</option>' + CATEGORIAS.map((c) => '<optgroup label="' + esc(c.titulo) + '">' + c.tipos.map((t) => '<option value="' + t[0] + '">' + esc(t[1]) + '</option>').join('') + '</optgroup>').join('');
$('#f-loja').innerHTML += Object.keys(LOJAS).map((l) => '<option>' + l + '</option>').join('');
const CAMPOS = ['id', 'criadoEm', 'link', 'titulo', 'marca', 'modelo', 'tipo', 'loja', 'condicao', 'cupom', 'foto', 'comentario', 'aviso'];
const lerForm = () => ({ ...Object.fromEntries(CAMPOS.map((k) => [k, $('#f-' + k).value.trim()])), preco: $('#f-preco').value, antes: $('#f-antes').value, destaque: $('#f-destaque').checked,
  voltagens: $$('[name=volt]:checked').map((x) => x.value), parcelas: { n: $('#f-n').value, valor: $('#f-valor').value, semJuros: $('#f-semJuros').checked },
  ficha: $('#f-ficha').value.split('\n').map((l) => { const i = l.indexOf(':'); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : null; }).filter(Boolean) });
const br = (n) => (n > 0 ? n.toFixed(2).replace('.', ',') : '');
function preencher(o) {
  CAMPOS.forEach((k) => { $('#f-' + k).value = o[k] || ''; });
  $('#f-preco').value = br(o.preco); $('#f-antes').value = br(o.antes); $('#f-destaque').checked = !!o.destaque;
  $$('[name=volt]').forEach((x) => { x.checked = (o.voltagens || []).includes(x.value); });
  $('#f-n').value = o.parcelas ? o.parcelas.n : ''; $('#f-valor').value = o.parcelas ? br(o.parcelas.valor) : ''; $('#f-semJuros').checked = o.parcelas ? o.parcelas.semJuros : true;
  $('#f-ficha').value = (o.ficha || []).map((f) => f[0] + ': ' + f[1]).join('\n');
  $('#tit-form').textContent = o.id ? 'Editar oferta' : 'Adicionar oferta'; $('#bt-salvar').textContent = o.id ? 'Salvar alterações' : 'Publicar oferta';
  $('#erros').hidden = true; $('#catalogo').hidden = true; $('#lido').hidden = true; $('#f-pagina').value = ''; conferirLink(); previa();
}
const limpar = () => preencher({});
$('#bt-limpar').addEventListener('click', limpar);
function conferirLink() {
  const v = $('#f-link').value.trim(), av = $('#aviso-link');
  if (!v) { av.hidden = true; return; }
  const loja = lojaDoLink(v); if (loja && !$('#f-loja').value) $('#f-loja').value = loja;
  const p = problemaNoLink({ link: v, loja: $('#f-loja').value }, D.config);
  av.textContent = p; av.hidden = !p;
}
function conferirFoto() {
  const v = $('#f-foto').value.trim(), av = $('#aviso-foto');
  const p = !v || v.startsWith('/foto/') || fotoPermitida(v) ? '' : /amazon/i.test(v) ? 'A Amazon não deixa copiar as fotos dela. Use a foto do Mercado Livre, do Magalu ou do site do fabricante.' : 'Este endereço não abre no site. Baixe a imagem e use Enviar foto.';
  av.textContent = p; av.hidden = !p;
}
$('#f-link').addEventListener('input', () => { const l = lojaDoLink($('#f-link').value.trim()); if (l) $('#f-loja').value = l; conferirLink(); });
$('#f-loja').addEventListener('change', conferirLink);
function lerNome() {
  const t = $('#f-titulo').value.trim(); if (!t) { recado('Cole o nome do produto primeiro.', true); return; }
  const r = lerTitulo(t);
  for (const k of ['marca', 'modelo', 'tipo']) if (r[k] && !$('#f-' + k).value) $('#f-' + k).value = r[k];
  if (r.voltagens.length && !$$('[name=volt]:checked').length) $$('[name=volt]').forEach((x) => { x.checked = r.voltagens.includes(x.value); });
  if (r.ficha.length && !$('#f-ficha').value.trim()) $('#f-ficha').value = r.ficha.map((f) => f[0] + ': ' + f[1]).join('\n');
  previa();
}
$('#bt-ler').addEventListener('click', () => { lerNome(); const t = $('#f-titulo').value.trim(); if (t) { $('#f-titulo').value = limparNome(t, $('#f-modelo').value.trim()); previa(); } });
/* texto da página da loja: preenche o que achar e diz o que faltou */
function lerTextoDaPagina() {
  const r = lerPagina($('#f-pagina').value), cx = $('#lido');
  if (!r.titulo && !r.preco) { cx.innerHTML = '<p class="alerta">Não achei nome nem preço nesse texto. Copie a partir do nome do produto, na página da loja.</p>'; cx.hidden = false; return; }
  const poe = (k, v) => { if (v) $('#f-' + k).value = v; return !!v; }, achei = [], falta = [], anota = (nome, ok) => (ok ? achei : falta).push(nome);
  if (r.link && !$('#f-link').value) $('#f-link').value = r.link;
  anota('nome', poe('titulo', r.titulo && limparNome(r.titulo, r.modelo))); anota('marca', poe('marca', r.marca)); anota('modelo', poe('modelo', r.modelo)); anota('tipo', poe('tipo', r.tipo));
  anota('preço', poe('preco', br(r.preco))); anota('preço de antes', poe('antes', br(r.antes))); anota('condição', poe('condicao', r.condicao)); if (poe('cupom', r.cupom)) achei.push('cupom');
  if (r.parcelas) { $('#f-n').value = r.parcelas.n; $('#f-valor').value = br(r.parcelas.valor); $('#f-semJuros').checked = r.parcelas.semJuros; } anota('parcelas', !!r.parcelas);
  if (r.voltagens.length) $$('[name=volt]').forEach((x) => { x.checked = r.voltagens.includes(x.value); }); anota('voltagem', r.voltagens.length > 0);
  if (r.ficha.length) $('#f-ficha').value = r.ficha.map((f) => f[0] + ': ' + f[1]).join('\n'); anota('ficha técnica', r.ficha.length > 0);
  cx.innerHTML = '<p><strong>Preenchi:</strong> ' + achei.join(', ') + '. Compare cada um com a loja.</p>' + (falta.length ? '<p><strong>Não achei:</strong> ' + falta.join(', ') + '.</p>' : '') + r.alertas.map((a) => '<p class="alerta">' + esc(a) + '</p>').join('') +
    (r.titulo && limparNome(r.titulo, r.modelo) !== r.titulo ? '<p>Encurtei o nome. <button type="button" id="nome-original">Usar o nome da loja</button></p>' : '');
  cx.hidden = false; $('#f-pagina').value = '';
  const b = $('#nome-original'); if (b) b.onclick = () => { $('#f-titulo').value = r.titulo.slice(0, 160); previa(); b.closest('p').remove(); };
  conferirLink(); previa(); if (!$('#f-link').value) $('#f-link').focus();
}
$('#f-pagina').addEventListener('input', () => { clearTimeout(lerTextoDaPagina.t); lerTextoDaPagina.t = setTimeout(() => { if ($('#f-pagina').value.trim().length > 25) lerTextoDaPagina(); }, 250); });
$('#f-titulo').addEventListener('paste', () => setTimeout(lerNome, 0));
$('#bt-catalogo').addEventListener('click', async () => {
  const link = $('#f-link').value, busca = /\/p\/MLB\d+/i.test(link) ? link : $('#f-titulo').value.trim(), cx = $('#catalogo');
  if (!busca) { recado('Escreva o nome ou o modelo do produto primeiro.', true); return; }
  cx.hidden = false; cx.innerHTML = '<p>Buscando no Mercado Livre...</p>';
  let d; try { d = await (await fetch('/admin/api/catalogo?q=' + encodeURIComponent(busca))).json(); } catch (e) { d = { erro: 'Não foi possível buscar agora.' }; }
  const l = d.produtos || [];
  cx.innerHTML = l.length ? l.map((p, i) => '<button type="button" data-i="' + i + '">' + (fotoPermitida(p.foto) ? '<img src="/foto?u=' + encodeURIComponent(p.foto) + '" alt="">' : '<span></span>') + '<span>' + esc(p.titulo) + '<small>' + esc([p.marca, p.modelo, p.voltagens.map((v) => VOLTAGENS[v]).join(' e ')].filter(Boolean).join(', ')) + '</small></span></button>').join('') : '<p>' + esc(d.erro || 'Nenhum produto parecido no catálogo. Tente só a marca e o modelo.') + '</p>';
  cx.onclick = (e) => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    const p = l[b.dataset.i], a = lerForm(), t = lerTitulo(p.titulo);
    preencher({ ...a, titulo: p.titulo, marca: p.marca || t.marca, modelo: p.modelo || t.modelo, tipo: t.tipo || a.tipo, voltagens: p.voltagens.length ? p.voltagens : t.voltagens, foto: p.foto, ficha: p.ficha, link: a.link || p.link, loja: a.loja || (a.link ? '' : 'Mercado Livre'), preco: numero(a.preco), antes: numero(a.antes), parcelas: numero(a.parcelas.n) ? { n: numero(a.parcelas.n), valor: numero(a.parcelas.valor), semJuros: a.parcelas.semJuros } : null });
    recado('Dados preenchidos. Agora falta o preço.'); $('#f-preco').focus();
  };
});
/* reduz a foto no próprio navegador antes de enviar */
$('#f-arquivo').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const im = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise((ok) => c.toBlob(ok, 'image/webp', 0.86));
    const r = await fetch('/admin/api/foto', { method: 'POST', headers: { 'x-painel': '1', 'content-type': b.type }, body: b }), d = await r.json();
    if (d.erro) throw new Error(d.erro);
    $('#f-foto').value = d.foto; conferirFoto(); previa(); recado('Foto enviada.');
  } catch (x) { recado(x.message || 'Não foi possível usar esta foto.', true); }
});
let AVISOS = [];
function mostrarAvisos(oferta) {
  const vazio = !oferta.titulo || !(oferta.preco > 0);
  AVISOS = vazio ? [] : avisosDaOferta(oferta);
  const cx = $('#avisos'); cx.hidden = !AVISOS.length;
  $('ul', cx).innerHTML = AVISOS.map((a, i) => '<li' + (a.grave ? ' class="grave"' : '') + '>' + esc(a.texto) + (a.rotulo ? '<br><button type="button" data-aviso="' + i + '">' + esc(a.rotulo) + '</button>' : '') + '</li>').join('');
}
$('#avisos').addEventListener('click', (e) => {
  const a = AVISOS[e.target.dataset.aviso]; if (!a) return;
  for (const k in a.corrige) $('#f-' + k).value = k === 'valor' ? br(a.corrige[k]) : a.corrige[k];
  previa();
});
function previa() {
  const { oferta } = arrumarOferta({ ...lerForm(), conferidoEm: new Date().toISOString() });
  mostrarAvisos(oferta);
  oferta.id = oferta.id || 'previa'; oferta.titulo = oferta.titulo || 'Nome do produto'; oferta.href = '#adicionar'; oferta.loja = oferta.loja || 'Amazon';
  if (!oferta.preco) oferta.preco = 0;
  $('#previa').innerHTML = pecaHTML(agrupar([oferta])[0]);
  $$('#previa a').forEach((a) => { a.removeAttribute('href'); a.removeAttribute('target'); });
}
$('#form').addEventListener('input', () => { conferirFoto(); previa(); });
$('#form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const b = { ...lerForm(), conferidoEm: new Date().toISOString() }, { erros } = arrumarOferta(b), cx = $('#erros');
  const igual = !b.id && D.ofertas.find((o) => ehPublica(o) && linkFinal(o, D.config) === linkFinal({ ...b }, D.config));
  if (igual && !erros.length) erros.push('Este link já está na oferta “' + igual.titulo + '”. Edite aquela em vez de criar outra.');
  cx.innerHTML = erros.map((x) => '<li>' + esc(x) + '</li>').join(''); cx.hidden = !erros.length;
  if (erros.length) return;
  const graves = AVISOS.filter((a) => a.grave);
  if (graves.length && !confirm('Antes de publicar:\n\n' + graves.map((a) => '• ' + a.texto).join('\n') + '\n\nPublicar mesmo assim?')) return;
  $('#bt-salvar').disabled = true;
  const r = await mandar('oferta', b);
  $('#bt-salvar').disabled = false;
  if (!r) return;
  recado(b.id ? 'Alterações salvas.' : 'Oferta publicada.'); limpar(); await carregar(); if (b.id) abrir('ofertas'); else $('#f-link').focus();
});

/* ---------- pedidos ---------- */
function listaPedidos() {
  $('#lista-pedidos').innerHTML = D.pedidos.length ? '<table class="tabela"><thead><tr><th>Produto</th><th class="n">Vezes</th><th>Último</th><th></th></tr></thead><tbody>' + D.pedidos.map((p) => '<tr><td>' + esc(p.texto) + '</td><td class="n">' + p.vezes + '</td><td>' + quando(p.ultimo) + '</td><td class="n"><button type="button" data-chave="' + esc(p.chave) + '">Já resolvi</button></td></tr>').join('') + '</tbody></table>' : '<p class="nada">Nenhum pedido por enquanto.</p>';
}
$('#lista-pedidos').addEventListener('click', async (e) => { const k = e.target.dataset.chave; if (k && await mandar('pedido-feito', { chave: k })) { D.pedidos = D.pedidos.filter((p) => p.chave !== k); desenhar(); } });

/* ---------- números ---------- */
const NOMES = { google: 'Google', bing: 'Bing', 'outra-busca': 'Outras buscas', ia: 'ChatGPT e outras IAs', instagram: 'Instagram', facebook: 'Facebook', whatsapp: 'WhatsApp', telegram: 'Telegram', youtube: 'YouTube', tiktok: 'TikTok', pinterest: 'Pinterest', 'outro-site': 'Outros sites', direto: 'Direto ou app',
  prateleira: 'Lista de ofertas', destaque: 'Oferta em destaque', produto: 'Página do produto', comparar: 'Tabela de lojas' };
function numeros() {
  const t = (tit, cab, l, vazio) => '<h2>' + tit + '</h2>' + (l.length ? '<table class="tabela"><thead><tr>' + cab.map((c, i) => '<th' + (i ? ' class="n"' : '') + '>' + c + '</th>').join('') + '</tr></thead><tbody>' + l.map((x) => '<tr>' + x.map((c, i) => '<td' + (i ? ' class="n"' : '') + '>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table>' : '<p class="nada">' + vazio + '</p>');
  const nome = new Map(D.ofertas.map((o) => [o.id, o.titulo + ' (' + o.loja + ')']));
  $('#numeros').innerHTML = t('De onde vêm as visitas', ['Origem', '7 dias', '30 dias', 'Já tinham vindo antes'], D.visitas.map((v) => [NOMES[v.origem] || v.origem, v.semana, v.mes, v.voltas]), 'As visitas aparecem aqui quando o site estiver no ar.') +
    t('Ofertas mais tocadas', ['Oferta', '7 dias', '30 dias'], D.cliques.slice().sort((a, b) => b.semana - a.semana || b.mes - a.mes).slice(0, 25).map((c) => [nome.get(c.id) || 'Oferta apagada', c.semana, c.mes]), 'Ninguém tocou em uma oferta ainda.') +
    t('Onde as pessoas tocam', ['Lugar', '7 dias'], D.lugares.map((l) => [NOMES[l.lugar] || l.lugar, l.n]), 'Sem toques nos últimos 7 dias.');
}

/* ---------- configurações ---------- */
function mostrarConfig() { for (const [k, v] of Object.entries(D.config)) { const c = $('#form-config [name=' + k + ']'); if (c) c.type === 'checkbox' ? c.checked = !!v : c.value = v; } }
$('#form-config').addEventListener('submit', async (e) => {
  e.preventDefault();
  const c = Object.fromEntries($$('[name]', e.target).map((x) => [x.name, x.type === 'checkbox' ? x.checked : x.value.trim()]));
  const r = await mandar('config', c); if (r) { D.config = r.config; mostrarConfig(); desenhar(); recado('Configurações salvas.'); }
});
$('#bt-copia').addEventListener('click', async () => {
  try { const b = await (await fetch('/admin/api/copia')).blob(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'copia-do-site-' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); } catch (e) { recado('Não foi possível baixar agora.', true); }
});
$('#arq-copia').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  let c; try { c = JSON.parse(await f.text()); } catch (x) { recado('Este arquivo não é uma cópia do site.', true); return; }
  if (!Array.isArray(c.ofertas) || !confirm('Restaurar ' + c.ofertas.length + ' ofertas? As que têm o mesmo código serão substituídas.')) return;
  const r = await mandar('restaurar', c); if (r) { recado(r.ofertas + ' ofertas restauradas.'); await carregar(); mostrarConfig(); }
});

aba(); limpar(); carregar().then(mostrarConfig);
