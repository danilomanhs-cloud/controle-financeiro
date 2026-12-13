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

  const chave = (id) => `${mes}|${id}`;
  const marca = (l) => ({ ...l, ok: !!d.ok[chave(l.id)] });

  const entradas = [
    { id: 'salario', nome: 'Salário líquido', valor: valorEm(d.salario, mes), fixo: true },
    ...d.entradas.filter((e) => e.mes === mes),
  ].map(marca);

  const fixas = d.fixas
    .filter((f) => f.desde <= mes && (!f.ate || f.ate >= mes))
    .map((f) => ({ ...f, valor: valorEm(f.valores, mes) }))
    .map(marca);

  const variaveis = d.variaveis.filter((v) => v.mes === mes).map(marca);

  const soma = (l, soOk) => l.filter((x) => !soOk || x.ok).reduce((s, x) => s + x.valor, 0);
  const contas = [...fixas, ...variaveis];
  const t = { entradas: soma(entradas), recebido: soma(entradas, true), contas: soma(contas), pago: soma(contas, true) };
  t.falta = t.contas - t.pago;
  t.tenho = t.recebido - t.pago;
  t.sobra = t.entradas - t.contas;

  const alterna = (id) => setD((p) => ({ ...p, ok: { ...p.ok, [chave(id)]: !p.ok[chave(id)] } }));

  const adiciona = (tipo, { nome, valor, dia }) =>
    setD((p) => {
      const id = uid();
      if (tipo === 'fixas')
        return { ...p, fixas: [...p.fixas, { id, nome, dia, desde: mes, valores: { [mes]: valor } }] };
      return { ...p, [tipo]: [...p[tipo], { id, nome, dia, valor, mes }] };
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

  const restaura = (obj) => setD({ ...vazio, ...obj });

  return { pronto, d, entradas, fixas, variaveis, t, alterna, adiciona, edita, remove, restaura };
}
