# Como publicar e usar

## 1. Ligar o GitHub ao Cloudflare

1. No Cloudflare, abra **Workers & Pages** e crie um projeto a partir de um repositório do GitHub (como você fez no site de livros).
2. Escolha o repositório `preco-na-tomada` e dê ao projeto exatamente o nome **`preco-na-tomada`**.
3. Deixe o comando de build vazio. O comando de deploy é `npx wrangler deploy`.
4. Publique. O endereço provisório termina em `.workers.dev`. Enquanto ele for esse, o site avisa o Google para não indexar.

Depois disso, cada alteração no GitHub publica sozinha.

## 2. Criar a senha do painel

No projeto, abra **Settings**, depois **Variables and Secrets**, e crie estes segredos (tipo **Secret**):

| Nome | Precisa? | Para quê |
| --- | --- | --- |
| `ADMIN_SENHA` | Sim | Senha do painel. Use uma longa, que você não usa em outro lugar. Sem ela, o painel não abre |
| `ML_CLIENT_ID` e `ML_CLIENT_SECRET` | Não | Busca nome, voltagem, ficha e foto no catálogo do Mercado Livre. Os mesmos do site de livros servem |
| `TELEGRAM_BOT_TOKEN` | Não | Posta ofertas no canal do Telegram. Crie um robô novo no @BotFather e coloque-o como administrador do canal |

O painel fica em `/admin`. O usuário pode ser qualquer palavra; o que vale é a senha.

## 3. Colocar o domínio

1. Registre `choquedepreco.com.br` no [registro.br](https://registro.br).
2. Adicione o domínio ao Cloudflare e troque os servidores DNS no Registro.br pelos que o Cloudflare indicar.
3. No projeto, abra **Settings**, depois **Domains & Routes**, e adicione o domínio.
4. Para receber e-mail em `contato@`, ative o **Email Routing**, como no site de livros.

## 4. Programas de afiliados

- **Amazon:** antes de divulgar, adicione o endereço deste site à lista de sites da sua conta de Associados. Crie também uma tag só para ele, para saber de onde vem cada venda. Coloque a tag em **Configurações** no painel.
- **Mercado Livre:** os seus códigos já vieram preenchidos em **Configurações**. Links curtos do gerador (`meli.la`) também funcionam e não são alterados.
- **Magalu:** cadastre-se no Parceiro Magalu. Em cada oferta, use o link gerado lá. O painel avisa se você colar um link comum, que não gera comissão.

## 5. Cadastrar uma oferta

1. Na página do produto, selecione do nome até a ficha técnica (ou tudo, com Ctrl+A) e copie. No painel, abra **Adicionar oferta** e cole em **Jeito rápido**. Nome, preços, parcelas, voltagem, modelo e ficha são preenchidos. Depois cole o link.
2. **Confira a voltagem na página da loja.** É a informação mais importante do site: um aparelho 127 V ligado em 220 V pode queimar.
3. Compare os preços com a loja, resolva os pontos do quadro amarelo e publique. A oferta entra no ar na hora.
4. Mesmo produto em outra loja: use **Adicionar outra loja**. Com a mesma marca e o mesmo modelo, as ofertas viram uma página só, com comparação.

**Preço de antes:** use o preço que o produto costumava ter, não um valor de tabela que ninguém cobra. O desconto do site é calculado em cima dele.

**Fotos:** cole o endereço de uma foto do Mercado Livre ou do Magalu, ou envie um arquivo, como a foto de divulgação do fabricante. Fotos copiadas da Amazon não são aceitas, por causa das regras do programa dela. Sem foto, o site usa um desenho do aparelho.

## 6. Todo dia

Abra **Ofertas** e escolha **Conferir hoje**. Abra cada uma na loja, digite o preço e aperte Enter.

| Tempo sem conferir | O que acontece |
| --- | --- |
| 24 horas | Aparece em **Conferir hoje** |
| 48 horas | O preço some do site, e o botão vira “Ver preço” |
| 7 dias | A oferta sai da lista |

O aviso “Menor preço” só aparece depois de 14 dias de preços anotados.

De vez em quando, baixe a **cópia de segurança** em Configurações.
