// Banco de dados do site (Durable Object com SQLite, incluído no plano gratuito do Cloudflare).
// Guarda ofertas, histórico de preço, cliques, visitas, pedidos, fotos enviadas e configurações. Nenhum dado pessoal.
import { DurableObject } from 'cloudflare:workers';
import { diaSP, ehPublica, precoVencido, corte, horasDesde, arrumarOferta, semAcento, slugOferta, chaveProduto, DIAS_HISTORICO } from '../site/js/nucleo.js';

// códigos do Mercado Livre: os mesmos do Colecionador de Livros. A tag da Amazon fica vazia até este site ser cadastrado no programa.
const CONFIG_PADRAO = { tagAmazon: '', mlMattTool: '20762185', mlMattWord: 'guilhermerdscorreia', email: '', responsavel: '', whatsapp: '', telegram: '', instagram: '', telegramChat: '', telegramAuto: false, telegramMinimo: 20, telegramPorVez: 3 };

export class Banco extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    for (const t of [
      'ofertas (id TEXT PRIMARY KEY, slug TEXT NOT NULL, dados TEXT NOT NULL)',
      'enderecos (slug TEXT PRIMARY KEY, id TEXT NOT NULL)',
      'precos (id TEXT NOT NULL, dia TEXT NOT NULL, preco REAL NOT NULL, PRIMARY KEY (id, dia))',
      'cliques (id TEXT NOT NULL, dia TEXT NOT NULL, lugar TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (id, dia, lugar))',
      'visitas (dia TEXT NOT NULL, origem TEXT NOT NULL, novas INTEGER NOT NULL, voltas INTEGER NOT NULL, PRIMARY KEY (dia, origem))',
      'pedidos (chave TEXT PRIMARY KEY, texto TEXT NOT NULL, vezes INTEGER NOT NULL, ultimo TEXT NOT NULL, feito INTEGER NOT NULL DEFAULT 0)',
      'postados (id TEXT PRIMARY KEY, em TEXT NOT NULL, preco REAL NOT NULL)',
      'fotos (id TEXT PRIMARY KEY, tipo TEXT NOT NULL, bytes BLOB NOT NULL)',
      'config (chave TEXT PRIMARY KEY, valor TEXT NOT NULL)'
    ]) this.sql.exec('CREATE TABLE IF NOT EXISTS ' + t);
    this.limites = new Map();
  }
  linhas(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  config() {
    const c = { ...CONFIG_PADRAO };
    for (const l of this.linhas('SELECT chave, valor FROM config')) if (l.chave in c) c[l.chave] = JSON.parse(l.valor);
    return c;
  }
  salvarConfig(novo) {
    for (const k in CONFIG_PADRAO) if (k in novo) {
      let v = novo[k];
      if (typeof CONFIG_PADRAO[k] === 'boolean') v = !!v;
      else if (typeof CONFIG_PADRAO[k] === 'number') v = Math.max(1, Math.min(90, Math.round(Number(v) || CONFIG_PADRAO[k])));
      else v = String(v || '').trim().slice(0, 200);
      this.sql.exec('INSERT INTO config (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor', k, JSON.stringify(v));
    }
    return this.config();
  }
  ofertas() { return this.linhas('SELECT slug, dados FROM ofertas').map((l) => ({ ...JSON.parse(l.dados), slug: l.slug })); }

  /* tudo o que as páginas precisam: ofertas (com o selo de menor preço já calculado) e configurações */
  tudo() {
    const menores = new Map(this.linhas("SELECT id, MIN(dia) AS desde, COUNT(*) AS dias, MIN(preco) AS menor, MAX(preco) AS maior FROM precos WHERE dia >= date('now', '-180 days') GROUP BY id").map((l) => [l.id, l]));
    const ofertas = this.ofertas().map((o) => {
      const h = menores.get(o.id);
      return { ...o, menor: h && h.dias >= DIAS_HISTORICO && o.preco <= h.menor + 0.001 && h.maior > o.preco + 0.005 ? h.desde : '' };
    });
    return { ofertas, config: this.config() };
  }
  /* preço mais baixo de cada dia, entre as lojas que vendem o mesmo produto */
  historico(ids) {
    const l = ids.slice(0, 20).map(String);
    if (!l.length) return [];
    return this.linhas('SELECT dia, MIN(preco) AS preco FROM precos WHERE id IN (' + l.map(() => '?').join(',') + ") AND dia >= date('now', '-365 days') GROUP BY dia ORDER BY dia", ...l);
  }
  idDoEndereco(slug) { const l = this.linhas('SELECT id FROM enderecos WHERE slug = ?', slug)[0]; return l ? l.id : ''; }

  anotarPreco(o) {
    if (o.acabou || !(o.preco > 0) || precoVencido(o)) return;
    // vale o último preço conferido no dia; assim uma correção de digitação não deixa rastro no gráfico
    this.sql.exec('INSERT INTO precos (id, dia, preco) VALUES (?, ?, ?) ON CONFLICT(id, dia) DO UPDATE SET preco = excluded.preco', o.id, diaSP(), o.preco);
  }
  gravar(o) {
    const chave = chaveProduto(o);
    // endereço: o mesmo dos outros anúncios do produto; se for produto novo, sai do título e nunca mais muda
    let slug = (this.linhas('SELECT slug FROM ofertas WHERE id = ?', o.id)[0] || {}).slug || (this.ofertas().find((x) => x.id !== o.id && chaveProduto(x) === chave) || {}).slug || '';
    if (!slug) {
      const base = slugOferta(o); slug = base;
      for (let i = 2; this.linhas('SELECT 1 AS x FROM enderecos WHERE slug = ?', slug).length; i++) slug = base + '-' + i;
    }
    this.sql.exec('INSERT INTO enderecos (slug, id) VALUES (?, ?) ON CONFLICT(slug) DO NOTHING', slug, o.id);
    this.sql.exec('INSERT INTO ofertas (id, slug, dados) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET slug = excluded.slug, dados = excluded.dados', o.id, slug, JSON.stringify(o));
    this.anotarPreco(o);
    return { ...o, slug };
  }
  salvarOferta(bruta) {
    const { oferta, erros } = arrumarOferta(bruta);
    if (erros.length) return { erros };
    if (!oferta.id) oferta.id = 'p-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    return { oferta: this.gravar(oferta) };
  }
  /* conferência rápida: preço novo (ou o mesmo) e a hora de agora */
  conferir(id, preco, acabou) {
    const l = this.linhas('SELECT dados FROM ofertas WHERE id = ?', id)[0];
    if (!l) return { erros: ['Oferta não encontrada.'] };
    const o = JSON.parse(l.dados);
    if (acabou) o.acabou = true;
    else { o.acabou = false; if (preco > 0 && preco !== o.preco) { o.preco = preco; o.parcelas = null; if (o.antes <= preco) o.antes = 0; } o.conferidoEm = new Date().toISOString(); }
    return { oferta: this.gravar(o) };
  }
  apagar(id) {
    for (const t of ['ofertas', 'precos', 'cliques', 'postados', 'enderecos']) this.sql.exec('DELETE FROM ' + t + ' WHERE id = ?', id);
    // o endereço continua valendo se outra loja vende o mesmo produto
    for (const l of this.linhas('SELECT id, slug FROM ofertas')) this.sql.exec('INSERT INTO enderecos (slug, id) VALUES (?, ?) ON CONFLICT(slug) DO NOTHING', l.slug, l.id);
    return { ok: true };
  }
  rotina() {
    const ofertas = this.ofertas();
    for (const o of ofertas) this.anotarPreco(o);
    this.sql.exec("DELETE FROM precos WHERE dia < date('now', '-400 days')");
    this.sql.exec("DELETE FROM cliques WHERE dia < date('now', '-180 days')");
    this.sql.exec("DELETE FROM visitas WHERE dia < date('now', '-400 days')");
    return this.paraPostar();
  }

  /* ---------- Telegram ---------- */
  paraPostar() {
    const c = this.config();
    if (!c.telegramAuto) return [];
    const ja = new Map(this.linhas('SELECT id, em, preco FROM postados').map((l) => [l.id, l]));
    return this.ofertas().filter((o) => ehPublica(o) && !precoVencido(o) && corte(o) >= c.telegramMinimo && !(ja.has(o.id) && (horasDesde(ja.get(o.id).em) < 72 || ja.get(o.id).preco <= o.preco)))
      .sort((a, b) => corte(b) - corte(a)).slice(0, c.telegramPorVez);
  }
  marcarPostada(id, preco) { this.sql.exec('INSERT INTO postados (id, em, preco) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET em = excluded.em, preco = excluded.preco', id, new Date().toISOString(), preco); }

  /* ---------- contagens e pedidos (com limite por IP, só em memória) ---------- */
  passou(ip, que, max) {
    const k = que + '|' + ip, agora = Date.now(), l = (this.limites.get(k) || []).filter((t) => t > agora - 36e5);
    if (l.length >= max) return false;
    l.push(agora); this.limites.set(k, l);
    if (this.limites.size > 8000) for (const x of this.limites.keys()) if (!x.startsWith('senha|')) this.limites.delete(x);
    return true;
  }
  /* senha do painel: 10 erros em 15 minutos travam aquele IP */
  errosDe(ip) { return (this.limites.get('senha|' + ip) || []).filter((t) => t > Date.now() - 9e5); }
  senhaTravada(ip) { return this.errosDe(ip).length >= 10; }
  senhaErrada(ip) { this.limites.set('senha|' + ip, [...this.errosDe(ip), Date.now()]); }
  clique(ip, id, lugar) {
    if (!this.passou(ip, 'clique', 60) || !this.linhas('SELECT 1 AS x FROM ofertas WHERE id = ?', id).length) return false;
    this.sql.exec('INSERT INTO cliques (id, dia, lugar, n) VALUES (?, ?, ?, 1) ON CONFLICT(id, dia, lugar) DO UPDATE SET n = n + 1', id, diaSP(), lugar);
    return true;
  }
  visita(ip, origem, volta) {
    if (!this.passou(ip, 'visita', 30)) return false;
    this.sql.exec('INSERT INTO visitas (dia, origem, novas, voltas) VALUES (?, ?, ?, ?) ON CONFLICT(dia, origem) DO UPDATE SET novas = novas + excluded.novas, voltas = voltas + excluded.voltas', diaSP(), origem, volta ? 0 : 1, volta ? 1 : 0);
    return true;
  }
  pedir(ip, bruto) {
    const texto = String(bruto || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
    const chave = semAcento(texto).replace(/[^a-z0-9]+/g, ' ').trim();
    if (chave.length < 3) return { erro: 'Escreva o produto que você procura.' };
    if (!this.passou(ip, 'pedido', 6)) return { erro: 'Você já fez vários pedidos nesta hora. Tente de novo mais tarde.' };
    this.sql.exec('INSERT INTO pedidos (chave, texto, vezes, ultimo) VALUES (?, ?, 1, ?) ON CONFLICT(chave) DO UPDATE SET vezes = vezes + 1, ultimo = excluded.ultimo, feito = 0', chave, texto, new Date().toISOString());
    this.sql.exec('DELETE FROM pedidos WHERE chave IN (SELECT chave FROM pedidos ORDER BY ultimo DESC LIMIT -1 OFFSET 2000)');
    return { ok: true };
  }
  pedidoFeito(chave) { this.sql.exec('UPDATE pedidos SET feito = 1 WHERE chave = ?', chave); return { ok: true }; }

  /* ---------- painel ---------- */
  painel() {
    return {
      ...this.tudo(),
      pedidos: this.linhas('SELECT chave, texto, vezes, ultimo FROM pedidos WHERE feito = 0 ORDER BY vezes DESC, ultimo DESC LIMIT 200'),
      cliques: this.linhas("SELECT id, SUM(CASE WHEN dia >= date('now', '-7 days') THEN n ELSE 0 END) AS semana, SUM(n) AS mes FROM cliques WHERE dia >= date('now', '-30 days') GROUP BY id"),
      lugares: this.linhas("SELECT lugar, SUM(n) AS n FROM cliques WHERE dia >= date('now', '-7 days') GROUP BY lugar ORDER BY n DESC"),
      visitas: this.linhas("SELECT origem, SUM(CASE WHEN dia >= date('now', '-7 days') THEN novas + voltas ELSE 0 END) AS semana, SUM(novas + voltas) AS mes, SUM(voltas) AS voltas FROM visitas WHERE dia >= date('now', '-30 days') GROUP BY origem ORDER BY mes DESC"),
      postados: this.linhas('SELECT id, em FROM postados')
    };
  }
  copia() { return { feitaEm: new Date().toISOString(), config: this.config(), ofertas: this.ofertas(), precos: this.linhas('SELECT id, dia, preco FROM precos ORDER BY id, dia') }; }
  restaurar(c) {
    let n = 0;
    for (const b of (Array.isArray(c.ofertas) ? c.ofertas : []).slice(0, 5000)) { const { oferta, erros } = arrumarOferta(b); if (!erros.length && oferta.id) { this.gravar(oferta); n++; } }
    for (const p of (Array.isArray(c.precos) ? c.precos : []).slice(0, 200000)) if (/^[a-z0-9-]{3,40}$/.test(p.id) && /^\d{4}-\d\d-\d\d$/.test(p.dia) && p.preco > 0) this.sql.exec('INSERT INTO precos (id, dia, preco) VALUES (?, ?, ?) ON CONFLICT(id, dia) DO NOTHING', p.id, p.dia, Number(p.preco));
    if (c.config && typeof c.config === 'object') this.salvarConfig(c.config);
    return { ofertas: n };
  }
  guardarFoto(tipo, bytes) {
    const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    this.sql.exec('INSERT INTO fotos (id, tipo, bytes) VALUES (?, ?, ?)', id, tipo, bytes);
    return '/foto/' + id;
  }
  foto(id) { const l = this.linhas('SELECT tipo, bytes FROM fotos WHERE id = ?', id)[0]; return l ? { tipo: l.tipo, bytes: l.bytes } : null; }
}
