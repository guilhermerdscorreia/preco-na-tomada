# Choque de Preço

Site de ofertas de eletrodomésticos: Amazon, Mercado Livre e Magalu, com filtro pela voltagem da casa (127 V ou 220 V).

- **Para publicar e usar:** leia [COMO-PUBLICAR.md](COMO-PUBLICAR.md).
- **Para trocar o nome do site:** mude `site/js/marca.js`, `site/manifest.json`, o título de `worker/painel.html` e a imagem `site/img/og.png`.

| Pasta | O que tem |
| --- | --- |
| `site/` | Arquivos entregues direto: visual, letras, desenhos e a interação das páginas e do painel |
| `site/js/nucleo.js` | Regras usadas pelo site, pelo painel e pelo servidor: links de afiliado, prazos, voltagem, filtros |
| `worker/` | Servidor no Cloudflare: páginas, banco de dados, painel com senha, Telegram e catálogo do Mercado Livre |
| `testes/` | `npm run teste` confere as regras. `exemplos.mjs` enche o site local com produtos de mentira |

O repositório e o projeto no Cloudflare se chamam `preco-na-tomada`, o nome provisório do começo. Não mude: é esse nome que liga um ao outro e guarda o banco de dados.

As ofertas ficam no banco do Cloudflare, não no GitHub. O GitHub guarda só o código.
