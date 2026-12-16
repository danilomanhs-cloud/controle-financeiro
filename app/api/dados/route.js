import { createHash } from 'crypto';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Aceita os nomes padrão e também variáveis com prefixo (ex: STORAGE_KV_REST_API_URL)
const acha = (...fins) => {
  for (const f of fins) {
    if (process.env[f]) return process.env[f];
    const k = Object.keys(process.env).find((n) => n.endsWith('_' + f) && process.env[n]);
    if (k) return process.env[k];
  }
  return '';
};
const URL_ = acha('KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL');
const TOKEN = acha('KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_TOKEN');
const chave = (c) => 'cf:' + createHash('sha256').update(c).digest('hex');
const erro = (msg, status) => NextResponse.json({ erro: msg }, { status });

async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(cmd), cache: 'no-store' });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).result;
}

export async function GET(req) {
  const c = new URL(req.url).searchParams.get('codigo') || '';
  if (!URL_ || !TOKEN) return erro('O banco Upstash não está conectado a este projeto. Na Vercel, abra Storage, conecte o banco ao projeto e faça Redeploy.', 503);
  if (c.length < 6) return erro('O código precisa ter pelo menos 6 caracteres.', 400);
  try {
    const v = await redis(['GET', chave(c)]);
    return NextResponse.json({ dados: v ? JSON.parse(v) : null });
  } catch (e) { return erro('O banco respondeu com erro (' + (e.message || 'falha') + '). Confira se a conexão com o Upstash está correta e faça Redeploy.', 502); }
}

export async function PUT(req) {
  const { codigo = '', dados } = await req.json().catch(() => ({}));
  if (!URL_ || !TOKEN) return erro('O banco Upstash não está conectado a este projeto. Na Vercel, abra Storage, conecte o banco ao projeto e faça Redeploy.', 503);
  if (codigo.length < 6 || !dados) return erro('Pedido inválido', 400);
  const texto = JSON.stringify(dados);
  if (texto.length > 900000) return erro('Dados grandes demais', 413);
  try {
    await redis(['SET', chave(codigo), texto]);
    return NextResponse.json({ ok: true });
  } catch (e) { return erro('O banco respondeu com erro (' + (e.message || 'falha') + '). Confira se a conexão com o Upstash está correta e faça Redeploy.', 502); }
}
