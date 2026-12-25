// Leitor do texto copiado das lojas, nome curto e avisos. Os textos imitam os jeitos comuns de copiar; não são páginas reais.
import assert from 'node:assert/strict';
import * as n from '../site/js/nucleo.js';
const T = {
amazon_limpo:`Eletrodomésticos › Máquinas de Lavar e Secadoras › Máquinas de Lavar
Máquina de Lavar Colormaq 13kg com Turbo Lavagem e 16 Programas Branca Lca13abranac 127v
Visite a loja Colormaq
4,4 4,4 de 5 estrelas    312 avaliações de clientes
-43% R$ 1.250,65
De: R$ 2.199,00
à vista no Pix ( 5% off)
ou R$ 1.316,47 em até 12x de R$ 109,71 sem juros Ver parcelas disponíveis
Entrega GRÁTIS: segunda-feira, 4 de Janeiro
Voltagem: 127V
127V R$ 1.250,65
220V R$ 1.399,00
Marca\tColormaq
Capacidade\t13 Quilogramas
Dimensões do produto: P x L x A\t62P x 59L x 102A centímetros
Cor\tBranco
Garantia do fornecedor\t1 ano
Patrocinado
Máquina de Lavar Electrolux 13kg R$ 1.899,00`,
amazon_colado:`Máquina de Lavar Colormaq 13kg com Turbo Lavagem e 16 Programas Branca Lca13abranac 127v
-43%
R$1.25065
De: R$2.199,00R$2.199,00
Em até 12x R$ 109,71 sem juros
Voltagem: 127.0 Volts`,
amazon_quebrado:`Fritadeira Elétrica Air Fryer Mondial 4L 1500W Preto AFN-40-BI 220V
R$
329
,
90
no Pix
Preço sugerido: R$ 499,90
em até 10x de R$ 34,72 sem juros
Número do modelo
AFN-40-BI`,
magalu:`Maquina de Lavar Roupas Automatica 12KG Colormaq LCA12 Turbo Lavagem
4.7 (1724)R$ 2.199,90
10 vez de R$ 178,94 sem juros(5% de desconto no pix)ou R$ 1.699,90
no Pix
Voltagem
127V
220V`,
magalu2:`Lavadora de Roupas Consul 13kg Cesto Inox 16 Programas de Lavagem Branca CWH13ABANA
4.9
(92)
5% OFF
R$ 3.639,00
R$ 1.799,00
no Pix
Ou 10x de R$ 189,37 sem juros
Cupom LAVA100`,
ml:`Novo  |  +1000 vendidos
Ar-condicionado Split Inverter LG Dual Voice 12000 Btu Frio 220v S3-q12ja31a
4.8 (2031)
R$2.899
R$2.199
24% OFF
em 12x R$183,25 sem juros
Ver os meios de pagamento
Chegará grátis amanhã
Voltagem: 220V
Marca: LG
Modelo: S3-Q12JA31A`,
ml_cent:`Liquidificador Philips Walita 1200w 3 Litros Ri2240 Preto 110v
R$29990
R$189
90
37% OFF
em
6x
R$ 31,65
sem juros`,
sem_pix:`Smart TV 50" 4K TCL 50P7L Google TV
R$ 1.899,00
em até 10x de R$ 189,90 sem juros
Frete R$ 49,90
Economize R$ 200,00 com cupom`,
conflito:`Lavadora Midea 13kg MA512 127V
R$ 1.799,00 no Pix
Voltagem: 220V`,
lixo:`oi tudo bem`, vazio:``};

const ler = (k) => { const r = n.lerPagina(T[k]); return [r.preco, r.antes, r.parcelas ? r.parcelas.n + 'x' + r.parcelas.valor : '', r.condicao, r.modelo, r.voltagens.join()]; };
const PIX = 'à vista no Pix';
assert.deepEqual(ler('amazon_limpo'), [1250.65, 2199, '12x109.71', PIX, 'LCA13', '127']);
assert.deepEqual(ler('amazon_colado'), [1250.65, 2199, '12x109.71', '', 'LCA13', '127']);
assert.deepEqual(ler('amazon_quebrado'), [329.9, 499.9, '10x34.72', PIX, 'AFN-40-BI', '220']);
assert.deepEqual(ler('magalu'), [1699.9, 2199.9, '10x178.94', PIX, 'LCA12', '']);
assert.equal(n.lerPagina(T.magalu).alertas.length, 1, 'com as duas voltagens na página, não escolhe por conta própria');
assert.deepEqual(ler('magalu2'), [1799, 3639, '10x189.37', PIX, 'CWH13AB', '']);
assert.deepEqual(ler('ml'), [2199, 2899, '12x183.25', '', 'S3-Q12JA31A', '220']);
assert.deepEqual(ler('ml_cent'), [189.9, 299.9, '6x31.65', '', 'RI2240', '127']);
assert.deepEqual(ler('sem_pix'), [1899, 0, '10x189.9', '', '50P7L', '']);
assert.equal(n.lerPagina(T.conflito).alertas.length, 1);
for (const k of ['lixo', 'vazio']) assert.equal(n.lerPagina(T[k]).preco, 0);
n.lerPagina('R$ '.repeat(60000)); n.lerPagina('a\n'.repeat(90000));   // texto enorme não trava

assert.equal(n.limparNome('Máquina de Lavar Colormaq 13kg com Turbo Lavagem e 16 Programas Branca Lca13abranac 127v', 'LCA13'), 'Máquina de Lavar Colormaq 13 kg com Turbo Lavagem e 16 Programas Branca LCA13');
assert.equal(n.limparNome('Smart TV 50" TCL 4K UHD QLED 50P7L Google TV', '50P7L'), 'Smart TV 50" TCL 4K UHD QLED Google TV 50P7L');
for (const [a, b] of [['Lca13abranac', 'LCA13'], ['CWH13ABANA', 'CWH13AB'], ['AF55D-127', 'AF55D'], ['AFN-40-BI', 'AFN-40-BI'], ['50P7L', '50P7L'], ['PRE221', 'PRE221']]) assert.equal(n.limparModelo(a), b);
const o = { titulo: 'Lavadora Colormaq 13 kg LCA13', modelo: 'LCA13', tipo: 'lavadora', voltagens: ['127'], preco: 1250.65, antes: 1599, condicao: PIX, parcelas: { n: 12, valor: 109.71, semJuros: true }, foto: '/foto/x' };
assert.deepEqual(n.avisosDaOferta(o), [], 'oferta certa não gera aviso');
assert.equal(n.avisosDaOferta({ ...o, parcelas: { n: 12, valor: 109.77, semJuros: true } })[0].corrige.valor, 109.71);
assert.ok(n.avisosDaOferta({ ...o, voltagens: [] })[0].grave); assert.ok(n.avisosDaOferta({ ...o, titulo: o.titulo + ' 220V' })[0].grave); assert.ok(n.avisosDaOferta({ ...o, parcelas: { n: 12, valor: 90, semJuros: true } })[0].grave);
assert.match(n.avisosDaOferta({ ...o, antes: 2199 })[0].texto, /43%/);
console.log('Leitor, nomes e avisos: tudo certo.');
