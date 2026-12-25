// Só para testar no computador: preenche o site local com produtos de MENTIRA (marcas e preços inventados).
// Uso: npm run dev   e, em outra janela:   node testes/exemplos.mjs http://localhost:8787 teste
const [,, base = 'http://localhost:8787', senha = 'teste'] = process.argv;
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(base)) { console.error('Este arquivo só roda no computador, nunca no site publicado.'); process.exit(1); }
const h = (n) => new Date(Date.now() - n * 36e5).toISOString();
const L = { A: ['Amazon', 'https://www.amazon.com.br/dp/B0EXEMPL'], M: ['Mercado Livre', 'https://www.mercadolivre.com.br/p/MLB1000'], G: ['Magalu', 'https://www.magazinevoce.com.br/magazineexemplo/produto/p/ex'] };
const P = [
  ['Fritadeira sem óleo Lumar 5,5 L digital', 'Lumar', 'AF55D', 'air-fryer', ['127'], 'A', 329.9, 499.9, 'à vista no Pix', [10, 36.9, 1], [['Capacidade', '5,5 L'], ['Potência', '1.700 W'], ['Cesto', 'Antiaderente removível']], 2, 1],
  ['Fritadeira sem óleo Lumar 5,5 L digital', 'Lumar', 'AF55D', 'air-fryer', ['127', '220'], 'M', 349, 499.9, 'à vista no Pix', [12, 33.9, 0], [], 3],
  ['Fritadeira sem óleo Lumar 5,5 L digital', 'Lumar', 'AF55D', 'air-fryer', ['220'], 'G', 341.05, 459, 'à vista no Pix', [8, 44.88, 1], [], 5],
  ['Geladeira Frost Free Nortevale 400 litros inox com dispenser', 'Nortevale', 'GN400X', 'geladeira', ['127'], 'G', 2899, 3799, 'à vista no Pix', [10, 322.11, 1], [['Capacidade', '400 L'], ['Consumo', '39 kWh por mês']], 1],
  ['Lavadora de roupas Nortevale 13 kg cesto inox', 'Nortevale', 'LV13', 'lavadora', ['220'], 'M', 1649.9, 2199, 'à vista no Pix', [10, 183.32, 1], [['Capacidade', '13 kg']], 6],
  ['Micro-ondas Casavel 32 litros branco', 'Casavel', 'MO32B', 'micro-ondas', ['220'], 'A', 549, 699, '', [10, 54.9, 1], [['Capacidade', '32 L']], 4],
  ['Cafeteira espresso Torrelli 20 bar com vaporizador', 'Torrelli', 'ES20', 'cafeteira', ['bivolt'], 'A', 489.9, 799, 'à vista no Pix', [6, 88.9, 1], [['Pressão', '20 bar']], 9],
  ['Smart TV 50 polegadas 4K Visora', 'Visora', 'V50K', 'tv', ['bivolt'], 'G', 1899, 2499, 'à vista no Pix', [10, 211, 1], [['Tela', '50 polegadas']], 7],
  ['Ar-condicionado split inverter Friolar 12.000 BTU frio', 'Friolar', 'FI12', 'ar-condicionado', ['220'], 'M', 2199, 2890, 'à vista no Pix', [12, 203.61, 0], [['Potência', '12.000 BTU/h']], 3],
  ['Robô aspirador Lumar com mapeamento a laser', 'Lumar', 'RB9', 'robo-aspirador', ['bivolt'], 'A', 1299, 1999, 'com cupom', [10, 144.33, 1], [['Autonomia', '120 minutos']], 12],
  ['Ventilador de coluna Friolar 40 cm 6 pás', 'Friolar', 'VC40', 'ventilador', ['127'], 'M', 169.9, 249.9, 'à vista no Pix', null, [['Diâmetro', '40 cm']], 2],
  ['Liquidificador Torrelli 1.200 W jarra de vidro', 'Torrelli', 'LQ12', 'liquidificador', ['127'], 'A', 219, 299, '', [4, 54.75, 1], [['Potência', '1.200 W']], 20],
  ['Fogão 5 bocas Casavel mesa de vidro', 'Casavel', 'FG5V', 'fogao', ['bivolt'], 'G', 1149, 1499, 'à vista no Pix', [10, 127.67, 1], [['Bocas', '5']], 30],
  ['Soundbar Visora 2.1 com subwoofer sem fio', 'Visora', 'SB21', 'soundbar', ['bivolt'], 'M', 599.9, 899, 'à vista no Pix', [10, 66.66, 1], [['Potência', '200 W']], 8],
  ['Aspirador vertical sem fio Lumar 2 em 1', 'Lumar', 'AV2', 'aspirador', ['bivolt'], 'A', 459, 649, '', [9, 51, 1], [], 55],
  ['Ferro a vapor Casavel base cerâmica', 'Casavel', 'FV10', 'ferro', ['220'], 'M', 129.9, 179.9, '', null, [], 10],
  ['Freezer horizontal Nortevale 200 litros', 'Nortevale', 'FH200', 'freezer', [], 'G', 1799, 2099, 'à vista no Pix', [10, 199.89, 1], [['Capacidade', '200 L']], 14],
  ['Fone de ouvido sem fio Visora com cancelamento de ruído', 'Visora', 'FN7', 'fone', [], 'A', 279, 449, 'à vista no Pix', [5, 55.8, 1], [], 1]
];
const auth = 'Basic ' + Buffer.from('a:' + senha).toString('base64');
const mandar = (rota, c) => fetch(base + '/admin/api/' + rota, { method: 'POST', headers: { authorization: auth, 'x-painel': '1', 'content-type': 'application/json' }, body: JSON.stringify(c) }).then((r) => r.json());
await mandar('config', { tagAmazon: 'exemplo-20', mlMattTool: '111', mlMattWord: 'exemplo', whatsapp: 'https://whatsapp.com/channel/exemplo', telegram: 'https://t.me/exemplo', instagram: 'https://www.instagram.com/exemplo' });
const ofertas = P.map((p, i) => ({ id: 'ex-' + String(i).padStart(3, '0'), titulo: p[0], marca: p[1], modelo: p[2], tipo: p[3], voltagens: p[4], loja: L[p[5]][0], link: L[p[5]][1] + (p[5] === 'A' ? String.fromCharCode(65 + Math.floor(i / 10)) + (i % 10) : i), preco: p[6], antes: p[7], condicao: p[8],
  parcelas: p[9] && { n: p[9][0], valor: p[9][1], semJuros: !!p[9][2] }, ficha: p[10], conferidoEm: h(p[11]), criadoEm: h(200 - i), destaque: !!p[12],
  cupom: p[8] === 'com cupom' ? 'EXEMPLO100' : '', comentario: i === 0 ? 'Tamanho bom para 3 a 4 pessoas. O cesto sai inteiro, o que facilita lavar.\nSe a sua cozinha é 220 V, veja na tabela as lojas que vendem essa versão.' : '' }));
// histórico inventado, só para ver o gráfico
const precos = [];
for (const o of ofertas) for (let d = 45; d > 0; d--) { const v = o.preco * (1 + 0.09 * Math.round(2 + 2 * Math.sin((d + o.id.charCodeAt(5)) / 6)) / 2); precos.push({ id: o.id, dia: new Date(Date.now() - d * 864e5).toISOString().slice(0, 10), preco: Math.round(v) + 0.9 }); }
console.log(await mandar('restaurar', { ofertas, precos }));
