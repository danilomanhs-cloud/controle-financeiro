'use client';
import { useEffect, useState } from 'react';
import { brl } from '../lib/util';

const Olho = ({ fechado }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {fechado && <path d="M4 4l16 16" />}
  </svg>
);

export default function Resumo({ t }) {
  const [oculto, setOculto] = useState(false);
  useEffect(() => {
    try { setOculto(localStorage.getItem('cf-oculto') === '1'); } catch {}
  }, []);

  const alterna = () => {
    const novo = !oculto;
    setOculto(novo);
    try { localStorage.setItem('cf-oculto', novo ? '1' : '0'); } catch {}
  };

  const base = Math.max(t.entradas, t.contas, 1);
  const pct = (v) => `${Math.max(0, Math.min(100, (v / base) * 100))}%`;
  const frase =
    t.contas > 0 && t.falta <= 0
      ? 'Todas as contas deste mês estão pagas.'
      : t.tenho >= t.falta
      ? 'O que você tem agora cobre as contas que faltam.'
      : `Faltam ${brl(t.falta - t.tenho)} para cobrir as contas que ainda não foram pagas.`;

  return (
    <section className="resumo">
      <p className="rotulo">Tenho agora</p>
      <div className="linha-saldo">
        <p className="grande">{oculto ? 'R$ ••••••' : brl(t.tenho)}</p>
        <button className="olho" onClick={alterna} aria-pressed={oculto} aria-label={oculto ? 'Mostrar valor' : 'Ocultar valor'}>
          <Olho fechado={oculto} />
        </button>
      </div>
      <p className="frase">{frase}</p>
      <div className="barra" role="img" aria-label={`Pago ${brl(t.pago)}, falta pagar ${brl(t.falta)}, entradas ${brl(t.entradas)}`}>
        <i className="b-pago" style={{ width: pct(t.pago) }} />
        <i className="b-falta" style={{ width: pct(t.falta) }} />
      </div>
      <dl>
        <div><dt className="d-falta">Falta pagar</dt><dd>{brl(t.falta)}</dd></div>
        <div><dt className="d-pago">Já paguei</dt><dd>{brl(t.pago)}</dd></div>
        <div><dt>Sobra no fim do mês</dt><dd className={t.sobra < 0 ? 'neg' : ''}>{brl(t.sobra)}</dd></div>
      </dl>
    </section>
  );
}
