// Posta uma oferta no canal do Telegram. Precisa do segredo TELEGRAM_BOT_TOKEN e do canal em Configurações (ex.: @meucanal).
import { reais, corte, parcelasTexto, linkFinal, VOLTAGENS, LOJAS } from '../site/js/nucleo.js';
const e = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function mensagem(o, cfg) {
  const l = ['⚡ <b>' + e(o.titulo) + '</b>', ''];
  if (o.voltagens.length) l.push('🔌 ' + o.voltagens.map((v) => VOLTAGENS[v]).join(' e '));
  l.push(o.antes ? 'De <s>' + reais(o.antes) + '</s> por <b>' + reais(o.preco) + '</b> (-' + corte(o) + '%)' : 'Por <b>' + reais(o.preco) + '</b>');
  const c = [o.condicao, parcelasTexto(o)].filter(Boolean).join(', ');
  if (c) l.push(e(c));
  if (o.cupom) l.push('🎟 Cupom: <code>' + e(o.cupom) + '</code>');
  if (o.aviso) l.push('⚠️ ' + e(o.aviso));
  l.push('', '👉 <a href="' + e(linkFinal(o, cfg)) + '">Ver ' + e(LOJAS[o.loja].na) + '</a>', '', '<i>O preço pode mudar a qualquer momento.</i>');
  return l.join('\n');
}
export async function postar(env, o, cfg) {
  if (!env.TELEGRAM_BOT_TOKEN) return { erro: 'Falta o segredo TELEGRAM_BOT_TOKEN no Cloudflare.' };
  if (!cfg.telegramChat) return { erro: 'Preencha o canal do Telegram em Configurações.' };
  try {
    const r = await fetch((env.TELEGRAM_API || 'https://api.telegram.org') + '/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: cfg.telegramChat, parse_mode: 'HTML', text: mensagem(o, cfg) }) });
    const j = await r.json();
    return j.ok ? { ok: true } : { erro: 'O Telegram recusou: ' + (j.description || r.status) };
  } catch (x) { return { erro: 'Não foi possível falar com o Telegram agora.' }; }
}
