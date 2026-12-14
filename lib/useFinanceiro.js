'use client';
import { useEffect, useState } from 'react';
import { mudaMes, valorEm } from './util';

const KEY = 'controle-financeiro-v1';
const vazio = { salario: {}, fixas: [], entradas: [], variaveis: [], ok: {} };
const uid = () => Math.random().toString(36).slice(2, 9);

export function useFinanceiro(mes) {
  const [d, setD] = useState(vazio);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) setD({ ...vazio, ...JSON.parse(s) });
    } catch {}
    setPronto(true);
  }, []);

  useEffect(() => {
    if (pronto) try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {}
  }, [d, pronto]);

  // Monta as listas de qualquer mês (usado no mês atual e no gráfico)
  const calc = (m) => {
    const marca = (l) => ({ ...l, ok: !!d.ok[`${m}|${l.id}`] });
    return {
      entradas: [
        { id: 'salario', nome: 'Salário líquido', valor: valorEm(d.salario, m), fixo: true },
        ...d.entradas.filter((e) => e.mes === m),
      ].map(marca),
      fixas: d.fixas
        .filter((f) => f.desde <= m && (!f.ate || f.ate >= m))
        .map((f) => ({ ...f, valor: valorEm(f.valores, m) }))
        .map(marca),
      variaveis: d.variaveis.filter((v) => v.mes === m).map(marca),
    };
  };

  const soma = (l, soOk) => l.filter((x) => !soOk || x.ok).reduce((s, x) => s + x.valor, 0);
  const { entradas, fixas, variaveis } = calc(mes);
  const contas = [...fixas, ...variaveis];
  const t = { entradas: soma(entradas), recebido: soma(entradas, true), contas: soma(contas), pago: soma(contas, true) };
  t.falta = t.contas - t.pago;
  t.tenho = t.recebido - t.pago;
  t.sobra = t.entradas - t.contas;

  // Últimos 6 meses para o gráfico
  const serie = [-5, -4, -3, -2, -1, 0].map((i) => {
    const m = mudaMes(mes, i);
    const c = calc(m);
    return { mes: m, entradas: soma(c.entradas), saidas: soma([...c.fixas, ...c.variaveis]) };
  });

  const alterna = (id) => setD((p) => ({ ...p, ok: { ...p.ok, [`${mes}|${id}`]: !p.ok[`${mes}|${id}`] } }));

  const adiciona = (tipo, { nome, valor, dia, mes: m = mes }) =>
    setD((p) => {
      const id = uid();
      if (tipo === 'fixas')
        return { ...p, fixas: [...p.fixas, { id, nome, dia, desde: m, valores: { [m]: valor } }] };
      return { ...p, [tipo]: [...p[tipo], { id, nome, dia, valor, mes: m }] };
    });

  // Salário e contas fixas: o novo valor vale deste mês em diante
  const edita = (tipo, id, valor) =>
    setD((p) => {
      if (id === 'salario') return { ...p, salario: { ...p.salario, [mes]: valor } };
      if (tipo === 'fixas')
        return { ...p, fixas: p.fixas.map((f) => (f.id === id ? { ...f, valores: { ...f.valores, [mes]: valor } } : f)) };
      return { ...p, [tipo]: p[tipo].map((x) => (x.id === id ? { ...x, valor } : x)) };
    });

  // Conta fixa apagada some deste mês em diante (os meses anteriores continuam)
  const remove = (tipo, id) =>
    setD((p) =>
      tipo === 'fixas'
        ? { ...p, fixas: p.fixas.map((x) => (x.id === id ? { ...x, ate: mudaMes(mes, -1) } : x)) }
        : { ...p, [tipo]: p[tipo].filter((x) => x.id !== id) }
    );

  // Apaga o que foi lançado só neste mês e volta tudo para pendente (salário e contas fixas continuam)
  const restauraMes = () =>
    setD((p) => ({
      ...p,
      entradas: p.entradas.filter((e) => e.mes !== mes),
      variaveis: p.variaveis.filter((v) => v.mes !== mes),
      ok: Object.fromEntries(Object.entries(p.ok).filter(([k]) => !k.startsWith(`${mes}|`))),
    }));

  const restaura = (obj) => setD({ ...vazio, ...obj });

  return { pronto, d, entradas, fixas, variaveis, t, serie, alterna, adiciona, edita, remove, restaura, restauraMes };
}
