// Confere as regras que mexem com dinheiro e com voltagem. Uso: npm run teste
import assert from 'node:assert/strict';
import * as n from '../site/js/nucleo.js';
const cfg = { tagAmazon: 'minha-20', mlMattTool: '99', mlMattWord: 'eu' }, agora = new Date().toISOString(), ha = (h) => new Date(Date.now() - h * 36e5).toISOString();
const o = (x) => ({ id: 'p-' + Math.random(), titulo: 'Produto', marca: 'Lumar', modelo: 'X1', tipo: 'air-fryer', voltagens: ['127'], loja: 'Amazon', link: 'https://www.amazon.com.br/dp/B012345678', preco: 100, antes: 150, ficha: [], conferidoEm: agora, criadoEm: agora, ...x });

// links de afiliado
assert.equal(n.linkFinal(o({ link: 'https://www.amazon.com.br/Nome-Do-Produto/dp/B0ABCDE123/ref=sr_1?tag=outra-20&x=1' }), cfg), 'https://www.amazon.com.br/dp/B0ABCDE123?tag=minha-20');
assert.equal(n.linkFinal(o({ link: 'https://amzn.to/abc' }), cfg), 'https://amzn.to/abc');
assert.match(n.linkFinal(o({ loja: 'Mercado Livre', link: 'https://www.mercadolivre.com.br/p/MLB1?matt_tool=1' }), cfg), /matt_tool=99&matt_word=eu$/);
assert.equal(n.linkFinal(o({ loja: 'Mercado Livre', link: 'https://meli.la/abc' }), cfg), 'https://meli.la/abc');
assert.equal(n.linkFinal(o({ loja: 'Magalu', link: 'https://www.magazinevoce.com.br/magazineeu/p/1/' }), cfg), 'https://www.magazinevoce.com.br/magazineeu/p/1/');
assert.match(n.problemaNoLink({ loja: 'Magalu', link: 'https://www.magazineluiza.com.br/x/p/1/' }, cfg), /Parceiro Magalu/);
assert.match(n.problemaNoLink({ loja: 'Amazon', link: 'https://www.amazon.com.br/dp/B0ABCDE123' }, {}), /tag/);
assert.equal(n.problemaNoLink({ loja: 'Amazon', link: 'https://www.amazon.com.br/dp/B0ABCDE123' }, cfg), '');
assert.match(n.problemaNoLink({ link: 'https://amazon.com.br.golpe.com/dp/B0ABCDE123' }, cfg), /não é da Amazon/);
assert.ok(n.arrumarOferta(o({ link: 'javascript:alert(1)' })).erros.length);

// prazos do preço
assert.equal(n.ehPublica(o({ conferidoEm: ha(24 * 6) })), true); assert.equal(n.ehPublica(o({ conferidoEm: ha(24 * 8) })), false);
assert.equal(n.precoVencido(o({ conferidoEm: ha(47) })), false); assert.equal(n.precoVencido(o({ conferidoEm: ha(49) })), true);
assert.equal(n.pecaHTML(n.agrupar([o({ conferidoEm: ha(60), preco: 123.45 })])[0]).includes('123'), false, 'preço vencido não pode aparecer');

// voltagem
assert.equal(n.servePara(o({ voltagens: ['127'] }), '220'), false); assert.equal(n.servePara(o({ voltagens: ['bivolt'] }), '220'), true); assert.equal(n.servePara(o({ voltagens: [] }), '220'), true);
assert.deepEqual(n.lerTitulo('Cafeteira Mondial 110V/220V').voltagens, ['127', '220'], 'duas versões não é o mesmo que bivolt');
assert.deepEqual(n.lerTitulo('Cafeteira Mondial Bivolt').voltagens, ['bivolt']);

// mesma mercadoria em duas lojas: uma peça só, com a mais barata; com filtro de 220 V, a mais barata que serve
const duas = [o({ id: 'a', preco: 100, voltagens: ['127'] }), o({ id: 'b', preco: 120, voltagens: ['220'], loja: 'Magalu' })];
assert.equal(n.filtrar(duas, { ordem: 'corte' }).length, 1); assert.equal(n.filtrar(duas, { ordem: 'corte' })[0].melhor.id, 'a'); assert.equal(n.filtrar(duas, { ordem: 'corte', v: '220' })[0].melhor.id, 'b');

// números
for (const [t, v] of [['R$ 1.299,90', 1299.9], ['1.299', 1299], ['1299.90', 1299.9], ['45,9', 45.9], ['', 0], ['abc', 0]]) assert.equal(n.numero(t), v);
assert.equal(n.arrumarOferta(o({ antes: 90 })).oferta.antes, 0, 'preço de antes menor que o de hoje não vira desconto');
// nada digitado vira código na página
assert.equal(/<img src=x/.test(n.pecaHTML(n.agrupar([o({ titulo: '<img src=x onerror=alert(1)>', aviso: '"><script>' })])[0])), false);
console.log('Tudo certo.');
