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
/* "Lca13abranac" -> "LCA13": tira cor e voltagem coladas no código, que mudam de loja para loja */
export function limparModelo(m) {
  let s = String(m || '').trim().replace(/^[-–:.]+|[-–:.,]+$/g, '');
  if (!/\d/.test(s) || /\s/.test(s)) return s;
  s = s.toUpperCase();
  s = s.replace(/^(.*\d.*?)[-_/]?(?:127|110|220)V?$/, (t, a) => (/[A-Z]/.test(a) && /\d/.test(a) ? a : t)).replace(/[-_/]+$/, '');
  const w = s.match(/^([A-Z]{3}\d{2}[A-Z]{2})[AB]NA$/); if (w) return w[1];                       // Consul e Brastemp: ANA = 127 V, BNA = 220 V
  const c = s.match(/^([A-Z]{1,6}-?\d{1,4})[A-Z]*(?:BRAN|BRC|BCO|PRET|PTO|INOX|CINZ|VERM|PRAT|AZUL)[A-Z]*$/); if (c) return c[1];
  return s;
}
export const chaveProduto = (o) => (o.modelo && o.marca ? slugify(o.marca) + '|' + slugify(limparModelo(o.modelo)) : 'id|' + o.id);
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
  r.modelo = limparModelo(cand.find((w) => /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z0-9][A-Za-z0-9\-/.]{3,}$/.test(w) &&
    !/^\d+([.,]\d+)?(v|w|l|kg|g|ml|btus?|hz|pol|cm|mm|x|gb|tb|litros?|bocas?|em1)$/i.test(w) && !/^(127|110|220)v?[/-](110|127|220)v?$/i.test(w) && !/^(4k|8k|wi-?fi\d?|bluetooth\d?)$/i.test(w)) || '');
  return r;
}

/* ---------- nome curto: sem voltagem (o site já mostra), sem propaganda, medidas separadas e modelo no fim ---------- */
export function limparNome(titulo, modelo = '') {
  let t = String(titulo || '').replace(/\s+/g, ' ').trim();
  if (t.length > 12 && t === t.toUpperCase()) t = t.toLowerCase().replace(/(^|[\s-])([a-zà-ú])/g, (x, a, b) => a + b.toUpperCase()).replace(/ (De|Do|Da|Com|E|Para|Em|Sem) /g, (x) => x.toLowerCase());
  t = t.replace(/\b(frete gr[aá]tis|promo[cç][aã]o|oferta|lan[cç]amento|original|envio imediato|pronta entrega|black friday|imperd[ií]vel|com nota fiscal)\b[!]*/gi, ' ')
    .replace(/[\s,(/-]*\b(?:(?:127|110|220)\s*(?:v(?:olts?)?)?\s*(?:\/|ou|e|-)\s*(?:127|110|220)\s*v(?:olts?)?|(?:127|110|220)\s*v(?:olts?)?|bivolt(?: autom[aá]tico)?|(?:127|110|220)(?=\s*$))\b\)?/gi, ' ')
    .replace(/(?<![A-Za-z0-9.,])(\d+(?:[.,]\d+)*)\s*(kg|litros?|w|l|cm|btus?(?:\/h)?|pol|polegadas)\b/gi, (x, a, b) => a + ' ' + ({ kg: 'kg', w: 'W', l: 'L', cm: 'cm' }[b.toLowerCase()] || (/^btu/i.test(b) ? 'BTU' : b.toLowerCase())));
  const m = limparModelo(modelo);
  if (m) {   // tira o código de onde estiver e põe no fim, uma vez só
    t = t.split(' ').filter((w) => { const p = w.replace(/^[(,-]+|[),.-]+$/g, ''); return !(/\d/.test(p) && /[a-z]/i.test(p) && limparModelo(p) === m); }).join(' ');
  }
  const arruma = (s) => s.replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').replace(/\s*[|–—]\s*/g, ', ').replace(/\s-\s/g, ', ').replace(/\s+([,.)])/g, '$1').replace(/,(\s*,)+/g, ',').replace(/\s+/g, ' ').replace(/^[\s,.-]+|[\s,.(-]+$/g, '');
  t = arruma(t);
  // acentos que as lojas costumam esquecer
  t = t.replace(/\b(maquina|automatica|automatico|eletrica|eletrico|fogao|robo|oleo|agua|ceramica|televisao|purificador de agua)\b/gi, (x) => { const c = { maquina: 'máquina', automatica: 'automática', automatico: 'automático', eletrica: 'elétrica', eletrico: 'elétrico', fogao: 'fogão', robo: 'robô', oleo: 'óleo', agua: 'água', ceramica: 'cerâmica', televisao: 'televisão', 'purificador de agua': 'purificador de água' }[x.toLowerCase()]; return x[0] === x[0].toUpperCase() ? c[0].toUpperCase() + c.slice(1) : c; });
  const max = 88 - (m ? m.length + 1 : 0);
  while (t.length > max && /,/.test(t) && t.lastIndexOf(',') > 30) t = arruma(t.slice(0, t.lastIndexOf(',')));
  if (t.length > max) t = arruma(t.slice(0, max + 1).replace(/\s+\S*$/, '')).replace(/\s+(com|de|do|da|e|em|para|sem|no|na)$/i, '');
  return (m ? t + ' ' + m : t).trim();
}

/* ---------- lê o texto copiado da página da loja (nome, preços, parcelas, voltagem, ficha) ----------
   Só sugere: quem cadastra confere cada campo antes de publicar. */
const NUM = '(\\d{1,3}(?:\\.\\d{3})+(?:,\\d{2})?|\\d+(?:,\\d{2})?)';
export function lerPagina(bruto) {
  // junta preço quebrado em linhas ("R$ / 1.250 / , / 65") e centavos colados, sem a vírgula ("R$1.25065", "R$32990")
  let t = String(bruto || '').slice(0, 200000).replace(/[\u00a0\u2007\u202f]/g, ' ').replace(/\r/g, '')
    .replace(/R\$\s*(\d{1,3}(?:\.\d{3})*|\d+)\s*,\s*(\d{2})(?!\d)/g, 'R$ $1,$2')
    .replace(/R\$\s*(\d{1,3}(?:\.\d{3})+)(\d{2})(?![\d.,])/g, 'R$ $1,$2')
    .replace(/R\$\s*(\d{2,3})(\d{2})(?![\d.,])/g, 'R$ $1,$2')
    .replace(/R\$\s*(\d{1,3}(?:\.\d{3})*)[ \t]*\n[ \t]*(\d{2})[ \t]*(?=\n|$)/g, 'R$ $1,$2')
    .replace(/([:\t])\s*P x L x A\s*(?=\t|\n)/gi, '$1')
    .replace(/R\$\s+/g, 'R$ ').replace(/R\$(?=\d)/g, 'R$ ');
  const r = { titulo: '', preco: 0, antes: 0, parcelas: null, condicao: '', cupom: '', marca: '', modelo: '', tipo: '', voltagens: [], ficha: [], link: '', alertas: [] };
  const baixo = semAcento(t).length === t.length ? semAcento(t) : t.toLowerCase();

  const lk = [...t.matchAll(/https:\/\/[^\s"<>]+/g)].map((m) => m[0]).find((u) => lojaDoLink(u)); if (lk) r.link = lk;

  // parcelas: "12x de R$ 109,77 sem juros", "10 vez de R$ 178,94 sem juros", "em até 12x R$ 109,77"
  const parc = [...t.matchAll(new RegExp('(\\d{1,2})\\s*(?:x|vez(?:es)?)\\s*(?:iguais\\s*)?(?:de\\s*)?R\\$ ' + NUM + '([^\\n]{0,24})', 'gi'))].map((m) => ({ n: Number(m[1]), valor: numero(m[2]), semJuros: /sem\s*juros/i.test(m[3]) || /^\s*\n?\s*sem juros/i.test(t.slice(m.index + m[0].length, m.index + m[0].length + 14)), de: m.index, ate: m.index + m[0].length })).filter((p) => p.n > 1 && p.n <= 36 && p.valor > 0);

  // cada "R$" da página, com o que vem antes e depois dele (até o próximo preço)
  const v = [...t.matchAll(new RegExp('R\\$ ' + NUM, 'g'))].map((m) => ({ v: numero(m[1]), i: m.index, f: m.index + m[0].length }));
  v.forEach((x, k) => {
    const a = v[k - 1] ? v[k - 1].f : 0, d = v[k + 1] ? v[k + 1].i : t.length;
    x.antesTxt = baixo.slice(Math.max(a, x.i - 45), x.i); x.depois = baixo.slice(x.f, Math.min(d, x.f + 45));
    x.parcela = parc.some((p) => x.i >= p.de && x.i < p.ate);
    x.fora = x.parcela || /(frete|economi[zs]e|economia|cupom|garantia|seguro|cashback|entrega|acima de|instala|parcela|valor total|total a prazo|abaixo de)[^\n]{0,18}$/.test(x.antesTxt) || /^[^\n]{0,14}(de frete|de cashback|off no cupom|de economia)/.test(x.depois);
    x.prazo = /^[ \t]*(em até|em ate|em|a prazo)[ \t]*\d{0,2}\s*(x|vez)?/.test(x.depois) && !/^[ \t]*em\s*(estoque|pix)/.test(x.depois);
    x.pix = /^[^r]{0,22}?(no pix|via pix|pix|a vista|à vista)/.test(x.depois.replace(/\n/g, ' ')) || /(pix|a vista|à vista)[: ]{0,3}$/.test(x.antesTxt);
    x.velho = /(^|\s|:)(de|era|preco (de tabela|sugerido|anterior|normal|original|antigo|tipico|medio)|preço (de tabela|sugerido|anterior|normal|original|antigo|típico|médio))\s*:?\s*$/.test(x.antesTxt);
  });
  const bons = v.filter((x) => !x.fora && x.v > 5);
  const px = bons.find((x) => x.pix && !x.prazo && !x.velho) || bons.find((x) => !x.prazo && !x.velho && /-\s?\d{1,2}\s?%\s*$/.test(x.antesTxt)) || bons.find((x, k) => !x.prazo && !x.velho && !(bons[k + 1] && bons[k + 1].v < x.v && bons[k + 1].v > x.v * 0.25 && bons[k + 1].i - x.f < 60)) || bons[0] || null;
  if (px) {
    r.preco = px.v; if (px.pix) r.condicao = 'à vista no Pix';
    const perto = bons.filter((x) => x !== px && !x.prazo && x.v > px.v * 1.01 && x.v < px.v * 5 && Math.abs(x.i - px.i) < 420);
    const a = perto.find((x) => x.velho) || perto.filter((x) => x.i < px.i).pop();
    if (a) r.antes = a.v;
    const p = parc.filter((x) => Math.abs(x.de - px.i) < 1500 && x.n * x.valor >= px.v * 0.97 && x.n * x.valor <= px.v * 1.6).sort((a, b) => b.semJuros - a.semJuros || b.n - a.n)[0];
    if (p) r.parcelas = { n: p.n, valor: p.valor, semJuros: p.semJuros };
    if (!r.condicao && r.parcelas && r.parcelas.semJuros && r.parcelas.n * r.parcelas.valor > px.v * 1.012 && /pix|[àa] vista/.test(baixo.slice(px.f, px.f + 400))) r.condicao = 'à vista no Pix';
    // "de" igual ao total parcelado é só o preço no cartão, não um preço antigo
    if (r.antes && r.parcelas && Math.abs(r.antes - r.parcelas.n * r.parcelas.valor) < r.parcelas.n * 0.02 + 0.5) { const b = perto.filter((x) => x.v > r.antes * 1.01).pop(); r.antes = b ? b.v : 0; }
  }

  // nome: a linha antes do preço que mais parece nome de produto
  const linhas = t.slice(0, px ? px.i : 6000).split('\n').map((l) => l.trim()).filter((l) => l.length >= 18 && l.length <= 260 && !/R\$|›|»|https?:|^(visite|ir para|pular|frete|entrega|vendido|avalia|voltar|patrocinado|compre|resultados|conte[uú]do)/i.test(l));
  let melhor = 0;
  for (const l of linhas) { const x = lerTitulo(l), p = (x.tipo ? 3 : 0) + (x.marca ? 2 : 0) + (x.modelo ? 1 : 0) + (x.voltagens.length ? 1 : 0) + (l.length > 40 ? 1 : 0); if (p > melhor && x.tipo) { melhor = p; r.titulo = l; } }
  const li = lerTitulo(r.titulo);

  // ficha: "Rótulo: valor", "Rótulo<tab>valor" ou rótulo numa linha e valor na seguinte
  const par = (re) => { const m = t.match(new RegExp('(?:^|\\n)[ \\t•*-]*(?:' + re + ')[ \\t]*(?::|\\t|\\n)[ \\t:]*([^\\n\\t]{1,70})', 'i')); return m ? m[1].trim() : ''; };
  const mod = par('n[uú]mero do modelo|nome do modelo|modelo(?: alfanum[eé]rico)?|c[oó]digo do modelo');
  r.marca = li.marca || (/^[A-Za-zÀ-ú0-9+& .-]{2,30}$/.test(par('marca')) ? par('marca') : '');
  r.modelo = li.modelo || (/\d/.test(mod) && mod.length <= 30 ? limparModelo(mod.split(/\s{2,}|,/)[0]) : '');
  r.tipo = li.tipo;
  // "Voltagem: 127V" é a opção selecionada; "Voltagem", "127V", "220V" em linhas separadas são só as opções
  const lista = t.match(/(?:^|\n)[ \t]*(?:voltagem|tens[aã]o)[^\n:\t]{0,20}\n([\s\S]{0,60})/i), sel = t.match(/(?:^|\n)[ \t•*-]*(?:voltagem|tens[aã]o)(?: nominal| do produto)?[ \t]*[:\t][ \t]*([^\n]{2,30})/i);
  const volt = (s) => (/bivolt|100\s*v?\s*(?:-|a|~)\s*240/i.test(s) ? ['bivolt'] : [/\b(127|110)([.,]0)?\s*v?/i.test(s) && '127', /\b220([.,]0)?\s*v?/i.test(s) && '220'].filter(Boolean));
  const vs = sel ? volt(sel[1]) : [], vl = lista ? volt(lista[1]) : [], vp = vs.length ? vs : vl.length === 1 ? vl : [];
  r.voltagens = li.voltagens.length ? li.voltagens : vp;
  if (!r.voltagens.length && vl.length === 2) r.alertas.push('A página oferece 127 V e 220 V. Marque só a versão que tem este preço.');
  if (li.voltagens.length === 1 && vp.length === 1 && li.voltagens[0] !== vp[0] && li.voltagens[0] !== 'bivolt') r.alertas.push('O nome diz ' + VOLTAGENS[li.voltagens[0]] + ', mas a página mostra ' + VOLTAGENS[vp[0]] + '. Veja qual opção está selecionada na loja.');
  const F = [['Capacidade', 'capacidade(?: total| em volume| de lavagem| l[ií]quida)?'], ['Potência', 'pot[eê]ncia(?: nominal)?'], ['Consumo de energia', 'consumo(?: aproximado)? de energia|consumo de energia anual'], ['Programas', 'n[uú]mero de programas|quantidade de programas(?: de lavagens?)?|programas(?: de lavagem)?'], ['Centrifugação', 'velocidade(?: m[aá]xima)? de (?:centrifuga[cç][aã]o|rota[cç][aã]o)'],
    ['Tela', 'tamanho da tela'], ['Resolução', 'resolu[cç][aã]o'], ['Dimensões', 'dimens[oõ]es(?: do (?:produto|item|artigo))?[^:\\n\\t]{0,30}'], ['Peso', 'peso(?: do (?:produto|item))?'], ['Material', 'material(?: do cesto)?'], ['Cor', 'cor'], ['Garantia', 'garantia(?: do fabricante| do fornecedor)?']];
  for (const [nome, re] of F) { const x = par(re).replace(/quilogramas?/i, 'kg').replace(/^(\d+(?:[.,]\d+)?)\s*litros?$/i, '$1 L').replace(/(\d)\.0\b/, '$1').replace(/(\d)\s*(?:watts?)$/i, '$1 W'); if (x && x.length <= 60 && !/R\$|ver mais|selecion/i.test(x)) r.ficha.push([nome, x]); }
  for (const f of li.ficha) if (!r.ficha.some((x) => x[0] === f[0])) r.ficha.unshift(f);
  const cp = t.match(/(?:cupom|c[oó]digo)\s*:?\s+([A-Z][A-Z0-9]{4,19})\b/); if (cp && /\d/.test(cp[1])) r.cupom = cp[1];
  return r;
}

/* ---------- o que rever antes de publicar. grave = precisa confirmar; corrige = campos que o botão muda ---------- */
export function avisosDaOferta(o) {
  const l = [], li = lerTitulo(o.titulo), por = (texto, grave, rotulo, corrige) => l.push({ texto, grave: !!grave, rotulo: rotulo || '', corrige: corrige || null });
  const vs = o.voltagens || [];
  if (li.voltagens.length && vs.length && !vs.includes('bivolt') && !li.voltagens.includes('bivolt') && li.voltagens.some((v) => !vs.includes(v))) por('O nome diz ' + li.voltagens.map((v) => VOLTAGENS[v]).join(' e ') + ', mas você marcou ' + vs.map((v) => VOLTAGENS[v]).join(' e ') + '. Voltagem errada queima o aparelho.', true);
  else if (!vs.length && o.tipo && !SEM_TOMADA.has(o.tipo)) por('Falta marcar a voltagem. Confira na loja.', true);
  const p = o.parcelas;
  if (p && o.preco > 0) {
    const total = p.n * p.valor, d = 1 - o.preco / total;
    if (total < o.preco - p.n * 0.02 - 0.5) por('As parcelas somam ' + reais(total) + ', menos que o preço à vista. Um dos dois está errado.', true);
    else if (p.semJuros && d > 0.015 && d < 0.21) {
      if (!o.condicao) por('O preço é menor que o parcelado, então deve valer só no Pix. Preencha a condição.', false, 'Usar “à vista no Pix”', { condicao: 'à vista no Pix' });
      const cem = Math.round(d * 100), certa = Math.round(o.preco / (1 - cem / 100) / p.n * 100) / 100, dif = Math.abs(certa - p.valor);
      if (dif > 0.021 && dif < p.valor * 0.0025) por('A parcela pode ser ' + reais(certa) + ': é o valor que bate com ' + cem + '% de desconto no Pix. Confira na loja.', false, 'Usar ' + reais(certa), { valor: certa });
    } else if (p.semJuros && d >= 0.21) por('Parcelado sem juros sai ' + Math.round(d / (1 - d) * 100) + '% mais caro que à vista. Confira os dois valores.');
  }
  if (corte(o) >= 40) por('Desconto de ' + corte(o) + '%: confirme se o produto custava mesmo ' + reais(o.antes) + ' ou se é só o preço de tabela.');
  if (o.titulo && !o.foto) por('Sem foto, o site mostra um desenho.');
  if (o.modelo && limparModelo(o.modelo) !== o.modelo) por('Modelo mais limpo: ' + limparModelo(o.modelo) + '. Ajuda a comparar com outras lojas.', false, 'Usar ' + limparModelo(o.modelo), { modelo: limparModelo(o.modelo) });
  else if (o.titulo && !o.modelo) por('Sem o modelo, o site não compara esta oferta com outras lojas.');
  const curto = limparNome(o.titulo, o.modelo);
  if (o.titulo && curto.length >= 12 && curto !== o.titulo && (o.titulo.length > 90 || /\b(127|110|220)\s*v\b|bivolt/i.test(o.titulo))) por('Nome mais curto: “' + curto + '”.', false, 'Usar este nome', { titulo: curto });
  return l;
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
