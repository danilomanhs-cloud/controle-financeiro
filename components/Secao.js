'use client';
import { useEffect, useState } from 'react';
import CampoValor from './CampoValor';
import { mostra } from '../lib/util';

function ValorLinha({ l, oculto, onEdit }) {
  const [v, setV] = useState(l.valor);
  useEffect(() => setV(l.valor), [l.valor]);
  if (oculto) return <span className="valor oculto">R$ ••••••</span>;
  return (
    <CampoValor
      className="valor"
      valor={v}
      onChange={setV}
      onBlur={() => v !== l.valor && onEdit(l.id, v)}
      aria-label={`Valor de ${l.nome}`}
    />
  );
}

export default function Secao({ titulo, ajuda, linhas, feito, pendente, rotuloDia, rotuloMes, mes, oculto, onToggle, onEdit, onDelete, onAdd }) {
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState(0);
  const [dia, setDia] = useState('');
  const [m, setM] = useState(mes);
  useEffect(() => setM(mes), [mes]);
  const total = linhas.reduce((s, l) => s + l.valor, 0);

  const envia = (e) => {
    e.preventDefault();
    if (!nome.trim() || !valor) return;
    onAdd({ nome: nome.trim(), valor, dia: dia ? Number(dia) : null, mes: m || mes });
    setNome(''); setValor(0); setDia('');
  };

  return (
    <section className="secao">
      <div className="secao-topo">
        <h2>{titulo}</h2>
        <strong>{mostra(total, oculto)}</strong>
      </div>
      <p className="ajuda">{ajuda}</p>
      <ul>
        {linhas.map((l) => (
          <li key={l.id} className={l.ok ? 'feito' : ''}>
            <label className="marca">
              <input type="checkbox" checked={l.ok} onChange={() => onToggle(l.id)} />
              <span>
                {l.nome}
                <small>{l.ok ? feito : pendente}{l.dia ? `, dia ${l.dia}` : ''}</small>
              </span>
            </label>
            <ValorLinha l={l} oculto={oculto} onEdit={onEdit} />
            {l.fixo ? <span className="x" /> : <button className="x" onClick={() => onDelete(l.id)} aria-label={`Apagar ${l.nome}`}>×</button>}
          </li>
        ))}
      </ul>
      <form className="form" onSubmit={envia}>
        <label className="campo todo"><span>Nome</span><input value={nome} onChange={(e) => setNome(e.target.value)} /></label>
        <label className="campo"><span>Valor</span><CampoValor valor={valor} onChange={setValor} /></label>
        <label className="campo"><span>{rotuloDia}</span><input inputMode="numeric" value={dia} onChange={(e) => setDia(e.target.value.replace(/\D/g, '').slice(0, 2))} /></label>
        <label className="campo todo"><span>{rotuloMes}</span><input type="month" value={m} onChange={(e) => setM(e.target.value)} /></label>
        <button type="submit">Adicionar</button>
      </form>
    </section>
  );
}
