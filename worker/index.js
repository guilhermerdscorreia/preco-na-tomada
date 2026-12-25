// Servidor do site (Cloudflare Worker). Os arquivos de site/ são entregues direto; todo o resto passa por aqui.
import { agrupar, ehPublica, precoVencido, linkFinal, lerFiltros, fotoPermitida, numero } from '../site/js/nucleo.js';
import { inicio, lista, produto, texto, naoAchou, sitemap, PAGINAS_TEXTO } from './paginas.js';
import { buscarCatalogo } from './mercadolivre.js';
import { postar } from './telegram.js';
import painelHTML from './painel.html';
export { Banco } from './banco.js';

const banco = (env) => env.BANCO.get(env.BANCO.idFromName('site'));
const SEGURANCA = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'SAMEORIGIN', 'strict-transport-security': 'max-age=31536000', 'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'content-security-policy': "default-src 'self'; img-src 'self' data: blob:; object-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'" };
const html = (t, status = 200, cache = 'public, max-age=60') => new Response(t, { status, headers: { ...SEGURANCA, 'content-type': 'text/html; charset=utf-8', 'cache-control': cache } });
const json = (d, status = 200, cache = 'no-store') => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache, 'x-content-type-options': 'nosniff' } });
// em IPv6, quem tem um endereço tem milhões: conta a rede (/64), não o endereço
const ipDe = (r) => { const ip = r.headers.get('cf-connecting-ip') || 'x'; return ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip; };
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/;

/* dados das páginas, guardados por 20 s em cada servidor para não ler o banco a cada visita */
let CACHE = { ate: 0, ix: null };
async function indice(env) {
  if (CACHE.ix && Date.now() < CACHE.ate) return CACHE.ix;
  const { ofertas, config } = await banco(env).tudo();
  const ix = montar(ofertas, config);
  CACHE = { ate: Date.now() + 20000, ix };
  return ix;
}
function montar(ofertas, cfg) {
  for (const o of ofertas) o.href = linkFinal(o, cfg);
  const pub = ofertas.filter(ehPublica), grupos = new Map(), porId = new Map();
  for (const g of agrupar(pub)) { g.publico = true; grupos.set(g.chave, g); for (const o of g.ofertas) porId.set(o.id, g); }
  // produto sem nenhuma oferta valendo: a página continua, com o histórico
  for (const g of agrupar(ofertas.filter((o) => !ehPublica(o)))) {
    if (!grupos.has(g.chave)) { g.publico = false; grupos.set(g.chave, g); }
    for (const o of g.ofertas) porId.set(o.id, grupos.get(g.chave));
  }
  const porSlug = new Map(); for (const g of grupos.values()) porSlug.set(g.slug, g);
  return { pub, cfg, grupos, porId, porSlug };
}
/* o que o navegador recebe: só o necessário para filtrar e desenhar as peças */
const resumo = (o) => ({ id: o.id, slug: o.slug, titulo: o.titulo, marca: o.marca, modelo: o.modelo, tipo: o.tipo, voltagens: o.voltagens, loja: o.loja, href: o.href, preco: precoVencido(o) ? 0 : o.preco, antes: precoVencido(o) ? 0 : o.antes,
  condicao: o.condicao, parcelas: precoVencido(o) ? null : o.parcelas, foto: o.foto, ficha: o.ficha.slice(0, 3), aviso: o.aviso, destaque: o.destaque, menor: o.menor, conferidoEm: o.conferidoEm, criadoEm: o.criadoEm });

async function fotoDeFora(request, ctx) {
  const u = new URL(request.url), alvo = u.searchParams.get('u') || '';
  if (!fotoPermitida(alvo)) return new Response('Fonte de foto não permitida.', { status: 400 });
  const chave = new Request(u.origin + '/foto?u=' + encodeURIComponent(alvo)), guardada = await caches.default.match(chave);
  if (guardada) return guardada;
  const r = await fetch(alvo, { headers: { accept: 'image/webp,image/*' }, redirect: 'manual' }), tipo = r.headers.get('content-type') || '';
  if (!r.ok || !/^image\/(jpeg|png|webp|avif)/.test(tipo)) return new Response('Foto indisponível.', { status: 404, headers: { 'cache-control': 'public, max-age=3600' } });
  const resp = new Response(r.body, { headers: { 'content-type': tipo, 'cache-control': 'public, max-age=2592000', 'x-content-type-options': 'nosniff' } });
  ctx.waitUntil(caches.default.put(chave, resp.clone()));
  return resp;
}

/* ---------- painel: senha (segredo ADMIN_SENHA) e limite de tentativas ---------- */
const iguais = (a, b) => { const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b); let d = x.length ^ y.length; for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] || 0) ^ (y[i] || 0); return d === 0; };
async function barrar(request, env) {
  const t = (m, s, h) => new Response(m, { status: s, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', ...h } });
  if (!env.ADMIN_SENHA) return t('O painel ainda não tem senha. No Cloudflare, abra este Worker, entre em Settings, Variables and Secrets, e crie o segredo ADMIN_SENHA.', 403);
  const ip = ipDe(request), a = request.headers.get('authorization') || '';
  // as tentativas erradas são contadas no banco, que é um só para o mundo todo
  if (a && await banco(env).senhaTravada(ip)) return t('Muitas senhas erradas. Tente de novo em 15 minutos.', 429, { 'retry-after': '900' });
  let ok = false;
  if (a.startsWith('Basic ')) try { const x = new TextDecoder().decode(Uint8Array.from(atob(a.slice(6)), (c) => c.charCodeAt(0))); ok = iguais(x.slice(x.indexOf(':') + 1), env.ADMIN_SENHA); } catch (e) { ok = false; }
  if (ok) return null;
  if (a) await banco(env).senhaErrada(ip);
  return t('Digite a senha do painel.', 401, { 'www-authenticate': 'Basic realm="Painel", charset="UTF-8"' });
}
async function painel(request, env, url) {
  const nao = await barrar(request, env);
  if (nao) return nao;
  if (url.pathname === '/admin' || url.pathname === '/admin/') { const r = html(painelHTML, 200, 'no-store'); r.headers.set('x-robots-tag', 'noindex, nofollow'); r.headers.set('x-frame-options', 'DENY'); return r; }
  const b = banco(env), acao = url.pathname.slice('/admin/api/'.length);
  if (request.method === 'GET') {
    if (acao === 'dados') return json({ ...(await b.painel()), recursos: { catalogo: !!(env.ML_CLIENT_ID && env.ML_CLIENT_SECRET), telegram: !!env.TELEGRAM_BOT_TOKEN, senhaCurta: env.ADMIN_SENHA.length < 12 } });
    if (acao === 'catalogo') return json(await buscarCatalogo(env, url.searchParams.get('q') || ''));
    if (acao === 'copia') return json(await b.copia());
    return json({ erro: 'Não existe.' }, 404);
  }
  // só o próprio painel pode gravar: outro site não consegue mandar este cabeçalho
  if (request.method !== 'POST' || request.headers.get('x-painel') !== '1') return json({ erro: 'Pedido recusado.' }, 403);
  CACHE.ate = 0;
  if (acao === 'foto') {
    if (Number(request.headers.get('content-length')) > 900000) return json({ erro: 'Envie uma foto JPG, PNG ou WebP de até 900 KB.' }, 413);
    const tipo = request.headers.get('content-type') || '', bytes = await request.arrayBuffer();
    if (!/^image\/(jpeg|png|webp)$/.test(tipo) || !bytes.byteLength || bytes.byteLength > 900000) return json({ erro: 'Envie uma foto JPG, PNG ou WebP de até 900 KB.' }, 400);
    return json({ foto: await b.guardarFoto(tipo, bytes) });
  }
  let c = {}; try { c = (await request.json()) || {}; } catch (e) { return json({ erro: 'Pedido inválido.' }, 400); }
  const id = String(c.id || '');
  const feito = (r) => { CACHE.ate = 0; return json(r, r.erros || r.erro ? 400 : 200); };
  if (acao === 'oferta') return feito(await b.salvarOferta(c));
  if (acao === 'conferir') return feito(await b.conferir(id, numero(c.preco), !!c.acabou));
  if (acao === 'apagar') return feito(await b.apagar(id));
  if (acao === 'config') return feito({ config: await b.salvarConfig(c) });
  if (acao === 'pedido-feito') return feito(await b.pedidoFeito(String(c.chave || '')));
  if (acao === 'restaurar') return feito(await b.restaurar(c));
  if (acao === 'postar') {
    const { ofertas, config } = await b.tudo(), o = ofertas.find((x) => x.id === id);
    if (!o || !ehPublica(o) || precoVencido(o)) return json({ erro: 'Confira o preço desta oferta antes de postar.' }, 400);
    const r = await postar(env, o, config);
    if (r.ok) await b.marcarPostada(o.id, o.preco);
    return feito(r);
  }
  return json({ erro: 'Não existe.' }, 404);
}

const ORIGENS = new Set(['google', 'bing', 'outra-busca', 'ia', 'instagram', 'facebook', 'whatsapp', 'telegram', 'youtube', 'tiktok', 'pinterest', 'outro-site', 'direto']);
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    // sempre com criptografia: a senha do painel não pode passar por http
    if (url.protocol === 'http:' && !LOCAL.test(url.hostname)) { url.protocol = 'https:'; return Response.redirect(url.toString(), 301); }
    try { return await responder(request, env, ctx); } catch (e) {
      console.error(e);
      return new Response('O site teve um problema agora. Tente de novo em um minuto.', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'retry-after': '60' } });
    }
  },
  /* a cada 6 horas: anota os preços do dia e posta as melhores ofertas no Telegram, se estiver ligado */
  async scheduled(evento, env, ctx) {
    const b = banco(env), fila = await b.rotina();
    if (!fila.length) return;
    const cfg = (await b.tudo()).config;
    for (const o of fila) { const r = await postar(env, o, cfg); if (r.ok) await b.marcarPostada(o.id, o.preco); else { console.log(r.erro); break; } }
  }
};

async function responder(request, env, ctx) {
  const url = new URL(request.url), p = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : '/', origem = url.origin;
  if (p === '/admin' || p.startsWith('/admin/')) return painel(request, env, url);
  if (request.method === 'POST') {
    if (Number(request.headers.get('content-length')) > 4000) return json({ erro: 'Pedido grande demais.' }, 413);
    let c = {}; try { c = JSON.parse((await request.text()).slice(0, 2000)) || {}; } catch (e) { return json({ erro: 'Pedido inválido.' }, 400); }
    if (p === '/api/clique') return json({ ok: await banco(env).clique(ipDe(request), String(c.id || '').slice(0, 40), /^[a-z-]{1,20}$/.test(c.lugar) ? c.lugar : 'outro') });
    if (p === '/api/visita') return json({ ok: ORIGENS.has(c.origem) && await banco(env).visita(ipDe(request), c.origem, !!c.volta) });
    if (p === '/api/pedido') { const r = await banco(env).pedir(ipDe(request), c.texto); return json(r, r.erro ? 400 : 200); }
    return json({ erro: 'Não existe.' }, 404);
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 });
  if (p === '/foto') return fotoDeFora(request, ctx);
  let m = p.match(/^\/foto\/([a-z0-9]{5,30})$/);
  if (m) { const f = await banco(env).foto(m[1]); return f ? new Response(f.bytes, { headers: { 'content-type': f.tipo, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } }) : new Response('Foto não encontrada.', { status: 404 }); }
  if (p === '/robots.txt') return new Response('User-agent: *\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ' + origem + '/sitemap.xml\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });

  const ix = await indice(env), f = lerFiltros(url.searchParams);
  if (p === '/') return html(inicio(ix, f, origem));
  if (p === '/api/ofertas') return json(ix.pub.map(resumo), 200, 'public, max-age=30');
  if (p === '/sitemap.xml') return new Response(sitemap(ix, origem), { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
  m = p.match(/^\/(categoria|tipo|marca)\/([a-z0-9-]{1,60})$/);
  if (m) { const h = lista(ix, m[1], m[2], f, origem); return h ? html(h) : html(naoAchou(ix, origem), 404); }
  m = p.match(/^\/oferta\/([a-z0-9-]{1,100})$/);
  if (m) {
    const g = ix.porSlug.get(m[1]) || ix.porId.get(await banco(env).idDoEndereco(m[1]));
    if (!g) return html(naoAchou(ix, origem), 404);
    if (g.slug !== m[1]) return Response.redirect(origem + '/oferta/' + g.slug, 301);
    return html(produto(ix, g, await banco(env).historico([...ix.porId].filter((x) => x[1] === g).map((x) => x[0])), origem));
  }
  if (PAGINAS_TEXTO.includes(p.slice(1))) return html(texto(ix, p.slice(1), origem));
  return html(naoAchou(ix, origem), 404);
}
