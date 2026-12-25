// Tenta quebrar o site local. Uso: npm run dev  e, em outra janela:  node testes/seguranca.mjs   (senha local: teste)
import assert from 'node:assert/strict';
const B = 'http://localhost:8787', A = { authorization: 'Basic ' + Buffer.from('x:teste').toString('base64') }, P = { ...A, 'x-painel': '1', 'content-type': 'application/json' };
const ir = (u, o = {}) => fetch(B + u, { redirect: 'manual', ...o }), post = (u, c, h = {}) => ir(u, { method: 'POST', body: typeof c === 'string' ? c : JSON.stringify(c), headers: h });
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

// painel fechado sem senha, em todas as portas
for (const u of ['/admin', '/admin/', '/admin/api/dados', '/admin/api/copia', '/admin/api/catalogo?q=x', '/foto/../admin', '/admin/qualquer']) ok((await ir(u)).status === 401, u + ' abriu sem senha');
for (const r of ['oferta', 'conferir', 'apagar', 'config', 'restaurar', 'postar', 'pedido-feito', 'foto']) {
  ok((await post('/admin/api/' + r, {}, { 'x-painel': '1' })).status === 401, r + ' gravou sem senha');
  ok((await post('/admin/api/' + r, {}, A)).status === 403, r + ' aceitou pedido vindo de outro site');
}
ok((await ir('/admin', { headers: A })).headers.get('cache-control') === 'no-store', 'painel guardado em cache');

// código malicioso escrito por visitante ou vindo de uma cópia adulterada
const mau = '"><img src=x onerror=alert(1)><script>alert(2)</script>', solto = /<img src=x|<script>alert/;
for (const u of ['/?q=' + encodeURIComponent(mau), '/categoria/cozinha?loja=' + encodeURIComponent(mau), '/?ate=' + encodeURIComponent(mau), '/?v=' + encodeURIComponent(mau), '/tipo/' + encodeURIComponent(mau)]) ok(!solto.test(await (await ir(u)).text()), 'código solto em ' + u);
const base = { titulo: 'Teste ' + mau, tipo: 'air-fryer', loja: 'Amazon', link: 'https://www.amazon.com.br/dp/B0TESTE123', preco: 100, marca: mau, modelo: mau, condicao: mau, cupom: mau, aviso: mau, comentario: mau, ficha: [[mau, mau]], foto: 'https://x.com/"onerror=1' };
const s = await (await post('/admin/api/oferta', base, P)).json();
ok(s.oferta && !solto.test(await (await ir('/oferta/' + s.oferta.slug)).text()) && !solto.test(await (await ir('/')).text()), 'código solto na oferta');
ok((await post('/admin/api/oferta', { ...base, link: 'javascript:alert(1)' }, P)).status === 400, 'aceitou link javascript:');
await post('/admin/api/config', { email: mau, responsavel: mau, whatsapp: 'javascript:alert(1)', telegram: 'https://t.me/' + mau }, P);
await new Promise((k) => setTimeout(k, 300));
for (const u of ['/', '/privacidade', '/sobre']) { const h = await (await ir(u)).text(); ok(!solto.test(h) && !h.includes('javascript:alert'), 'código solto na configuração em ' + u); }
await post('/admin/api/config', { email: '', responsavel: '', whatsapp: '', telegram: '' }, P);
ok((await post('/admin/api/apagar', { id: "' OR 1=1 --" }, P)).status === 200 && (await (await ir('/admin/api/dados', { headers: A })).json()).ofertas.length > 0, 'injeção no banco apagou ofertas');

// proxy de fotos só para as lojas permitidas
for (const u of ['http://127.0.0.1/', 'https://http2.mlstatic.com.golpe.com/a.jpg', 'https://golpe.com/?http2.mlstatic.com', 'file:///etc/passwd', 'http://http2.mlstatic.com/a.jpg', 'https://a@golpe.com/a.jpg']) ok((await ir('/foto?u=' + encodeURIComponent(u))).status === 400, 'proxy abriu ' + u);
ok((await ir('/admin/api/foto', { method: 'POST', body: '<svg onload=alert(1)>', headers: { ...A, 'x-painel': '1', 'content-type': 'image/svg+xml' } })).status === 400, 'aceitou SVG como foto');

// lixo, tamanho e excesso
for (const c of ['null', '[]', '{', '"a"', '']) ok((await post('/api/clique', c)).status < 500, 'quebrou com ' + c);
ok((await post('/api/pedido', { texto: 'a'.repeat(9000) })).status === 413, 'aceitou pedido enorme');
const l = []; for (let i = 0; i < 8; i++) l.push((await post('/api/pedido', { texto: 'produto ' + i })).status);
ok(l.filter((x) => x === 200).length <= 6, 'sem limite de pedidos');
for (const u of ['/.dev.vars', '/wrangler.jsonc', '/worker/index.js', '/.git/config', '/package.json', '/_headers']) ok((await ir(u)).status === 404, u + ' exposto');
const h = (await ir('/')).headers;
for (const k of ['content-security-policy', 'strict-transport-security', 'x-content-type-options', 'x-frame-options', 'referrer-policy', 'permissions-policy']) ok(h.get(k), 'falta ' + k);
ok((await ir('/js/nucleo.js')).headers.get('x-content-type-options') === 'nosniff', 'falta nosniff nos arquivos');

// senha errada 10 vezes: trava, até com a senha certa
const e = []; for (let i = 0; i < 12; i++) e.push((await ir('/admin', { headers: { authorization: 'Basic ' + Buffer.from('x:errada' + i).toString('base64') } })).status);
ok(e.filter((x) => x === 401).length === 10 && e.at(-1) === 429 && (await ir('/admin', { headers: A })).status === 429, 'sem trava de senha: ' + e);
console.log(n + ' testes de segurança passaram.');
