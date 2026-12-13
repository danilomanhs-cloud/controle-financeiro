'use client';
import { useState } from 'react';
import { brl, num } from '../lib/util';

export default function Secao({ titulo, ajuda, linhas, feito, pendente, rotuloDia, onToggle, onEdit, onDelete, onAdd }) {
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');
  const [dia, setDia] = useState('');
  const total = linhas.reduce((s, l) => s + l.valor, 0);

  const envia = (e) => {
    e.preventDefault();
    if (!nome.trim() || !num(valor)) return;
    onAdd({ nome: nome.trim(), valor: num(valor), dia: dia ? Number(dia) : null });
    setNome(''); setValor(''); setDia('');
  };

  return (
    <section className="secao">
      <div className="secao-topo">
        <h2>{titulo}</h2>
        <strong>{brl(total)}</strong>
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
            <input
              className="valor"
              inputMode="decimal"
              key={l.valor}
              defaultValue={String(l.valor).replace('.', ',')}
              onBlur={(e) => { const v = num(e.target.value); if (v !== l.valor) onEdit(l.id, v); }}
              aria-label={`Valor de ${l.nome}`}
            />
            {l.fixo ? <span className="x" /> : <button className="x" onClick={() => onDelete(l.id)} aria-label={`Apagar ${l.nome}`}>×</button>}
          </li>
        ))}
      </ul>
      <form className="form" onSubmit={envia}>
        <input placeholder="Nome" value={nome} onChange={(e) => setNome(e.target.value)} />
        <input placeholder="Valor" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} />
        <input placeholder={rotuloDia} inputMode="numeric" value={dia} onChange={(e) => setDia(e.target.value.replace(/\D/g, '').slice(0, 2))} />
        <button type="submit">Adicionar</button>
      </form>
    </section>
  );
}
