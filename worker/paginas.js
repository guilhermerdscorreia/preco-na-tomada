// Páginas do site, montadas no servidor: chegam prontas para o visitante, para o Google e para a prévia no WhatsApp.
import { MARCA } from '../site/js/marca.js';
import {
  esc, reais, slugify, CATEGORIAS, TIPOS, LOJAS, ORDENS, VOLTAGENS, TOMADA, DIAS_HISTORICO, categoria, corte, precoVencido, quando, dataBR, diaSP,
  filtrar, montarLista, escreverFiltros, destaqueHTML, pecaHTML, precoHTML, nomeHTML, tomadasHTML, fotoHTML, fotoPermitida, parcelasTexto, linkLoja, botaoTexto
} from '../site/js/nucleo.js';

const VERSAO = '5';
const POR_PAGINA = 24;
const svgTomada = '<svg viewBox="0 0 40 26" aria-hidden="true">' + TOMADA + '</svg>';
const ld = (o) => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';
const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);

const ICONES = {
  whatsapp: ['WhatsApp', '<path d="M12 2.500a9.400 9.400 0 0 0-8.100 14.200L2.500 21.500l4.900-1.300A9.400 9.400 0 1 0 12 2.500zm0 17.100c-1.500 0-2.900-.4-4.100-1.100l-.3-.2-2.900.8.8-2.800-.2-.3A7.700 7.700 0 1 1 12 19.600zm4.300-5.800c-.2-.1-1.400-.7-1.600-.8-.2-.1-.4-.1-.5.1l-.7.900c-.1.200-.3.200-.5.100a6.300 6.300 0 0 1-3.100-2.700c-.2-.4.200-.4.700-1.300v-.4l-.8-1.800c-.2-.5-.4-.4-.5-.4h-.5c-.200 0-.4.1-.7.300-.8.900-1.100 2-.5 3.300.9 2 2.700 3.700 4.800 4.600 1.700.7 2.300.7 3.200.5.500-.1 1.400-.6 1.600-1.200.200-.5.200-1 .1-1.100z"/>'],
  telegram: ['Telegram', '<path d="M21.600 4.200 2.900 11.400c-.9.400-.9 1.100 0 1.400l4.700 1.500 1.800 5.700c.2.600.8.700 1.200.3l2.600-2.500 4.800 3.600c.6.300 1.200.1 1.400-.7l3-15.200c.2-1-.4-1.600-.8-1.300zM8.800 13.900l9.400-6c.400-.3.800 0 .4.300l-7.600 7-.3 3.200z"/>'],
  instagram: ['Instagram', '<path d="M7.500 2.500h9a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-9a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5zm0 1.800a3.200 3.200 0 0 0-3.200 3.200v9a3.200 3.200 0 0 0 3.200 3.200h9a3.200 3.200 0 0 0 3.200-3.200v-9a3.200 3.200 0 0 0-3.200-3.200zM12 7.300a4.700 4.700 0 1 1 0 9.400 4.700 4.700 0 0 1 0-9.400zm0 1.800a2.900 2.900 0 1 0 0 5.800 2.900 2.900 0 0 0 0-5.800zm5-3.200a1.100 1.100 0 1 1 0 2.200 1.100 1.100 0 0 1 0-2.200z"/>']
};
const canais = (cfg) => Object.keys(ICONES).filter((k) => /^https:\/\//.test(cfg[k] || '')).map((k) =>
  '<a class="canal" href="' + esc(cfg[k]) + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICONES[k][1] + '</svg>' + ICONES[k][0] + '</a>').join('');

/* moldura comum a todas as páginas */
export function moldura(p) {
  const cfg = p.cfg || {}, canonica = p.origem + (p.caminho || '/'), ativa = p.cat || '';
  return '<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + esc(p.titulo) + '</title><meta name="description" content="' + esc(p.desc) + '">' +
    (p.noindex || /\.workers\.dev$/.test(new URL(p.origem).hostname) ? '<meta name="robots" content="noindex, follow">' : '') +
    '<link rel="canonical" href="' + esc(canonica) + '"><meta property="og:type" content="website"><meta property="og:site_name" content="' + esc(MARCA.nome) + '"><meta property="og:locale" content="pt_BR">' +
    '<meta property="og:url" content="' + esc(canonica) + '"><meta property="og:title" content="' + esc(p.titulo) + '"><meta property="og:description" content="' + esc(p.desc) + '">' +
    '<meta property="og:image" content="' + esc(p.imagem || p.origem + '/img/og.png') + '"><meta name="twitter:card" content="' + (p.imagem ? 'summary' : 'summary_large_image') + '">' +
    '<meta name="theme-color" content="#ffffff"><link rel="icon" href="/img/icone.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/img/icone-180.png"><link rel="manifest" href="/manifest.json">' +
    '<link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/css/site.css?v=' + VERSAO + '">' + (p.lds || []).map(ld).join('') + '</head><body>' +
    '<a class="pular" href="#conteudo">Pular para o conteúdo</a>' +
    '<header class="topo"><div class="larg topo-linha"><a class="marca" href="/"><svg viewBox="0 0 40 26" aria-hidden="true">' + TOMADA + '</svg><span>' + esc(MARCA.nome) + '</span></a>' +
    '<form class="busca" action="/" role="search"><label class="so-leitor" for="q">Buscar produto</label><input id="q" name="q" type="search" placeholder="Busque por produto, marca ou modelo" value="' + esc(p.q || '') + '" autocomplete="off"><button type="submit">Buscar</button></form></div>' +
    '<nav class="larg secoes" aria-label="Categorias"><ul>' + CATEGORIAS.map((c) => '<li><a href="/categoria/' + c.cod + '"' + (ativa === c.cod ? ' aria-current="page"' : '') + '>' + esc(c.nome) + '</a></li>').join('') + '<li><a href="/voltagem"' + (ativa === 'voltagem' ? ' aria-current="page"' : '') + '>127 ou 220?</a></li></ul></nav></header>' +
    '<main id="conteudo">' + p.corpo + '</main>' +
    '<footer class="rodape"><div class="larg rodape-grade"><div><p class="rodape-marca">' + esc(MARCA.nome) + '</p><p>Você compra na loja, não aqui. Se comprar por um dos nossos links, a loja nos paga uma comissão e o seu preço continua o mesmo.</p>' +
    '<p>Como associado da Amazon, o ' + esc(MARCA.nome) + ' ganha com compras qualificadas.</p></div>' +
    '<nav aria-label="Sobre o site"><ul><li><a href="/sobre">Quem somos</a></li><li><a href="/transparencia">Como ganhamos dinheiro</a></li><li><a href="/voltagem">127 ou 220 volts?</a></li><li><a href="/privacidade">Privacidade</a></li><li><a href="/termos">Termos de uso</a></li></ul></nav>' +
    '<div class="rodape-canais">' + (canais(cfg) || '') + (cfg.email ? '<p><a href="mailto:' + esc(cfg.email) + '">' + esc(cfg.email) + '</a></p>' : '') + '</div></div></footer>' +
    '<script type="module" src="/js/site.js?v=' + VERSAO + '"></script></body></html>';
}

/* ---------- prateleira com filtros ---------- */
const FAIXAS = [100, 200, 300, 500, 1000, 2000, 3000, 5000];
function filtrosHTML(f, base, tipos, fixo) {
  const op = (v, t, sel) => '<option value="' + esc(v) + '"' + (String(sel) === String(v) ? ' selected' : '') + '>' + esc(t) + '</option>';
  return '<form class="filtros" id="filtros" action="' + base + '">' + (f.q ? '<input type="hidden" name="q" value="' + esc(f.q) + '">' : '') +
    '<fieldset class="chave"><legend>Minha tomada</legend>' + [['', 'Todas'], ['127', '127 V'], ['220', '220 V']].map((v) =>
      '<label class="chave-' + (v[0] || 'todas') + '"><input type="radio" name="v" value="' + v[0] + '"' + (f.v === v[0] ? ' checked' : '') + '><span>' + (v[0] ? svgTomada : '') + v[1] + '</span></label>').join('') + '</fieldset>' +
    (fixo === 'tipo' ? '' : '<label class="campo"><span>Produto</span><select name="tipo">' + op('', 'Todos', f.tipo) + tipos.map((t) => op(t.cod, t.plural + ' (' + t.n + ')', f.tipo)).join('') + '</select></label>') +
    '<label class="campo"><span>Loja</span><select name="loja">' + op('', 'Todas', f.loja) + Object.keys(LOJAS).map((l) => op(l, l, f.loja)).join('') + '</select></label>' +
    '<label class="campo"><span>Preço</span><select name="ate">' + op('', 'Qualquer', f.ate || '') + [...new Set(FAIXAS.concat(f.ate || []))].sort((a, b) => a - b).map((v) => op(v, 'Até R$ ' + v.toLocaleString('pt-BR'), f.ate || '')).join('') + '</select></label>' +
    '<label class="campo"><span>Ordem</span><select name="ordem">' + Object.keys(ORDENS).map((k) => op(k, ORDENS[k], f.ordem)).join('') + '</select></label>' +
    '<button class="botao-leve so-sem-js" type="submit">Filtrar</button></form>';
}
export function vazioHTML(f) {
  return '<div class="vazio"><p><strong>Nenhuma oferta com esses filtros agora.</strong></p><p>' + (f.v ? 'Tente outra faixa de preço ou outra loja. A voltagem ' + f.v + ' V continua valendo.' : 'Tente outra faixa de preço, outra loja ou outro nome.') + '</p></div>';
}
function prateleira(ix, lista, f, base, fixo) {
  // site ou categoria ainda sem nenhuma oferta: sem filtros, que não teriam o que filtrar
  if (!lista.length) return '<div class="vazio estreia"><p><strong>' + (base === '/' ? 'As primeiras ofertas estão sendo conferidas.' : 'Nenhuma oferta aqui por enquanto.') + '</strong></p><p>Diga abaixo o que você quer comprar e a gente procura.</p></div>';
  const { grupos, total } = montarLista(lista, f, base === '/');
  const cont = new Map();
  for (const o of lista) cont.set(o.tipo, (cont.get(o.tipo) || 0) + 1);
  const tipos = CATEGORIAS.flatMap((c) => c.tipos).filter((t) => cont.has(t[0])).map((t) => ({ cod: t[0], plural: t[2], n: cont.get(t[0]) }));
  return filtrosHTML(f, base, tipos, fixo) + '<p class="contagem" id="contagem" role="status">' + plural(total, 'produto', 'produtos') + '</p>' +
    '<div class="prateleira" id="prateleira" data-base="' + esc(base) + '" data-recorte="' + esc(fixo || '') + '" data-pagina="' + POR_PAGINA + '">' + (grupos.length ? grupos.slice(0, POR_PAGINA).map(pecaHTML).join('') : vazioHTML(f)) + '</div>' +
    '<p class="mais"' + (grupos.length > POR_PAGINA ? '' : ' hidden') + ' id="mais"><button class="botao-leve" type="button">Mostrar mais produtos</button></p>';
}

/* ---------- início ---------- */
const espelho = (f) => '<div class="espelho" role="group" aria-label="Voltagem da sua casa">' + ['127', '220'].map((v) =>
  '<a class="soquete soquete-' + v + '" href="/' + escreverFiltros({ ...f, v: f.v === v ? '' : v }) + '" data-volt="' + v + '" role="button" aria-pressed="' + (f.v === v) + '"><svg viewBox="0 0 120 84" aria-hidden="true">' +
  '<path class="s-borda" d="M27 5h66l23 37-23 37H27L4 42z"/><path class="s-fundo" d="M31 13h58l18 29-18 29H31L13 42z"/><circle class="s-furo" cx="35" cy="37" r="6.500"/><circle class="s-furo" cx="60" cy="49" r="6.500"/><circle class="s-furo" cx="85" cy="37" r="6.500"/>' +
  '<g class="s-plugue"><path d="M33 17h54l16 25-16 25H33L17 42z"/><path class="s-relevo" d="M41 27h38l9 15-9 15H41l-9-15z"/><circle class="s-fio" cx="60" cy="42" r="8"/></g></svg><strong>' + v + ' V</strong></a>').join('') + '</div>';

export function inicio(ix, f, origem) {
  const { destaque } = montarLista(ix.pub, f, true);
  const corpo = (f.q ? '<section class="larg cabeca"><h1>Resultados para “' + esc(f.q) + '”</h1></section>' :
    '<section class="abre"><div class="larg abre-grade"><div><h1>Qual é a tomada da sua casa?</h1><p>Toque na voltagem e o site mostra só as ofertas de eletrodomésticos que funcionam nela.</p><p><a href="/voltagem">Não sei a minha voltagem</a></p></div>' + espelho(f) + '</div></section>') +
    '<div id="destaque">' + (destaque ? destaqueHTML(destaque) : '') + '</div>' +
    '<section class="larg" id="ofertas"><h2>' + (f.q ? 'Produtos encontrados' : 'Ofertas de hoje') + '</h2>' + prateleira(ix, ix.pub, f, '/', '') + '</section>' + pedirHTML(f.q);
  return moldura({ origem, cfg: ix.cfg, caminho: '/', q: f.q, noindex: !!f.q, corpo, titulo: 'Ofertas de eletrodomésticos com preço conferido | ' + MARCA.nome, desc: MARCA.descricao,
    lds: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: MARCA.nome, url: origem + '/', potentialAction: { '@type': 'SearchAction', target: origem + '/?q={busca}', 'query-input': 'required name=busca' } }] });
}
function pedirHTML(q) {
  return '<section class="pedir"><div class="larg pedir-grade"><div><h2>Procurando outro produto?</h2><p>Escreva o que você quer comprar. Quando aparecer com bom preço, entra no site.</p></div>' +
    '<form id="pedir"><label class="so-leitor" for="pedir-texto">Produto que você procura</label><input id="pedir-texto" name="texto" maxlength="120" required placeholder="Geladeira frost free até R$ 2.500" value="' + esc(q || '') + '" autocomplete="off"><button class="botao" type="submit">Pedir produto</button><p class="pedir-resposta" role="status"></p></form></div></section>';
}

/* ---------- listas por categoria, tipo e marca ---------- */
const migalha = (itens) => '<nav class="migalha" aria-label="Você está em"><ol>' + itens.map((x) => '<li>' + (x[1] ? '<a href="' + x[1] + '">' + esc(x[0]) + '</a>' : esc(x[0])) + '</li>').join('') + '</ol></nav>';
const ldMigalha = (itens, origem) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: itens.map((x, i) => Object.assign({ '@type': 'ListItem', position: i + 1, name: x[0] }, x[1] ? { item: origem + x[1] } : {})) });

export function lista(ix, especie, cod, f, origem) {
  let lst, nome, cat = '', itens = [['Início', '/']], extra = '';
  if (especie === 'categoria') {
    const c = categoria(cod); if (!c) return null;
    cat = c.cod; nome = c.titulo; lst = ix.pub.filter((o) => TIPOS[o.tipo].categoria === c.cod); itens.push([nome]);
    const tem = c.tipos.map((t) => [t, lst.filter((o) => o.tipo === t[0]).length]).filter((x) => x[1]);
    if (tem.length > 1) extra = '<ul class="tipos">' + tem.map((x) => '<li><a href="/tipo/' + x[0][0] + '"><svg viewBox="0 0 120 120" aria-hidden="true"><use href="/img/eletros.svg#' + x[0][3] + '"/></svg>' + esc(x[0][2]) + '</a></li>').join('') + '</ul>';
  } else if (especie === 'tipo') {
    const t = TIPOS[cod]; if (!t) return null;
    const c = categoria(t.categoria); cat = c.cod; nome = t.plural; lst = ix.pub.filter((o) => o.tipo === cod); itens.push([c.titulo, '/categoria/' + c.cod], [nome]);
  } else {
    lst = ix.pub.filter((o) => slugify(o.marca) === cod); if (!lst.length) return null;
    nome = lst[0].marca; itens.push([nome]);
  }
  const precos = lst.filter((o) => !precoVencido(o)).map((o) => o.preco), min = precos.length ? Math.min(...precos) : 0;
  const caminho = '/' + especie + '/' + cod;
  const corpo = '<section class="larg cabeca">' + migalha(itens) + '<h1>' + esc(nome) + ' em oferta</h1>' + (min ? '<p>' + plural(filtrar(lst, { ordem: 'corte' }).length, 'produto', 'produtos') + ' a partir de ' + reais(min) + '.</p>' : '') + extra + '</section>' +
    '<section class="larg" id="ofertas"><h2 class="so-leitor">Ofertas</h2>' + prateleira(ix, lst, f, caminho, especie === 'tipo' ? 'tipo' : especie) + '</section>' + pedirHTML('');
  return moldura({ origem, cfg: ix.cfg, caminho, cat, corpo, noindex: lst.length < 2, titulo: nome + ' em oferta, com preço conferido | ' + MARCA.nome,
    desc: 'Ofertas de ' + nome.toLowerCase() + (min ? ' a partir de ' + reais(min) : '') + ', com preço conferido, voltagem indicada e comparação entre Amazon, Mercado Livre e Magalu.', lds: [ldMigalha(itens, origem)] });
}

/* ---------- histórico de preço ---------- */
function graficoHTML(hist) {
  const h = hist.filter((x) => x.preco > 0);
  if (h.length < 3) return '<p class="nota">Este produto entrou no site há pouco tempo. O gráfico aparece quando houver pelo menos 3 dias de preço anotado.</p>';
  const L = 640, A = 190, e = 8, d = 8, t = 26, b = 30;
  const t0 = Date.parse(h[0].dia), t1 = Date.parse(diaSP()), ps = h.map((x) => x.preco), mi = Math.min(...ps), ma = Math.max(...ps), folga = (ma - mi) * 0.15 || ma * 0.05;
  const X = (dia) => e + (L - e - d) * (t1 > t0 ? (Date.parse(dia) - t0) / (t1 - t0) : 0), Y = (p) => t + (A - t - b) * (1 - (p - mi + folga) / (ma - mi + 2 * folga));
  let cam = 'M' + X(h[0].dia).toFixed(1) + ' ' + Y(h[0].preco).toFixed(1);
  for (let i = 1; i < h.length; i++) cam += 'H' + X(h[i].dia).toFixed(1) + 'V' + Y(h[i].preco).toFixed(1);
  cam += 'H' + (L - d);
  const iMin = ps.lastIndexOf(mi), xm = X(h[iMin].dia), anc = xm < 90 ? 'start' : xm > L - 90 ? 'end' : 'middle';
  return '<figure class="grafico"><svg viewBox="0 0 ' + L + ' ' + A + '" role="img" aria-label="Preço entre ' + dataBR(h[0].dia) + ' e hoje: de ' + reais(mi) + ' a ' + reais(ma) + '.">' +
    '<path class="g-area" d="' + cam + 'V' + (A - b) + 'H' + X(h[0].dia).toFixed(1) + 'z"/><path class="g-linha" d="' + cam + '"/><circle class="g-min" cx="' + xm.toFixed(1) + '" cy="' + Y(mi).toFixed(1) + '" r="5"/>' +
    '<text class="g-min-texto" x="' + xm.toFixed(1) + '" y="' + (Y(mi) + 19).toFixed(1) + '" text-anchor="' + anc + '">' + reais(mi) + '</text><text x="' + e + '" y="' + (A - 6) + '">' + dataBR(h[0].dia).slice(0, 5) + '</text><text x="' + (L - d) + '" y="' + (A - 6) + '" text-anchor="end">hoje</text></svg>' +
    '<figcaption>Menor preço anotado: ' + reais(mi) + ', em ' + dataBR(h[iMin].dia) + '. Maior: ' + reais(ma) + '.</figcaption></figure>';
}

/* ---------- página do produto ---------- */
export function produto(ix, g, hist, origem) {
  const o = g.melhor, tipo = TIPOS[o.tipo], c = categoria(tipo.categoria), no = g.publico, venc = precoVencido(o);
  const itens = [['Início', '/'], [c.titulo, '/categoria/' + c.cod], [tipo.plural, '/tipo/' + tipo.cod], [o.titulo]];
  const outros = filtrar(ix.pub.filter((x) => x.tipo === o.tipo && !g.ofertas.some((y) => y.id === x.id)), { ordem: 'corte' }).slice(0, 4);
  const volts = [...new Set(g.ofertas.flatMap((x) => x.voltagens))];
  const compra = no ? '<div class="compra">' + tomadasHTML(o) + '<p class="alerta-volt" id="alerta-volt" data-opcoes="' + esc(JSON.stringify(g.ofertas.map((x) => ({ v: x.voltagens, na: LOJAS[x.loja].na, preco: precoVencido(x) ? '' : reais(x.preco) })))) + '" hidden></p>' +
    (venc ? '<p class="sem-preco">Preço em conferência</p><p class="cond">Anotamos o preço ' + quando(o.conferidoEm) + ' e ele pode ter mudado. Veja o valor de agora direto na loja.</p>'
      : '<div class="valor">' + (o.antes ? '<s class="antes">' + reais(o.antes) + '</s>' : '') + precoHTML(o.preco) + (corte(o) >= 5 ? '<span class="corte">-' + corte(o) + '%</span>' : '') + '</div><p class="cond">' + esc([o.condicao, parcelasTexto(o, true)].filter(Boolean).join(', ')) + '</p>') +
    (o.cupom && !venc ? '<p class="cupom">Use o cupom <button type="button" class="copiar" data-copiar="' + esc(o.cupom) + '">' + esc(o.cupom) + '</button></p>' : '') +
    (o.menor && !venc ? '<p class="terra">Menor preço desde ' + dataBR(o.menor).slice(0, 5) + '</p>' : '') + (o.aviso ? '<p class="aviso">' + esc(o.aviso) + '</p>' : '') +
    linkLoja(o, 'produto', 'botao botao-grande') + botaoTexto(o) + '</a><p class="conferido">Conferido ' + quando(o.conferidoEm) + '. O preço que vale é o da loja na hora da compra.</p></div>'
    : '<div class="compra compra-fim"><p class="sem-preco">Sem oferta agora</p><p class="cond">Esta oferta acabou. Quando o produto voltar com bom preço, ele reaparece aqui.</p><a class="botao-leve" href="/tipo/' + tipo.cod + '">Ver ' + esc(tipo.plural.toLowerCase()) + ' em oferta</a></div>';
  const lojas = no && g.ofertas.length > 1 ? '<section class="bloco"><h2>Preço em cada loja</h2><div class="rola"><table class="lojas"><thead><tr><th scope="col">Loja</th><th scope="col">Voltagem</th><th scope="col">Preço</th><th scope="col"><span class="so-leitor">Ir para a loja</span></th></tr></thead><tbody>' +
    g.ofertas.map((x) => '<tr><th scope="row">' + esc(x.loja) + '</th><td>' + (x.voltagens.map((v) => VOLTAGENS[v]).join(' e ') || 'Confirme') + '</td><td>' + (precoVencido(x) ? 'Em conferência' : '<strong>' + reais(x.preco) + '</strong>' + (x.condicao ? '<small>' + esc(x.condicao) + '</small>' : '')) + '</td><td>' + linkLoja(x, 'comparar', 'botao-leve') + botaoTexto(x) + '</a></td></tr>').join('') + '</tbody></table></div></section>' : '';
  const ficha = [['Marca', o.marca, '/marca/' + slugify(o.marca)], ['Modelo', o.modelo], ['Voltagem', volts.map((v) => VOLTAGENS[v]).join(' e ')]].filter((x) => x[1]).concat(o.ficha);
  const corpo = '<div class="larg">' + migalha(itens) + '<article class="produto"><div class="produto-foto">' + fotoHTML(o, true) + '</div><div class="produto-lado"><h1>' + nomeHTML(o.titulo) + '</h1>' + compra + '</div></article>' + lojas +
    '<div class="produto-info"><div>' + (o.comentario ? '<section class="bloco"><h2>Vale a pena?</h2>' + esc(o.comentario).split(/\n+/).map((x) => '<p>' + x + '</p>').join('') + '</section>' : '') +
    '<section class="bloco"><h2>Ficha técnica</h2><table class="ficha"><tbody>' + ficha.map((x) => '<tr><th scope="row">' + esc(x[0]) + '</th><td>' + (x[2] && ix.pub.some((y) => y.marca === o.marca) ? '<a href="' + x[2] + '">' + esc(x[1]) + '</a>' : esc(x[1])) + '</td></tr>').join('') + '</tbody></table></section></div><section class="bloco"><h2>Histórico de preço</h2>' + graficoHTML(hist) + '</section></div></div>' +
    (outros.length ? '<section class="larg"><h2>Outras ofertas de ' + esc(tipo.nome.toLowerCase().replace(/^tv/, 'TV')) + '</h2><div class="prateleira">' + outros.map(pecaHTML).join('') + '</div></section>' : '');
  const img = fotoPermitida(o.foto) ? origem + '/foto?u=' + encodeURIComponent(o.foto) : /^\/foto\//.test(o.foto) ? origem + o.foto : '';
  const vivos = g.ofertas.filter((x) => !precoVencido(x));
  const lds = [ldMigalha(itens, origem)];
  if (no && vivos.length) lds.push(Object.assign({ '@context': 'https://schema.org', '@type': 'Product', name: o.titulo, category: tipo.nome, url: origem + '/oferta/' + g.slug,
    offers: vivos.map((x) => ({ '@type': 'Offer', price: x.preco.toFixed(2), priceCurrency: 'BRL', availability: 'https://schema.org/InStock', url: origem + '/oferta/' + g.slug, seller: { '@type': 'Organization', name: x.loja } })) },
  o.marca ? { brand: { '@type': 'Brand', name: o.marca } } : {}, o.modelo ? { model: o.modelo } : {}, img ? { image: img } : {}));
  return moldura({ origem, cfg: ix.cfg, caminho: '/oferta/' + g.slug, cat: c.cod, corpo, imagem: img, lds,
    titulo: o.titulo + (no && !venc ? ' por ' + reais(o.preco) : '') + ' | ' + MARCA.nome,
    desc: no && !venc ? o.titulo + ' por ' + reais(o.preco) + ' ' + LOJAS[o.loja].na + (corte(o) >= 5 ? ', ' + corte(o) + '% abaixo do preço anterior' : '') + '. Conferido ' + quando(o.conferidoEm) + '.' : 'Preço, voltagem, ficha técnica e histórico de ' + o.titulo + '.' });
}

/* ---------- páginas de texto ---------- */
const N = MARCA.nome;
const TEXTOS = {
  sobre: ['Quem somos', 'Como o ' + N + ' encontra, confere e mostra as ofertas.', (m) => `
    <p>O ${N} reúne ofertas de eletrodomésticos e eletrônicos da Amazon, do Mercado Livre e do Magalu. Não vendemos nada: mostramos onde o preço está bom e levamos você até a loja.</p>
    <h2>Como uma oferta entra no site</h2>
    <p>Uma pessoa abre o produto na loja, confere o preço e a voltagem e só então cadastra a oferta. A data e a hora dessa conferência aparecem embaixo de cada preço.</p>
    <h2>Quando ela sai</h2>
    <p>Depois de 48 horas sem conferência, o preço deixa de ser mostrado. Depois de 7 dias, a oferta sai da lista.</p>
    <h2>O que significa “menor preço”</h2>
    <p>O site anota o preço de cada produto todos os dias. O aviso verde e amarelo só aparece quando há pelo menos ${DIAS_HISTORICO} dias de anotação e o preço de hoje é o mais baixo do período.</p>
    <h2>Fale com a gente</h2><p>Achou um erro ou quer sugerir um produto? Escreva ${m}.</p>`],
  transparencia: ['Como ganhamos dinheiro', 'Links de afiliado, comissões e como escolhemos as ofertas.', () => `
    <p>Os botões que levam às lojas são links de afiliado. Quando você compra por um deles, a loja pode nos pagar uma comissão sobre a venda. O preço para você é o mesmo.</p>
    <p><strong>Como associado da Amazon, o ${N} ganha com compras qualificadas.</strong> O site também usa links dos programas de afiliados do Mercado Livre e do Magalu.</p>
    <h2>O que a comissão não compra</h2>
    <ul><li>Nenhuma loja ou marca paga para aparecer ou para ficar em destaque.</li><li>Quando o mesmo produto está em mais de uma loja, a mais barata aparece primeiro.</li></ul>
    <h2>Preço e disponibilidade</h2>
    <p>Os preços e a disponibilidade estão corretos na data e no horário indicados e podem mudar. Vale sempre o preço mostrado pela loja no momento da compra.</p>
    <h2>Compra, entrega, troca e garantia</h2>
    <p>São responsabilidade da loja, do vendedor e do fabricante. Antes de pagar, confira a voltagem, o vendedor e o prazo de entrega na página da loja.</p>`],
  privacidade: ['Privacidade', 'O que o site guarda e o que não guarda sobre você.', (m, cfg) => `
    <p>O ${N} é mantido por ${esc(cfg.responsavel || N)}. Fale com a gente ${m}. O site não pede cadastro.</p>
    <h2>O que fica no seu aparelho</h2>
    <p>A voltagem que você escolheu e uma marcação de que você já visitou o site. As duas ficam só no seu navegador e somem quando você limpa os dados dele.</p>
    <h2>O que o site conta</h2>
    <ul><li>Quantas vezes cada oferta foi clicada, por dia.</li><li>De que tipo de lugar vieram as visitas, como Google ou Instagram, por dia.</li><li>O texto dos pedidos de produto e quantas vezes cada um foi feito. Não escreva dados pessoais nesse campo.</li></ul>
    <p>Nada disso identifica você. Para limitar abusos, o endereço IP fica por até uma hora na memória do servidor, sem ser gravado.</p>
    <h2>Outras empresas</h2>
    <p>O site é hospedado na Cloudflare, que registra dados técnicos de acesso para segurança e funcionamento. Ao tocar no botão de uma loja, você passa a seguir as regras dela, que pode usar cookies para saber que a visita veio daqui.</p>
    <h2>Seus direitos</h2>
    <p>A Lei Geral de Proteção de Dados (Lei 13.709/2018) garante acesso, correção e exclusão dos seus dados. Escreva ${m}.</p>`],
  termos: ['Termos de uso', 'As regras do site.', (m) => `
    <p>O ${N} indica ofertas de outras lojas. Toda compra é feita na loja, que responde pelo produto, pagamento, entrega, troca e nota fiscal.</p>
    <h2>Preços</h2><p>Mostramos o preço da última conferência, com data e hora. Ofertas podem acabar ou mudar a qualquer momento, e vale o preço da loja na hora da compra.</p>
    <h2>Voltagem e ficha técnica</h2><p>Copiamos essas informações da página da loja ou do fabricante. Erros podem acontecer: confirme a voltagem na loja antes de comprar.</p>
    <h2>Marcas e fotos</h2><p>Marcas e fotos pertencem aos seus donos e servem só para identificar o produto. Se você é dono de algum conteúdo e quer que ele saia do site, escreva ${m}.</p>
    <h2>Links de afiliado</h2><p>O site recebe comissão por compras feitas pelos links. Veja <a href="/transparencia">como ganhamos dinheiro</a>.</p>`],
  voltagem: ['127 ou 220 volts: como saber a voltagem da sua casa', 'Como descobrir se a sua casa é 127 V ou 220 V antes de comprar um eletrodoméstico.', () => `
    <p>No Brasil existem as duas, e a tomada é igual nos dois casos. A voltagem muda de uma cidade para outra, e às vezes dentro da mesma cidade.</p>
    <h2>Jeitos seguros de descobrir</h2>
    <ul><li><strong>Olhe a conta de luz.</strong> Procure por “tensão nominal” ou “tensão de fornecimento”.</li><li><strong>Veja a etiqueta de um aparelho que já funciona nessa tomada</strong> e não seja bivolt, como a geladeira ou o micro-ondas.</li><li><strong>Pergunte à distribuidora de energia</strong> ou ao síndico, se você mora em prédio.</li><li><strong>Chame um eletricista</strong> se continuar em dúvida. Não tente medir sem saber usar o aparelho de medição.</li></ul>
    <h2>110 e 127 são a mesma coisa?</h2>
    <p>Para comprar, sim. O padrão atual é 127 V, mas muita gente e muitas lojas ainda dizem 110.</p>
    <h2>Uma casa pode ter as duas?</h2>
    <p>Pode. É comum uma casa 127 V ter um circuito 220 V para o chuveiro ou o ar-condicionado. Algumas instalações usam tomada vermelha para marcar 220 V, mas isso não é garantia: confirme antes de ligar.</p>
    <h2>O que acontece se eu errar?</h2>
    <p>Um aparelho 127 V ligado em 220 V pode queimar na hora e causar acidente. Um aparelho 220 V ligado em 127 V não funciona direito e também pode estragar.</p>
    <h2>E o bivolt?</h2>
    <p>Funciona nas duas. Alguns trocam sozinhos; outros têm uma chave que você precisa mudar antes de ligar. Leia o manual.</p>
    <p><a class="botao" href="/?v=127">Ver ofertas 127 V</a> <a class="botao" href="/?v=220">Ver ofertas 220 V</a></p>`]
};
export function texto(ix, cod, origem) {
  const t = TEXTOS[cod]; if (!t) return null;
  const corpo = '<article class="larg texto"><h1>' + esc(t[0]) + '</h1>' + t[2](ix.cfg.email ? 'pelo e-mail <a href="mailto:' + esc(ix.cfg.email) + '">' + esc(ix.cfg.email) + '</a>' : 'pelo campo “Procurando outro produto?”, na <a href="/#pedir">página inicial</a>', ix.cfg) + (/privacidade|termos|transparencia/.test(cod) ? '<p class="nota">Atualizado em dezembro de 2026.</p>' : '') + '</article>';
  return moldura({ origem, cfg: ix.cfg, caminho: '/' + cod, cat: cod, corpo, titulo: t[0] + ' | ' + N, desc: t[1] });
}
export const PAGINAS_TEXTO = Object.keys(TEXTOS);
export function naoAchou(ix, origem) {
  return moldura({ origem, cfg: ix.cfg, caminho: '/', noindex: true, titulo: 'Página não encontrada | ' + N, desc: MARCA.descricao,
    corpo: '<section class="larg texto"><h1>Esta página não existe</h1><p>O endereço pode ter mudado ou a oferta saiu do site. Use a busca no topo ou veja as ofertas de hoje.</p><p><a class="botao" href="/">Ver ofertas de hoje</a></p></section>' });
}

export function sitemap(ix, origem) {
  const dia = (l) => l.map((o) => String(o.conferidoEm).slice(0, 10)).sort().pop() || '';
  const u = (c, d) => '<url><loc>' + esc(origem + c) + '</loc>' + (d ? '<lastmod>' + d + '</lastmod>' : '') + '</url>';
  const l = [u('/', dia(ix.pub))];
  for (const c of CATEGORIAS) { const x = ix.pub.filter((o) => TIPOS[o.tipo].categoria === c.cod); if (x.length > 1) l.push(u('/categoria/' + c.cod, dia(x))); }
  for (const t in TIPOS) { const x = ix.pub.filter((o) => o.tipo === t); if (x.length > 1) l.push(u('/tipo/' + t, dia(x))); }
  for (const m of new Set(ix.pub.map((o) => o.marca).filter(Boolean))) { const x = ix.pub.filter((o) => o.marca === m); if (x.length > 1) l.push(u('/marca/' + slugify(m), dia(x))); }
  for (const g of ix.grupos.values()) l.push(u('/oferta/' + g.slug, dia(g.ofertas)));
  for (const p of PAGINAS_TEXTO) l.push(u('/' + p));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + l.join('') + '</urlset>';
}
