// Regras e pedaços de tela usados pelo site, pelo painel e pelo servidor (Cloudflare Worker).
// Sem acesso à página nem ao banco: só recebe dados e devolve texto. Mudou aqui, muda nos três lugares.

/* ---------- prazos ---------- */
export const HORAS_CONFERIR = 24;   // no painel, a oferta passa a aparecer em "conferir hoje"
export const HORAS_VALIDADE = 48;   // no site, o preço some até ser conferido de novo
export const DIAS_NO_AR = 7;        // sem conferência há mais que isso, a oferta sai do site
export const DIAS_HISTORICO = 14;   // dias de registro para poder dizer "menor preço"

/* ---------- categorias e tipos de produto ---------- */
// [código, nome, nome no plural, desenho, palavras que identificam no título (sem acento)]
export const CATEGORIAS = [
  { cod: 'cozinha', nome: 'Cozinha', titulo: 'Portáteis de cozinha', desenho: 'air-fryer', tipos: [
    ['air-fryer', 'Air fryer', 'Air fryers', 'air-fryer', /air ?fryer|fritadeira (eletrica|sem oleo)|fritadeira/],
    ['cafeteira', 'Cafeteira', 'Cafeteiras', 'cafeteira', /cafeteira|nespresso|dolce gusto|maquina de cafe|moedor de cafe/],
    ['micro-ondas', 'Micro-ondas', 'Micro-ondas', 'micro-ondas', /micro ?-?ondas/],
    ['forno-eletrico', 'Forno elétrico', 'Fornos elétricos', 'micro-ondas', /forno (eletrico|de bancada|de embutir)|mini forno/],
    ['liquidificador', 'Liquidificador', 'Liquidificadores', 'liquidificador', /liquidificador|blender/],
    ['batedeira', 'Batedeira', 'Batedeiras', 'batedeira', /batedeira/],
    ['mixer', 'Mixer e processador', 'Mixers e processadores', 'liquidificador', /mixer|processador de alimentos|multiprocessador|espremedor/],
    ['panela-eletrica', 'Panela elétrica', 'Panelas elétricas', 'panela', /panela (eletrica|de pressao eletrica|de arroz)|panela de arroz/],
    ['grill', 'Grill e sanduicheira', 'Grills e sanduicheiras', 'grill', /grill|sanduicheira|torradeira|churrasqueira eletrica|omeleteira/],
    ['chaleira', 'Chaleira elétrica', 'Chaleiras elétricas', 'cafeteira', /chaleira/],
    ['purificador-agua', 'Purificador de água', 'Purificadores de água', 'purificador', /purificador de agua|bebedouro|filtro de agua/]
  ] },
  { cod: 'linha-branca', nome: 'Linha branca', titulo: 'Linha branca', desenho: 'geladeira', tipos: [
    ['geladeira', 'Geladeira', 'Geladeiras', 'geladeira', /geladeira|refrigerador/],
    ['freezer', 'Freezer', 'Freezers', 'freezer', /freezer|cervejeira/],
    ['frigobar', 'Frigobar e adega', 'Frigobares e adegas', 'freezer', /frigobar|adega/],
    ['fogao', 'Fogão', 'Fogões', 'fogao', /fogao/],
    ['cooktop', 'Cooktop', 'Cooktops', 'cooktop', /cooktop|fogao de mesa/],
    ['lava-e-seca', 'Lava e seca', 'Lava e secas', 'lavadora', /lava ?e ?seca|lavadora e secadora|lava-e-seca/],
    ['lava-loucas', 'Lava-louças', 'Lava-louças', 'lavadora', /lava[- ]?loucas?/],
    ['secadora', 'Secadora', 'Secadoras', 'lavadora', /secadora/],
    ['lavadora', 'Máquina de lavar', 'Máquinas de lavar', 'lavadora', /maquina de lavar|lavadora de roupas?|lavadora (?!de alta)|tanquinho|centrifuga/],
    ['coifa', 'Coifa e depurador', 'Coifas e depuradores', 'cooktop', /coifa|depurador/]
  ] },
  { cod: 'limpeza-e-clima', nome: 'Limpeza e clima', titulo: 'Limpeza e climatização', desenho: 'ventilador', tipos: [
    ['robo-aspirador', 'Robô aspirador', 'Robôs aspiradores', 'robo', /robo (de limpeza|aspirador)|aspirador robo/],
    ['aspirador', 'Aspirador', 'Aspiradores', 'aspirador', /aspirador|extratora|vassoura eletrica/],
    ['alta-pressao', 'Lavadora de alta pressão', 'Lavadoras de alta pressão', 'aspirador', /alta pressao|lava ?jato/],
    ['ferro', 'Ferro e vaporizador', 'Ferros e vaporizadores', 'ferro', /ferro (de passar|a vapor|a seco)|vaporizador|passadeira/],
    ['ar-condicionado', 'Ar-condicionado', 'Ares-condicionados', 'ar-condicionado', /ar[- ]condicionado|split|btus?\b/],
    ['climatizador', 'Climatizador', 'Climatizadores', 'purificador', /climatizador/],
    ['ventilador', 'Ventilador', 'Ventiladores', 'ventilador', /ventilador|circulador de ar/],
    ['aquecedor', 'Aquecedor', 'Aquecedores', 'purificador', /aquecedor/],
    ['purificador-ar', 'Purificador e umidificador de ar', 'Purificadores e umidificadores de ar', 'purificador', /purificador de ar|umidificador|desumidificador/]
  ] },
  { cod: 'tv-e-som', nome: 'TV e som', titulo: 'TV, som e eletrônicos', desenho: 'tv', tipos: [
    ['soundbar', 'Soundbar', 'Soundbars', 'soundbar', /soundbar|sound bar|home theater/],
    ['caixa-de-som', 'Caixa de som', 'Caixas de som', 'caixa-de-som', /caixa de som|caixa (amplificada|bluetooth)|torre de som|alto[- ]falante|smart speaker|echo (dot|pop|show)/],
    ['fone', 'Fone de ouvido', 'Fones de ouvido', 'fone', /fones?( de ouvido)?\b|headphone|headset|earbuds/],
    ['streaming', 'Aparelho de streaming', 'Aparelhos de streaming', 'soundbar', /fire tv|chromecast|roku|tv box|tv stick/],
    ['projetor', 'Projetor', 'Projetores', 'soundbar', /projetor/],
    ['tv', 'TV', 'TVs', 'tv', /\btv\b|televisor|televisao/],
    ['celular', 'Celular', 'Celulares', 'celular', /celular|smartphone|iphone|galaxy [asmz]\d/],
    ['notebook', 'Notebook e tablet', 'Notebooks e tablets', 'tv', /notebook|laptop|tablet|ipad|monitor/],
    ['eletronico', 'Outro eletrônico', 'Outros eletrônicos', 'caixa-de-som', /relogio inteligente|smartwatch|camera|videogame|console|tomada inteligente/]
  ] }
];
export const TIPOS = {};
for (const c of CATEGORIAS) for (const t of c.tipos) TIPOS[t[0]] = { cod: t[0], nome: t[1], plural: t[2], desenho: t[3], re: t[4], categoria: c.cod };
export const categoria = (cod) => CATEGORIAS.find((c) => c.cod === cod) || null;

export const LOJAS = {
  'Amazon': { na: 'na Amazon', hosts: /(^|\.)(amazon\.com\.br|amzn\.to|a\.co)$/i },
  'Mercado Livre': { na: 'no Mercado Livre', hosts: /(^|\.)(mercadolivre\.com\.br|mercadolivre\.com|meli\.la|mercadolibre\.com)$/i },
  'Magalu': { na: 'no Magalu', hosts: /(^|\.)(magazineluiza\.com\.br|magazinevoce\.com\.br|magalu\.com|magalu\.com\.br|maga\.lu)$/i }
};
const MARCAS = ['Electrolux', 'Brastemp', 'Consul', 'Mondial', 'Philco', 'Britânia', 'Arno', 'Oster', 'Philips Walita', 'Walita', 'Philips', 'Cadence', 'Black+Decker', 'Black Decker', 'Tramontina',
  'Panasonic', 'Samsung', 'LG', 'Midea', 'Springer', 'Gree', 'TCL', 'Hisense', 'AOC', 'Sony', 'JBL', 'Multilaser', 'Multi', 'WAP', 'Kärcher', 'Karcher', 'Elgin', 'Fischer', 'Suggar', 'Atlas', 'Esmaltec',
  'Dako', 'Colormaq', 'Mueller', 'Wanke', 'Nespresso', 'Dolce Gusto', 'Três Corações', 'TRES', 'KitchenAid', 'Bosch', 'Xiaomi', 'Roborock', 'Ventisol', 'Arge', 'Lenoxx', 'Agratto', 'Gama', 'Taiff',
  'Hamilton Beach', 'Cuisinart', 'Nell', 'Itatiaia', 'Venax', 'Metalfrio', 'Venâncio', 'EOS', 'Amvox', 'Aiwa', 'Edifier', 'Motorola', 'Apple', 'Lenovo', 'Dell', 'Acer', 'Asus', 'Intelbras', 'Positivo', 'IBBL', 'Lorenzetti', 'Semp', 'Haier', 'Fujitsu', 'Daikin'];

/* ---------- texto ---------- */
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const semAcento = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function slugify(t, max) {
  let s = semAcento(t).replace(/&/g, ' e ').replace(/\+/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (max && s.length > max) s = s.slice(0, max).replace(/-[^-]*$/, '');
  return s;
}
// espaço que não quebra: o "R$" nunca fica numa linha e o número na outra
export const reais = (v) => 'R$\u00a0' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/* aceita "R$ 1.299,90", "1299,9", "1.299" e "1299.90" */
export function numero(v) {
  if (typeof v === 'number') return isFinite(v) ? Math.round(v * 100) / 100 : 0;
  let t = String(v == null ? '' : v).replace(/[^0-9.,]/g, '');
  const iv = t.lastIndexOf(','), ip = t.lastIndexOf('.');
  if (iv > -1 && ip > -1) t = iv > ip ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  else if (iv > -1) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const n = parseFloat(t);
  return isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

/* ---------- datas, sempre no horário de Brasília ---------- */
const emSP = (t) => new Date(t - 3 * 36e5);
export const diaSP = (t = Date.now()) => emSP(t).toISOString().slice(0, 10);
export const dataBR = (dia) => { const p = String(dia || '').slice(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; };
export function quando(iso, agora = Date.now()) {
  const t = Date.parse(iso || '');
  if (!isFinite(t)) return '';
  const d = emSP(t), hora = d.getUTCHours() + 'h' + String(d.getUTCMinutes()).padStart(2, '0'), dia = diaSP(t);
  if (dia === diaSP(agora)) return 'hoje às ' + hora;
  if (dia === diaSP(agora - 864e5)) return 'ontem às ' + hora;
  return 'em ' + dataBR(dia).slice(0, 5) + ' às ' + hora;
}

/* ---------- estado da oferta ---------- */
export const horasDesde = (iso, agora = Date.now()) => { const t = Date.parse(iso || ''); return isFinite(t) ? (agora - t) / 36e5 : Infinity; };
export const precoVencido = (o) => !(o.preco > 0) || horasDesde(o.conferidoEm) > HORAS_VALIDADE;
export const ehPublica = (o) => !!o && !o.acabou && o.preco > 0 && horasDesde(o.conferidoEm) <= DIAS_NO_AR * 24;
export const corte = (o) => (o.antes > o.preco && o.preco > 0 ? Math.round((1 - o.preco / o.antes) * 100) : 0);

/* ---------- voltagem ---------- */
export const VOLTAGENS = { '127': '127 V', '220': '220 V', bivolt: 'Bivolt' };
export function servePara(o, v) {
  if (v !== '127' && v !== '220') return true;
  const l = o.voltagens || [];
  return !l.length || l.includes(v) || l.includes('bivolt');
}

/* ---------- mesma mercadoria em lojas diferentes ---------- */
export const chaveProduto = (o) => (o.modelo && o.marca ? slugify(o.marca) + '|' + slugify(o.modelo) : 'id|' + o.id);
export const slugOferta = (o) => slugify(o.titulo, 80) || slugify(o.id);
const maisBarata = (a, b) => (precoVencido(a) - precoVencido(b)) || (a.preco - b.preco);
/* junta as ofertas do mesmo modelo; o endereço vem da oferta mais antiga, para não mudar quando o preço muda */
export function agrupar(ofertas) {
  const m = new Map();
  for (const o of ofertas) {
    const k = chaveProduto(o);
    if (!m.has(k)) m.set(k, { chave: k, ofertas: [] });
    m.get(k).ofertas.push(o);
  }
  return [...m.values()].map((g) => { g.ofertas.sort(maisBarata); g.melhor = g.ofertas[0];
    const antiga = g.ofertas.reduce((a, b) => (String(b.criadoEm) < String(a.criadoEm) ? b : a));
    g.slug = antiga.slug || slugOferta(antiga); return g; });
}

/* ---------- busca: aceita junto ou separado, singular ou plural, com ou sem acento, e os nomes mais usados ---------- */
const TAMBEM = { 'air-fryer': 'airfryer fritadeira eletrica sem oleo', cafeteira: 'maquina de cafe expresso espresso', 'micro-ondas': 'microondas micro', 'forno-eletrico': 'forninho', mixer: 'processador triturador', 'panela-eletrica': 'panela de arroz pressao',
  grill: 'sanduicheira misteira torradeira', 'purificador-agua': 'bebedouro filtro', geladeira: 'refrigerador', freezer: 'congelador cervejeira', frigobar: 'mini geladeira adega', fogao: 'fogao a gas', lavadora: 'maquina de lavar roupa lava roupas tanquinho',
  'lava-e-seca': 'lavadora secadora maquina de lavar roupa', 'lava-loucas': 'maquina de lavar louca', aspirador: 'aspirador de po vassoura', 'robo-aspirador': 'aspirador robo de limpeza', 'alta-pressao': 'lava jato', ferro: 'ferro de passar vaporizador passadeira', 'ar-condicionado': 'split inverter',
  ventilador: 'circulador de ar', 'purificador-ar': 'umidificador desumidificador', soundbar: 'sound bar home theater', 'caixa-de-som': 'caixinha alto falante bluetooth', fone: 'headphone headset earbuds fone de ouvido', streaming: 'tv box stick', projetor: 'data show', tv: 'televisao televisor smart tv', celular: 'smartphone telefone', notebook: 'laptop tablet monitor computador' };
const LIGACAO = new Set('a o as os e de da do das dos em no na nos nas para pra por com um uma ate'.split(' '));
export function textoDeBusca(o) {
  const t = TIPOS[o.tipo] || {}, v = o.voltagens || [];
  const txt = ' ' + semAcento([o.titulo, o.marca, o.modelo, t.nome, t.plural, TAMBEM[o.tipo], o.loja, v.includes('127') || v.includes('bivolt') ? '127v 110v' : '', v.includes('220') || v.includes('bivolt') ? '220v' : '', v.includes('bivolt') ? 'bivolt' : ''].join(' ')).replace(/[^a-z0-9]+/g, ' ') + ' ';
  return { txt, junto: txt.replace(/ /g, '') };
}
export function termosDeBusca(q) {
  const l = semAcento(q).split(/[^a-z0-9]+/).filter(Boolean), uteis = l.filter((t) => !LIGACAO.has(t));
  return (uteis.length ? uteis : l).map((t) => [t, t.replace(/oes$/, 'ao'), t.replace(/([rz])es$/, '$1'), t.replace(/s$/, '')].filter((x, i, a) => x.length > 1 && a.indexOf(x) === i));
}
export const achou = (o, termos) => { const { txt, junto } = textoDeBusca(o); return termos.every((v) => v.some((t) => txt.includes(t.length < 3 ? ' ' + t : t) || (t.length > 4 && junto.includes(t)))); };

/* ---------- filtros e ordem (iguais no servidor e no navegador) ---------- */
export const ORDENS = { corte: 'Maior desconto', menor: 'Menor preço', maior: 'Maior preço', novas: 'Mais recentes' };
export function lerFiltros(p) {
  const g = (k) => String(p.get(k) || '').slice(0, 80);
  const v = g('v'), ordem = g('ordem');
  return { q: g('q').trim(), v: v === '127' || v === '220' ? v : '', loja: LOJAS[g('loja')] ? g('loja') : '', tipo: TIPOS[g('tipo')] ? g('tipo') : '', ate: Math.max(0, Math.round(numero(g('ate')))), ordem: ORDENS[ordem] ? ordem : 'corte' };
}
export function escreverFiltros(f) {
  const p = new URLSearchParams();
  for (const k of ['q', 'v', 'loja', 'tipo', 'ate']) if (f[k]) p.set(k, f[k]);
  if (f.ordem && f.ordem !== 'corte') p.set('ordem', f.ordem);
  const s = p.toString();
  return s ? '?' + s : '';
}
export function filtrar(ofertas, f) {
  const termos = termosDeBusca(f.q);
  const l = ofertas.filter((o) => servePara(o, f.v) && (!f.loja || o.loja === f.loja) && (!f.tipo || o.tipo === f.tipo) && (!f.ate || (o.preco <= f.ate && !precoVencido(o))) &&
    (!termos.length || achou(o, termos)));
  const g = agrupar(l), novo = (x) => Math.max(...x.ofertas.map((o) => Date.parse(o.criadoEm) || 0));
  const venc = (a, b) => precoVencido(a.melhor) - precoVencido(b.melhor);
  const ord = {
    corte: (a, b) => (!!b.melhor.destaque - !!a.melhor.destaque) || corte(b.melhor) - corte(a.melhor) || novo(b) - novo(a),
    menor: (a, b) => a.melhor.preco - b.melhor.preco,
    maior: (a, b) => b.melhor.preco - a.melhor.preco,
    novas: (a, b) => novo(b) - novo(a)
  }[f.ordem] || (() => 0);
  return g.sort((a, b) => venc(a, b) || ord(a, b));
}

/* ---------- links ---------- */
const url = (u) => { try { return new URL(u); } catch (e) { return null; } };
export function lojaDoLink(link) {
  const u = url(link);
  return u ? Object.keys(LOJAS).find((l) => LOJAS[l].hosts.test(u.hostname)) || '' : '';
}
export const asinDoLink = (link) => (String(link || '').match(/(?:\/dp\/|\/gp\/product\/|\/gp\/aw\/d\/)([A-Z0-9]{10})(?:[/?#]|$)/i) || [])[1]?.toUpperCase() || '';
export const catalogoDoLink = (link) => (String(link || '').match(/\/p\/(MLB\d+)/i) || [])[1]?.toUpperCase() || '';
/* link com o código de afiliado. Links curtos (amzn.to, meli.la) e links do Parceiro Magalu já vêm prontos: não se mexe neles. */
export function linkFinal(o, cfg = {}) {
  const u = url(o.link);
  if (!u) return '';
  if (o.loja === 'Amazon' && /(^|\.)amazon\.com\.br$/i.test(u.hostname) && cfg.tagAmazon) {
    const asin = asinDoLink(o.link);
    if (asin) return 'https://www.amazon.com.br/dp/' + asin + '?tag=' + encodeURIComponent(cfg.tagAmazon);
    u.searchParams.set('tag', cfg.tagAmazon);
    return u.toString();
  }
  if (o.loja === 'Mercado Livre' && /(^|\.)mercadolivre\.com\.br$/i.test(u.hostname) && cfg.mlMattTool) {
    u.searchParams.set('matt_tool', cfg.mlMattTool);
    if (cfg.mlMattWord) u.searchParams.set('matt_word', cfg.mlMattWord);
    return u.toString();
  }
  return u.toString();
}
/* o que está errado no link do ponto de vista da comissão; '' = tudo certo */
export function problemaNoLink(o, cfg = {}) {
  const u = url(o.link);
  if (!u || u.protocol !== 'https:') return 'O link precisa começar com https://';
  const loja = lojaDoLink(o.link);
  if (!loja) return 'Este link não é da Amazon, do Mercado Livre nem do Magalu.';
  if (o.loja && loja !== o.loja) return 'O link é ' + LOJAS[loja].na.replace(/^n/, 'd') + ', mas a loja escolhida é outra.';
  if (loja === 'Amazon' && /amazon\.com\.br$/i.test(u.hostname) && !cfg.tagAmazon) return 'Sem a tag da Amazon em Configurações, este link não gera comissão.';
  if (loja === 'Magalu' && /magazineluiza\.com\.br$/i.test(u.hostname)) return 'Este é o link comum do Magalu e não gera comissão. Use o link gerado no Parceiro Magalu.';
  return '';
}

/* ---------- leitura do título colado: descobre marca, tipo, voltagem, modelo e ficha ---------- */
export function lerTitulo(titulo) {
  const t = semAcento(titulo), r = { marca: '', modelo: '', tipo: '', voltagens: [], ficha: [] };
  for (const m of MARCAS) {
    if (new RegExp('(^|[^a-z0-9])' + semAcento(m).replace(/[+]/g, '\\+') + '($|[^a-z0-9])').test(t)) { r.marca = m === 'Walita' ? 'Philips Walita' : m === 'Karcher' ? 'Kärcher' : m === 'Black Decker' ? 'Black+Decker' : m; break; }
  }
  for (const c of CATEGORIAS) { const x = c.tipos.find((y) => y[4].test(t)); if (x) { r.tipo = x[0]; break; } }
  // "110V/220V" pode ser só a loja oferecendo as duas versões: bivolt, só quando está escrito
  if (/bivolt|100\s*v?\s*(-|a|~)\s*240/.test(t)) r.voltagens = ['bivolt'];
  else {
    if (/\b(127|110)\s*v?(olts?)?\b/.test(t)) r.voltagens.push('127');
    if (/\b220\s*v?(olts?)?\b/.test(t)) r.voltagens.push('220');
  }
  const pega = (re, nome, un) => { const m = t.match(re); if (m) r.ficha.push([nome, m[1].replace('.', ',') + ' ' + un]); };
  if (/^(tv|soundbar|celular|notebook|projetor)$/.test(r.tipo)) pega(/(\d{2,3}(?:[.,]\d)?)\s*(?:"|''|”|pol)/, 'Tela', 'polegadas');
  if (/^(geladeira|freezer|frigobar|air-fryer|micro-ondas|forno-eletrico|liquidificador|panela-eletrica|cafeteira|chaleira|aspirador|climatizador|batedeira)$/.test(r.tipo)) pega(/(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:l|litros?)\b/, 'Capacidade', 'L');
  if (/^(lavadora|lava-e-seca|secadora)$/.test(r.tipo)) pega(/(\d{1,2}(?:[.,]\d)?)\s*kg\b/, 'Capacidade', 'kg');
  if (/^(fogao|cooktop)$/.test(r.tipo)) pega(/(\d)\s*bocas?\b/, 'Bocas', '');
  if (r.tipo === 'ar-condicionado') { const m = t.match(/(\d{1,2})[.\s]?000\s*btu/); if (m) r.ficha.push(['Potência', m[1] + '.000 BTU/h']); }
  pega(/\b(\d{3,4})\s*w\b/, 'Potência', 'W');
  r.ficha = r.ficha.map((f) => [f[0], f[1].trim()]);
  // modelo: a primeira palavra que mistura letras e números e não é medida nem voltagem
  const cand = String(titulo).split(/[\s,;()|]+/).map((w) => w.replace(/^[-–:.]+|[-–:.]+$/g, ''));
  r.modelo = cand.find((w) => /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z0-9][A-Za-z0-9\-/.]{3,}$/.test(w) &&
    !/^\d+([.,]\d+)?(v|w|l|kg|g|ml|btus?|hz|pol|cm|mm|x|gb|tb|litros?|bocas?|em1)$/i.test(w) && !/^(127|110|220)v?[/-](110|127|220)v?$/i.test(w) && !/^(4k|8k|wi-?fi\d?|bluetooth\d?)$/i.test(w)) || '';
  return r;
}

/* ---------- confere e arruma a oferta antes de gravar (o servidor usa isto; nada entra sem passar aqui) ---------- */
export function arrumarOferta(b) {
  const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  const erros = [];
  const o = {
    id: /^[a-z0-9-]{3,40}$/.test(b.id || '') ? b.id : '', titulo: txt(b.titulo, 160), marca: txt(b.marca, 40), modelo: txt(b.modelo, 40), tipo: TIPOS[b.tipo] ? b.tipo : '',
    voltagens: Array.isArray(b.voltagens) ? ['127', '220', 'bivolt'].filter((v) => b.voltagens.includes(v)) : [],
    loja: LOJAS[b.loja] ? b.loja : '', link: txt(b.link, 1000), preco: numero(b.preco), antes: numero(b.antes), condicao: txt(b.condicao, 40), cupom: txt(b.cupom, 30),
    parcelas: null, foto: txt(b.foto, 600), ficha: (Array.isArray(b.ficha) ? b.ficha : []).map((f) => [txt(f && f[0], 40), txt(f && f[1], 80)]).filter((f) => f[0] && f[1]).slice(0, 14),
    comentario: String(b.comentario || '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, 900), aviso: txt(b.aviso, 80), destaque: !!b.destaque, acabou: !!b.acabou,
    conferidoEm: isFinite(Date.parse(b.conferidoEm)) ? new Date(b.conferidoEm).toISOString() : new Date().toISOString(),
    criadoEm: isFinite(Date.parse(b.criadoEm)) ? new Date(b.criadoEm).toISOString() : new Date().toISOString()
  };
  if (o.voltagens.includes('bivolt')) o.voltagens = ['bivolt'];
  const n = Math.round(numero(b.parcelas && b.parcelas.n)), val = numero(b.parcelas && b.parcelas.valor);
  if (n > 1 && n <= 36 && val > 0) o.parcelas = { n, valor: val, semJuros: !!b.parcelas.semJuros };
  if (o.antes <= o.preco) o.antes = 0;
  if (o.titulo.length < 5) erros.push('Escreva o nome do produto.');
  if (!o.tipo) erros.push('Escolha o tipo de produto.');
  if (!o.loja) erros.push('Escolha a loja.');
  if (!(o.preco > 0)) erros.push('Informe o preço de hoje.');
  const u = url(o.link);
  if (!u || u.protocol !== 'https:') erros.push('Cole o link do produto (começa com https://).');
  if (o.foto && !/^https:\/\//.test(o.foto) && !/^\/foto\/[a-z0-9-]+$/.test(o.foto)) erros.push('A foto precisa ser um link https:// ou um arquivo enviado pelo painel.');
  return { oferta: o, erros };
}

/* ---------- pedaços de tela ---------- */
/* nome do produto sem separar o número da medida na quebra de linha ("5,5 L", "12.000 BTU") */
export const nomeHTML = (t) => esc(t).replace(/(\d) (?=(?:l|w|v|kg|g|cm|mm|m|hz|btus?|litros?|polegadas|bocas|bar|pás|canais)\b)/gi, '$1\u00a0').replace(/\b(R\$) /g, '$1\u00a0');
export const TOMADA = '<path class="t-corpo" d="M9 2h22l8 11-8 11H9L1 13z"/><circle class="t-furo" cx="12" cy="11.4" r="2.5"/><circle class="t-furo" cx="20" cy="15.6" r="2.5"/><circle class="t-furo" cx="28" cy="11.4" r="2.5"/>';
// aparelhos a bateria ou com carregador que serve em qualquer tomada: não faz sentido pedir a voltagem
const SEM_TOMADA = new Set(['fone', 'celular', 'notebook', 'streaming', 'eletronico']);
export function tomadasHTML(o) {
  const l = o.voltagens || [];
  if (!l.length && SEM_TOMADA.has(o.tipo)) return '<p class="volts"></p>';
  if (!l.length) return '<p class="volts volts-duvida">Confirme a voltagem na loja</p>';
  return '<p class="volts">' + l.map((v) => '<span class="volt volt-' + v + '"><svg viewBox="0 0 40 26" aria-hidden="true">' + TOMADA + '</svg>' + VOLTAGENS[v] + '</span>').join('') + '</p>';
}
export const antesHTML = (o) => '<s class="antes"><span class="so-leitor">Antes: </span>' + reais(o.antes) + '</s>';
export function precoHTML(v) {
  const [r, c] = Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split(',');
  return '<strong class="preco"><span class="so-leitor">' + reais(v) + '</span><span aria-hidden="true"><small>R$</small>' + r + '<sup>,' + c + '</sup></span></strong>';
}
const HOSTS_FOTO = /^(http2\.mlstatic\.com|a-static\.mlcdn\.com\.br|i\.mlcdn\.com\.br|m\.magazineluiza\.com\.br)$/i;
export const fotoPermitida = (u) => { const x = url(u); return !!x && x.protocol === 'https:' && HOSTS_FOTO.test(x.hostname); };
export function fotoHTML(o, grande) {
  const des = (TIPOS[o.tipo] || {}).desenho || 'air-fryer';
  const src = /^\/foto\//.test(o.foto || '') ? o.foto : fotoPermitida(o.foto) ? '/foto?u=' + encodeURIComponent(o.foto) : '';
  if (!src) return '<svg class="desenho" viewBox="0 0 120 120" role="img" aria-label="Desenho de ' + esc(((TIPOS[o.tipo] || {}).nome || 'produto').toLowerCase()) + '"><use href="/img/eletros.svg#' + des + '"/></svg>';
  return '<img src="' + esc(src) + '" alt="' + esc(o.titulo) + '" width="400" height="400"' + (grande ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
}
export function parcelasTexto(o, comTotal) {
  if (!o.parcelas) return '';
  const p = o.parcelas;
  return 'ou ' + p.n + 'x de ' + reais(p.valor) + (p.semJuros ? ' sem juros' : '') + (comTotal ? ' (total ' + reais(p.n * p.valor) + ')' : '');
}
export const botaoTexto = (o) => (precoVencido(o) ? 'Ver preço ' : 'Ver ') + (LOJAS[o.loja] || { na: 'na loja' }).na;
export function linkLoja(o, lugar, classe) {
  return '<a class="' + classe + '" href="' + esc(o.href || '#') + '" target="_blank" rel="sponsored nofollow noopener" data-clique="' + esc(o.id) + '" data-lugar="' + lugar + '">';
}
/* peça da prateleira: um produto, com a oferta mais barata entre as lojas */
export function pecaHTML(g) {
  const o = g.melhor, href = '/oferta/' + g.slug, venc = precoVencido(o), p = venc ? 0 : corte(o), lojas = new Set(g.ofertas.map((x) => x.loja)).size;
  return '<article class="peca' + (venc ? ' peca-vencida' : '') + '">' +
    '<a class="peca-foto" href="' + href + '" tabindex="-1" aria-hidden="true">' + fotoHTML(o) + (p >= 5 ? '<span class="corte">-' + p + '%</span>' : '') + '</a>' +
    '<h3 class="peca-nome"><a href="' + href + '">' + nomeHTML(o.titulo) + '</a></h3>' + tomadasHTML(o) +
    (venc ? '<p class="sem-preco">Preço em conferência</p><p class="cond">Veja o valor de agora direto na loja.</p>'
      : '<div class="valor">' + (o.antes ? antesHTML(o) : '') + precoHTML(o.preco) + '</div>' +
        '<p class="cond">' + esc([o.condicao, parcelasTexto(o)].filter(Boolean).join(', ')) + '</p>') +
    (o.menor && !venc ? '<p class="terra">Menor preço desde ' + dataBR(o.menor).slice(0, 5) + '</p>' : '') +
    (o.aviso ? '<p class="aviso">' + esc(o.aviso) + '</p>' : '') +
    linkLoja(o, 'prateleira', 'botao') + botaoTexto(o) + '</a>' +
    '<p class="conferido">' + (venc ? 'Última conferência ' : 'Conferido ') + quando(o.conferidoEm) + (lojas > 1 ? '. <a href="' + href + '">Compare ' + lojas + ' lojas</a>' : '') + '</p></article>';
}

/* oferta em destaque do início: a melhor que funciona na tomada escolhida */
export function destaqueHTML(g) {
  const o = g.melhor;
  return '<section class="larg destaque" aria-label="Oferta em destaque"><a class="destaque-foto" href="/oferta/' + g.slug + '" tabindex="-1" aria-hidden="true">' + fotoHTML(o, true) + (corte(o) >= 5 ? '<span class="corte">-' + corte(o) + '%</span>' : '') + '</a>' +
    '<div class="destaque-texto"><h2><a href="/oferta/' + g.slug + '">' + nomeHTML(o.titulo) + '</a></h2>' + tomadasHTML(o) + (o.ficha.length ? '<dl class="ficha-curta">' + o.ficha.slice(0, 3).map((x) => '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>').join('') + '</dl>' : '') + '</div>' +
    '<div class="destaque-preco">' + (o.antes ? antesHTML(o) : '') + precoHTML(o.preco) + '<p class="cond">' + esc([o.condicao, parcelasTexto(o)].filter(Boolean).join(', ')) + '</p>' +
    (o.menor ? '<p class="terra">Menor preço desde ' + dataBR(o.menor).slice(0, 5) + '</p>' : '') + linkLoja(o, 'destaque', 'botao') + botaoTexto(o) + '</a><p class="conferido">Conferido ' + quando(o.conferidoEm) + '</p></div></section>';
}
/* o que o início e as listas mostram: o destaque (só no início, sem outros filtros) e o resto, sem repetir */
export function montarLista(ofertas, f, comDestaque) {
  const grupos = filtrar(ofertas, f);
  const livre = comDestaque && !f.q && !f.tipo && !f.loja && !f.ate;
  const destaque = livre ? filtrar(ofertas, { ...f, ordem: 'corte' }).find((g) => !precoVencido(g.melhor)) || null : null;
  return { total: grupos.length, destaque, grupos: destaque && grupos.length > 4 ? grupos.filter((g) => g.chave !== destaque.chave) : grupos };
}
