'use client';
import { useEffect, useState } from 'react';
import CampoValor, { ValorSalvo } from './CampoValor';
import { mostra } from '../lib/util';

export default function Secao({ titulo, ajuda, linhas, feito, pendente, rotuloDia, rotuloMes, comForma, mes, oculto, onToggle, onEdit, onEditDia, onDelete, onAdd }) {
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState(0);
  const [dia, setDia] = useState('');
  const [m, setM] = useState(mes);
  const [forma, setForma] = useState('dinheiro');
  useEffect(() => setM(mes), [mes]);
  const total = linhas.reduce((s, l) => s + l.valor, 0);

  const envia = (e) => {
    e.preventDefault();
    if (!nome.trim() || !valor) return;
    onAdd({ nome: nome.trim(), valor, dia: dia ? Number(dia) : null, mes: m || mes, forma });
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
              <input type="checkbox" checked={l.ok} disabled={l.travado} onChange={() => onToggle(l.id)} />
              <span>{l.nome}<small>{l.rotulo || (l.ok ? feito : pendente)}</small></span>
            </label>
            <ValorSalvo className="valor" valor={l.valor} oculto={oculto} onSave={(v) => onEdit(l.id, v)} aria-label={`Valor de ${l.nome}`} />
            {l.fixo ? <span className="x" /> : <button className="x" onClick={() => onDelete(l.id)} aria-label={`Apagar ${l.nome}`}>×</button>}
            <div className="sub">
              {l.fixo ? <span>5º dia útil: dia {l.dia}</span> : (
                <label>{rotuloDia}
                  <input className="dia" inputMode="numeric" value={l.dia ?? ''} onChange={(e) => onEditDia(l.id, e.target.value.replace(/\D/g, '').slice(0, 2))} aria-label={`${rotuloDia} de ${l.nome}`} />
                </label>
              )}
            </div>
          </li>
        ))}
      </ul>
      <form className="form" onSubmit={envia}>
        <label className="campo todo"><span>Nome</span><input value={nome} onChange={(e) => setNome(e.target.value)} /></label>
        <label className="campo"><span>Valor</span><CampoValor valor={valor} onChange={setValor} /></label>
        <label className="campo"><span>{rotuloDia}</span><input inputMode="numeric" value={dia} onChange={(e) => setDia(e.target.value.replace(/\D/g, '').slice(0, 2))} /></label>
        {comForma && (
          <label className="campo todo"><span>Forma de pagamento</span>
            <select value={forma} onChange={(e) => setForma(e.target.value)}>
              <option value="dinheiro">Dinheiro/Pix (desconta do Tenho agora)</option>
              <option value="cartao">Cartão de crédito (soma na fatura)</option>
            </select>
          </label>
        )}
        <label className="campo todo"><span>{rotuloMes}</span><input type="month" value={m} onChange={(e) => setM(e.target.value)} /></label>
        <button type="submit">Adicionar</button>
      </form>
    </section>
  );
}
