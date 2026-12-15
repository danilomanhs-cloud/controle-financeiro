'use client';
import { mostra } from '../lib/util';

const Olho = ({ fechado }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {fechado && <path d="M4 4l16 16" />}
  </svg>
);

export default function Resumo({ t, oculto, onToggle }) {
  const m = (n) => mostra(n, oculto);
  const base = Math.max(t.entradas, t.contas, 1);
  const pct = (v) => `${Math.max(0, Math.min(100, (v / base) * 100))}%`;
  const frase =
    t.contas > 0 && t.falta <= 0
      ? 'Todas as contas deste mês estão pagas.'
      : t.tenho >= t.falta
      ? 'O que você tem agora cobre as contas que faltam.'
      : `Faltam ${m(t.falta - t.tenho)} para cobrir as contas que ainda não foram pagas.`;

  return (
    <section className="resumo">
      <p className="rotulo">Tenho agora</p>
      <div className="linha-saldo">
        <p className="grande">{m(t.tenho)}</p>
        <button className="olho" onClick={onToggle} aria-pressed={oculto} aria-label={oculto ? 'Mostrar valores' : 'Ocultar valores'}>
          <Olho fechado={oculto} />
        </button>
      </div>
      {t.anteriorTenho !== 0 && <small className="nota">Inclui {m(t.anteriorTenho)} dos meses anteriores</small>}
      <p className="frase">{frase}</p>
      <div className="barra" role="img" aria-label="Barra de contas pagas e a pagar">
        <i className="b-pago" style={{ width: pct(t.pago) }} />
        <i className="b-falta" style={{ width: pct(t.falta) }} />
      </div>
      <dl>
        <div><dt className="d-falta">Falta pagar</dt><dd>{m(t.falta)}</dd></div>
        <div><dt className="d-pago">Já paguei</dt><dd>{m(t.pago)}</dd></div>
        <div>
          <dt>Sobra no fim do mês</dt>
          <dd className={t.sobra < 0 && !oculto ? 'neg' : ''}>{m(t.sobra)}</dd>
          {t.anterior !== 0 && <small className="nota">Inclui {m(t.anterior)} dos meses anteriores</small>}
        </div>
      </dl>
      <div className="cartao">
        <dt>Cartões de crédito</dt>
        <dd>{m(t.cartao)}</dd>
        <small className="nota">Soma das saídas no cartão em "Outras saídas do mês"</small>
      </div>
    </section>
  );
}
