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
// busca: do jeito que as pessoas escrevem
const cat = [['Fritadeira sem óleo Lumar 5 L', 'air-fryer', ['127']], ['Micro-ondas Casavel 32 litros', 'micro-ondas', ['220']], ['Geladeira Frost Free 400 litros', 'geladeira', ['127']], ['Fogão 5 bocas', 'fogao', ['bivolt']], ['Smart TV 50 polegadas', 'tv', ['bivolt']],
  ['Ar-condicionado split 12.000 BTU', 'ar-condicionado', ['220']], ['Ventilador de coluna', 'ventilador', ['127']], ['Lavadora de roupas 13 kg', 'lavadora', ['220']], ['Fone sem fio Visora', 'fone', []], ['Robô aspirador Lumar', 'robo-aspirador', ['bivolt']]].map((x, i) => o({ id: 'c' + i, titulo: x[0], tipo: x[1], voltagens: x[2], marca: '', modelo: '' }));
const acha = (q) => n.filtrar(cat, { q, ordem: 'corte' }).map((g) => g.melhor.tipo);
for (const [q, t] of [['airfryer', 'air-fryer'], ['Air Fryer', 'air-fryer'], ['air fryers', 'air-fryer'], ['microondas', 'micro-ondas'], ['micro ondas', 'micro-ondas'], ['geladeiras', 'geladeira'], ['refrigerador', 'geladeira'], ['fogões', 'fogao'], ['televisão', 'tv'], ['TVs', 'tv'], ['tv 50', 'tv'],
  ['arcondicionado', 'ar-condicionado'], ['ventiladores', 'ventilador'], ['máquina de lavar', 'lavadora'], ['geladeira para 127', 'geladeira'], ['fones', 'fone'], ['robo aspirador', 'robo-aspirador']]) assert.deepEqual(acha(q), [t], 'busca por ' + q);
assert.deepEqual(acha('bicicleta'), []); assert.deepEqual(acha('geladeira 220'), [], 'não mostra geladeira 127 para quem escreve 220');
// aparelho a bateria não pede voltagem; os outros, sim
assert.equal(n.tomadasHTML(cat[8]).includes('Confirme'), false); assert.equal(n.tomadasHTML(o({ tipo: 'geladeira', voltagens: [] })).includes('Confirme'), true);
console.log('Tudo certo.');
