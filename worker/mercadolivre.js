// Busca no catálogo oficial do Mercado Livre: traz nome, marca, modelo, voltagem, ficha e foto. Só o painel usa.
// O preço não vem: a API do Mercado Livre não libera preço de anúncios de outros vendedores.
// Precisa dos segredos ML_CLIENT_ID e ML_CLIENT_SECRET (os mesmos do site de livros servem).
let TOKEN = { valor: '', ate: 0 };
async function token(env) {
  if (TOKEN.valor && Date.now() < TOKEN.ate) return TOKEN.valor;
  const r = await fetch('https://api.mercadolibre.com/oauth/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: env.ML_CLIENT_ID, client_secret: env.ML_CLIENT_SECRET }) });
  if (!r.ok) return '';
  const j = await r.json();
  TOKEN = { valor: j.access_token || '', ate: Date.now() + Math.max(60, (j.expires_in || 21600) - 600) * 1000 };
  return TOKEN.valor;
}
async function ler(caminho, env) {
  for (let i = 0; i < 3; i++) {
    const t = await token(env);
    if (!t) return { erro: 'O Mercado Livre recusou as chaves ML_CLIENT_ID e ML_CLIENT_SECRET.' };
    const r = await fetch('https://api.mercadolibre.com' + caminho, { headers: { authorization: 'Bearer ' + t, accept: 'application/json' } });
    if (r.ok) return { dados: await r.json() };
    if (r.status === 401) { TOKEN = { valor: '', ate: 0 }; continue; }
    if (r.status === 404) return { erro: 'Produto não encontrado no catálogo.' };
    if (r.status !== 429 && r.status < 500) return { erro: 'O Mercado Livre respondeu com o erro ' + r.status + '.' };
    await new Promise((ok) => setTimeout(ok, 700 * (i + 1)));
  }
  return { erro: 'O Mercado Livre está ocupado. Tente de novo em um minuto.' };
}
const FORA = /^(BRAND|MODEL|VOLTAGE|GTIN|EMPTY_GTIN_REASON|SELLER_SKU|LINE|ITEM_CONDITION|ALPHANUMERIC_MODEL|DETAILED_MODEL|MPN|COLOR|MAIN_COLOR|FILTRABLE_COLOR|MANUFACTURER|WARRANTY.*|PACKAGE.*|IS_.*|WITH_.*|INCLUDES_.*|HAS_.*|SHIPMENT.*|CATALOG.*|PRODUCT_.*)$/;
export function traduzir(p) {
  const at = p.attributes || [], v = (id) => { const a = at.find((x) => x.id === id); return a ? String(a.value_name || '').trim() : ''; };
  const volt = v('VOLTAGE'), foto = ((p.pictures || [])[0] || {}).url || '';
  const voltagens = /bivolt|100.*240/i.test(volt) ? ['bivolt'] : [/110|127/.test(volt) && '127', /220/.test(volt) && '220'].filter(Boolean);
  return { id: p.id, titulo: p.name || '', marca: v('BRAND'), modelo: v('ALPHANUMERIC_MODEL') || v('MODEL'), voltagens, foto: foto.replace(/^http:/, 'https:'), link: 'https://www.mercadolivre.com.br/p/' + p.id,
    ficha: at.filter((a) => a.name && a.value_name && !FORA.test(a.id) && !/^(sim|n[aã]o)$/i.test(a.value_name) && String(a.value_name).length <= 60).slice(0, 10).map((a) => [a.name, a.value_name]) };
}
export async function buscarCatalogo(env, busca) {
  if (!env.ML_CLIENT_ID || !env.ML_CLIENT_SECRET) return { erro: 'Para buscar no catálogo, cadastre ML_CLIENT_ID e ML_CLIENT_SECRET no Cloudflare.' };
  const id = (String(busca).match(/\/p\/(MLB\d+)/i) || String(busca).match(/^(MLB\d+)$/i) || [])[1];
  if (id) { const r = await ler('/products/' + id.toUpperCase(), env); return r.erro ? r : { produtos: [traduzir(r.dados)] }; }
  const r = await ler('/products/search?status=active&site_id=MLB&limit=8&q=' + encodeURIComponent(String(busca).slice(0, 120)), env);
  return r.erro ? r : { produtos: (r.dados.results || []).slice(0, 8).map(traduzir) };
}
