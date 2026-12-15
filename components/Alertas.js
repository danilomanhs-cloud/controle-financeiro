import { difMes, mesAtual, mesNome, mostra, mudaMes } from '../lib/util';

export default function Alertas({ t, serie, objetivos, contas, mes, oculto }) {
  const m = (n) => mostra(n, oculto);
  const bons = [], ruins = [];
  const saidas = t.contas + t.cartao;
  const ant = serie[serie.length - 2], at = serie[serie.length - 1];

  if (t.entradas > 0 || saidas > 0) {
    if (t.sobra >= 0) bons.push(`Sobra prevista de ${m(t.sobra)} no fim do mês.`);
    else ruins.push(`As saídas passam das entradas: faltam ${m(-t.sobra)} no fim do mês.`);
  }
  if (t.contas > 0 && t.falta <= 0) bons.push('Todas as contas do mês estão pagas.');
  if (t.falta > t.tenho) ruins.push(`O que você tem agora não cobre as contas que faltam (faltam ${m(t.falta - t.tenho)}).`);
  if (t.entradas > 0 && saidas > 0) {
    const p = (saidas / t.entradas) * 100;
    (p > 80 ? ruins : bons).push(`As saídas consomem ${p.toFixed(0)}% das entradas.`);
    if (t.cartao / t.entradas > 0.3) ruins.push(`O cartão de crédito já pesa ${((t.cartao / t.entradas) * 100).toFixed(0)}% das entradas.`);
  }
  if (ant.saidas > 0 && at.saidas > ant.saidas * 1.1) ruins.push('As saídas subiram mais de 10% em relação ao mês anterior.');
  if (ant.entradas > 0 && at.entradas > ant.entradas) bons.push('As entradas são maiores que as do mês anterior.');
  if (mes === mesAtual()) {
    const hoje = new Date().getDate();
    const n = contas.filter((c) => !c.ok && c.dia && c.dia < hoje).length;
    if (n) ruins.push(`${n} ${n === 1 ? 'conta passou' : 'contas passaram'} do dia de pagamento sem estar marcada como paga.`);
  }
  objetivos.forEach((o) => {
    const salvo = Math.min(o.meta, o.guardado + o.mensal * Math.max(0, difMes(o.inicio, mes)));
    const falta = o.meta - salvo;
    if (falta <= 0) bons.push(`Objetivo "${o.nome}" alcançado!`);
    else if (!o.mensal) ruins.push(`Defina quanto guardar por mês para o objetivo "${o.nome}".`);
    else bons.push(`Objetivo "${o.nome}": ${((salvo / o.meta) * 100).toFixed(0)}% guardado, alcança em ${mesNome(mudaMes(mes, Math.ceil(falta / o.mensal) - 1))}.`);
  });
  if (t.sobra < 0 && t.aportes > 0) ruins.push('A sobra não cobre o que você separa para os objetivos neste mês.');

  return (
    <section className="secao alertas">
      <h2>Observações e alertas</h2>
      {ruins.length + bons.length === 0 ? <p className="ajuda">Adicione entradas, contas e objetivos para ver os alertas.</p> : (
        <ul>
          {ruins.map((a, i) => <li key={`r${i}`} className="ruim"><span className="icone">!</span>{a}</li>)}
          {bons.map((a, i) => <li key={`b${i}`} className="bom"><span className="icone">✓</span>{a}</li>)}
        </ul>
      )}
    </section>
  );
}
