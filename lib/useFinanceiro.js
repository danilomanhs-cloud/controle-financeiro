'use client';
import { useEffect, useRef, useState } from 'react';
import { aporte, mudaMes, quintoDiaUtil, valorEm } from './util';

const KEY = 'controle-financeiro-v1';
const vazio = { salario: {}, fixas: [], entradas: [], variaveis: [], ok: {}, bancos: [], diversao: {}, objetivos: [], ajuste: {}, v: 0 };
const motivo = async (r) => {
  try { const j = await r.json(); return j.erro || `Erro ${r.status}`; } catch { return r.status === 404 ? 'A rota /api/dados não existe no deploy (a pasta app/api não subiu para o GitHub).' : `Erro ${r.status}`; }
};
const uid = () => Math.random().toString(36).slice(2, 9);

export function useFinanceiro(mes) {
  const [d, setD] = useState(vazio);
  const [pronto, setPronto] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [sync, setSync] = useState('');
  const [puxou, setPuxou] = useState(false);
  const enviado = useRef(0);
  const vAtual = useRef(0);

  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) setD({ ...vazio, ...JSON.parse(s) });
      setCodigo(localStorage.getItem('cf-codigo') || '');
    } catch {}
    setPronto(true);
  }, []);

  useEffect(() => {
    vAtual.current = d.v || 0;
    if (pronto) try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {}
  }, [d, pronto]);

  // ---- Sincronização entre aparelhos (o dado mais novo vence) ----
  const puxa = async (c) => {
    try {
      const r = await fetch(`/api/dados?codigo=${encodeURIComponent(c)}`);
      if (!r.ok) throw new Error(await motivo(r));
      const { dados } = await r.json();
      if (dados && (dados.v || 0) > vAtual.current) { enviado.current = dados.v; setD({ ...vazio, ...dados }); }
      else if (!dados && vAtual.current) setD((p) => ({ ...p, v: Date.now() })); // primeira vez: sobe os dados deste aparelho
      setPuxou(true); setSync('Sincronizado');
    } catch (e) { setSync('Não foi possível sincronizar. ' + (e.message || '')); }
  };

  useEffect(() => {
    if (!pronto || !codigo) return;
    puxa(codigo);
    const volta = () => puxa(codigo);
    window.addEventListener('focus', volta);
    return () => window.removeEventListener('focus', volta);
  }, [pronto, codigo]);

  useEffect(() => {
    if (!pronto || !codigo || !puxou || !d.v || d.v === enviado.current) return;
    const t = setTimeout(async () => {
      try {
        const r = await fetch('/api/dados', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ codigo, dados: d }) });
        if (!r.ok) throw new Error(await motivo(r));
        enviado.current = d.v; setSync('Sincronizado');
      } catch (e) { setSync('Não foi possível sincronizar. ' + (e.message || '')); }
    }, 1000);
    return () => clearTimeout(t);
  }, [d, codigo, pronto, puxou]);

  const tentaDeNovo = () => { setSync(''); setPuxou(false); if (codigo) puxa(codigo); };
  const ativaCodigo = (c) => {
    const x = c.trim();
    try { localStorage.setItem('cf-codigo', x); } catch {}
    setPuxou(false); setSync(''); setCodigo(x);
  };

  // ---- Cálculo de qualquer mês ----
  const calc = (m) => {
    const marca = (l) => ({ ...l, ok: !!d.ok[`${m}|${l.id}`] });
    return {
      entradas: [{ id: 'salario', nome: 'Salário líquido', valor: valorEm(d.salario, m), fixo: true, dia: quintoDiaUtil(m) }, ...d.entradas.filter((e) => e.mes === m)].map(marca),
      fixas: d.fixas.filter((f) => f.desde <= m && (!f.ate || f.ate >= m)).map((f) => ({ ...f, valor: valorEm(f.valores, m) })).map(marca),
      variaveis: d.variaveis.filter((v) => v.mes === m).map((v) => {
        const cartao = v.forma === 'cartao';
        const pago = !!d.ok[`${m}|${v.id}`];
        return { ...v, forma: cartao ? 'cartao' : 'dinheiro', ok: cartao ? pago : true, travado: !cartao, rotulo: cartao ? `Cartão de crédito, ${pago ? 'pago' : 'a pagar'}` : 'Dinheiro/Pix, já descontado' };
      }),
    };
  };
  const soma = (l, soOk) => l.filter((x) => !soOk || x.ok).reduce((s, x) => s + x.valor, 0);
  const resultado = (m) => {
    const c = calc(m);
    const ent = soma(c.entradas);
    const sai = soma([...c.fixas, ...c.variaveis]);
    const div = valorEm(d.diversao, m);
    const apo = d.objetivos.reduce((s, o) => s + aporte(o, m), 0);
    return { c, ent, sai, div, apo, liquido: ent - sai - div - apo };
  };

  // Sobra acumulada: tudo que sobrou (ou faltou) nos meses anteriores passa para o mês seguinte
  const primeiro = [...Object.keys(d.salario), ...d.fixas.map((f) => f.desde), ...d.entradas.map((e) => e.mes), ...d.variaveis.map((v) => v.mes)].sort()[0];
  // O que de fato entrou e saiu em um mês (só o que está marcado como recebido/pago)
  const realizado = (m) => {
    const c = calc(m);
    const pagaveis = [...c.fixas, ...c.variaveis];
    return soma(c.entradas, true) - soma(pagaveis, true) - valorEm(d.diversao, m) + ((d.ajuste || {})[m] || 0);
  };
  let anterior = 0, anteriorTenho = 0, anteriorDiv = 0;
  if (primeiro && primeiro < mes)
    for (let m = primeiro, i = 0; m < mes && i < 600; m = mudaMes(m, 1), i++) {
      anterior += resultado(m).liquido;   // previsto: segue a "Sobra no fim do mês"
      anteriorTenho += realizado(m);      // real: segue o "Tenho agora"
      anteriorDiv += valorEm(d.diversao, m); // Diversão já descontada nos meses anteriores
    }

  const atual = resultado(mes);
  const { entradas, fixas, variaveis } = atual.c;
  const cartao = variaveis.filter((v) => v.forma === 'cartao');
  const contas = [...fixas, ...variaveis];
  const t = {
    sal: valorEm(d.salario, mes), entradas: atual.ent, recebido: soma(entradas, true),
    contas: soma(contas), pago: soma(contas, true), cartao: soma(cartao),
    diversao: atual.div, aportes: atual.apo, anterior, anteriorTenho, ajuste: (d.ajuste || {})[mes] || 0,
  };
  t.falta = t.contas - t.pago;
  t.tenho = anteriorTenho + t.recebido - t.pago - t.diversao + t.ajuste;
  t.tenhoBancos = t.tenho + anteriorDiv + t.diversao; // "Tenho agora" sem a Diversão: é isso que se divide entre os bancos
  t.sobra = anterior + t.entradas - t.contas - t.diversao - t.aportes;

  const serie = Array.from({ length: 12 }, (_, i) => {
    const m = mudaMes(mes, i - 11);
    const r = resultado(m);
    return { mes: m, entradas: r.ent, saidas: r.sai };
  });

  // ---- Ações ----
  const mut = (fn) => setD((p) => ({ ...fn(p), v: Date.now() }));
  const lista = (campo) => ({
    add: (x) => mut((p) => ({ ...p, [campo]: [...p[campo], { id: uid(), ...x }] })),
    edita: (id, x) => mut((p) => ({ ...p, [campo]: p[campo].map((i) => (i.id === id ? { ...i, ...x } : i)) })),
    remove: (id) => mut((p) => ({ ...p, [campo]: p[campo].filter((i) => i.id !== id) })),
  });
  const bancosAc = lista('bancos');
  const objAc = lista('objetivos');

  const alterna = (id) => mut((p) => ({ ...p, ok: { ...p.ok, [`${mes}|${id}`]: !p.ok[`${mes}|${id}`] } }));

  const adiciona = (tipo, { nome, valor, dia, forma, mes: m = mes }) =>
    mut((p) => {
      const id = uid();
      if (tipo === 'fixas') return { ...p, fixas: [...p.fixas, { id, nome, dia, desde: m, valores: { [m]: valor } }] };
      if (tipo === 'variaveis') return { ...p, variaveis: [...p.variaveis, { id, nome, dia, valor, mes: m, forma }] };
      return { ...p, [tipo]: [...p[tipo], { id, nome, dia, valor, mes: m }] };
    });

  // Salário e contas fixas: o novo valor vale deste mês em diante
  const edita = (tipo, id, valor) =>
    mut((p) => {
      if (id === 'salario') return { ...p, salario: { ...p.salario, [mes]: valor } };
      if (tipo === 'fixas') return { ...p, fixas: p.fixas.map((f) => (f.id === id ? { ...f, valores: { ...f.valores, [mes]: valor } } : f)) };
      return { ...p, [tipo]: p[tipo].map((x) => (x.id === id ? { ...x, valor } : x)) };
    });

  const editaDia = (tipo, id, dia) =>
    mut((p) => ({ ...p, [tipo]: p[tipo].map((x) => (x.id === id ? { ...x, dia: dia ? Math.min(31, Number(dia)) : null } : x)) }));

  // Conta fixa apagada some deste mês em diante (os meses anteriores continuam)
  const remove = (tipo, id) =>
    mut((p) =>
      tipo === 'fixas'
        ? { ...p, fixas: p.fixas.map((x) => (x.id === id ? { ...x, ate: mudaMes(mes, -1) } : x)) }
        : { ...p, [tipo]: p[tipo].filter((x) => x.id !== id) }
    );

  // Ajuste manual do "Tenho agora" (usado em "Sem banco definido"): vale deste mês em diante
  const ajustaTenho = (delta) => mut((p) => ({ ...p, ajuste: { ...(p.ajuste || {}), [mes]: Math.round(((((p.ajuste || {})[mes]) || 0) + delta) * 100) / 100 } }));
  const zeraAjuste = () => mut((p) => { const a = { ...(p.ajuste || {}) }; delete a[mes]; return { ...p, ajuste: a }; });

  const setDiversao = (valor) => mut((p) => ({ ...p, diversao: { ...p.diversao, [mes]: valor } }));
  const restaura = (obj) => mut(() => ({ ...vazio, ...obj }));
  const restauraMes = () =>
    mut((p) => ({
      ...p,
      entradas: p.entradas.filter((e) => e.mes !== mes),
      variaveis: p.variaveis.filter((v) => v.mes !== mes),
      ok: Object.fromEntries(Object.entries(p.ok).filter(([k]) => !k.startsWith(`${mes}|`))),
    }));

  return { pronto, d, entradas, fixas, variaveis, contas, t, serie, alterna, adiciona, edita, editaDia, remove, setDiversao, restaura, restauraMes, bancosAc, objAc, ajustaTenho, zeraAjuste, codigo, sync, ativaCodigo, tentaDeNovo };
}
