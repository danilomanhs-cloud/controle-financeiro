import { mostra } from '../lib/util';

const nomeMes = (m) => {
  const [y, mm] = m.split('-').map(Number);
  return new Date(y, mm - 1, 1).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
};

export default function Grafico({ serie, oculto }) {
  const m = (n) => mostra(n, oculto);
  const max = Math.max(1, ...serie.flatMap((s) => [s.entradas, s.saidas]));
  const H = 120, base = 150, larg = 60;
  const alt = (v) => (v / max) * H;
  const atual = serie[serie.length - 1];

  return (
    <section className="grafico">
      <div className="secao-topo">
        <h2>Entradas e saídas</h2>
        <span className="legenda"><i className="l-ent" />Entradas<i className="l-sai" />Saídas</span>
      </div>
      <p className="ajuda">Últimos 12 meses. A porcentagem mostra o peso de cada lado no mês (somam 100%).</p>
      <div className="rolagem">
        <svg viewBox="0 0 720 176" role="img" aria-label={`Neste mês: entradas ${m(atual.entradas)} e saídas ${m(atual.saidas)}`}>
          <line x1="0" x2="720" y1={base} y2={base} className="eixo-linha" />
          {serie.map((s, i) => {
            const x = i * larg + 8;
            const tot = s.entradas + s.saidas;
            const pe = tot ? Math.round((s.entradas / tot) * 100) : 0;
            return (
              <g key={s.mes} opacity={i === serie.length - 1 ? 1 : 0.75}>
                <rect x={x} y={base - alt(s.entradas)} width="20" height={alt(s.entradas)} rx="3" className="g-ent"><title>{`Entradas: ${m(s.entradas)}`}</title></rect>
                <rect x={x + 24} y={base - alt(s.saidas)} width="20" height={alt(s.saidas)} rx="3" className="g-sai"><title>{`Saídas: ${m(s.saidas)}`}</title></rect>
                {tot > 0 && (
                  <>
                    <text x={x + 10} y={base - alt(s.entradas) - 4} textAnchor="middle" className="pct">{pe}%</text>
                    <text x={x + 34} y={base - alt(s.saidas) - 4} textAnchor="middle" className="pct">{100 - pe}%</text>
                  </>
                )}
                <text x={x + 22} y={base + 16} textAnchor="middle" className="eixo">{nomeMes(s.mes)}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
