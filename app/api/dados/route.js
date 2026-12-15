import { createHash } from 'crypto';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const chave = (c) => 'cf:' + createHash('sha256').update(c).digest('hex');
const erro = (msg, status) => NextResponse.json({ erro: msg }, { status });

async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(cmd), cache: 'no-store' });
  if (!r.ok) throw new Error('redis');
  return (await r.json()).result;
}

export async function GET(req) {
  const c = new URL(req.url).searchParams.get('codigo') || '';
  if (!URL_ || !TOKEN) return erro('Banco de dados não configurado', 503);
  if (c.length < 6) return erro('Código muito curto', 400);
  try {
    const v = await redis(['GET', chave(c)]);
    return NextResponse.json({ dados: v ? JSON.parse(v) : null });
  } catch { return erro('Falha ao ler', 502); }
}

export async function PUT(req) {
  const { codigo = '', dados } = await req.json().catch(() => ({}));
  if (!URL_ || !TOKEN) return erro('Banco de dados não configurado', 503);
  if (codigo.length < 6 || !dados) return erro('Pedido inválido', 400);
  const texto = JSON.stringify(dados);
  if (texto.length > 900000) return erro('Dados grandes demais', 413);
  try {
    await redis(['SET', chave(codigo), texto]);
    return NextResponse.json({ ok: true });
  } catch { return erro('Falha ao salvar', 502); }
}
