import { brl } from '../lib/util';

export default function Resumo({ t }) {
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
      <p className="grande">{brl(t.tenho)}</p>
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
