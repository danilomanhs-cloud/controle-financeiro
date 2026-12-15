'use client';
import { useState } from 'react';
import CampoValor, { ValorSalvo } from './CampoValor';
import { difMes, mesNome, mostra, mudaMes } from '../lib/util';

export default function Objetivos({ objetivos, mes, sal, oculto, onAdd, onEdita, onRemove }) {
  const [nome, setNome] = useState('');
  const [meta, setMeta] = useState(0);
  const [mensal, setMensal] = useState(0);
  const [guardado, setGuardado] = useState(0);
  const m = (n) => mostra(n, oculto);

  const envia = (e) => {
    e.preventDefault();
    if (!nome.trim() || !meta) return;
    onAdd({ nome: nome.trim(), meta, mensal, guardado });
    setNome(''); setMeta(0); setMensal(0); setGuardado(0);
  };

  return (
    <section className="secao">
      <div className="secao-topo"><h2>Objetivos futuros</h2></div>
      <p className="ajuda">Ex.: juntar para a reforma. O valor por mês sai do salário e é descontado da "Sobra no fim do mês".</p>
      {objetivos.map((o) => {
        const salvo = Math.min(o.meta, o.guardado + o.mensal * Math.max(0, difMes(o.inicio, mes)));
        const falta = Math.max(0, o.meta - salvo);
        const pct = o.meta ? (salvo / o.meta) * 100 : 0;
        const n = o.mensal > 0 && falta > 0 ? Math.ceil(falta / o.mensal) : 0;
        return (
          <div className="objetivo" key={o.id}>
            <div className="secao-topo"><strong>{o.nome}</strong><button className="x" onClick={() => onRemove(o.id)} aria-label={`Apagar ${o.nome}`}>×</button></div>
            <div className="barra"><i className="b-pago" style={{ width: `${Math.min(100, pct)}%` }} /></div>
            <p className="ajuda">
              {falta <= 0 ? 'Meta alcançada!' : `Já tem ${m(salvo)} (${pct.toFixed(0)}%). Falta ${m(falta)}.`}
              {o.mensal > 0 && ` Guardando ${m(o.mensal)} por mês: ${o.meta ? ((o.mensal / o.meta) * 100).toFixed(1).replace('.', ',') : 0}% da meta e ${sal ? ((o.mensal / sal) * 100).toFixed(1).replace('.', ',') : 0}% do salário.`}
              {n > 0 && ` Alcança em ${mesNome(mudaMes(mes, n - 1))} (${n} ${n === 1 ? 'mês' : 'meses'}).`}
              {o.mensal <= 0 && falta > 0 && ' Defina quanto guardar por mês para ver o prazo.'}
            </p>
            <div className="form tres">
              <label className="campo"><span>Meta</span><ValorSalvo valor={o.meta} oculto={oculto} onSave={(meta) => onEdita(o.id, { meta })} /></label>
              <label className="campo"><span>Por mês</span><ValorSalvo valor={o.mensal} oculto={oculto} onSave={(mensal) => onEdita(o.id, { mensal })} /></label>
              <label className="campo"><span>Já guardado</span><ValorSalvo valor={o.guardado} oculto={oculto} onSave={(guardado) => onEdita(o.id, { guardado })} /></label>
            </div>
          </div>
        );
      })}
      <form className="form" onSubmit={envia}>
        <label className="campo todo"><span>Novo objetivo</span><input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Reforma" /></label>
        <label className="campo"><span>Meta</span><CampoValor valor={meta} onChange={setMeta} /></label>
        <label className="campo"><span>Guardar por mês</span><CampoValor valor={mensal} onChange={setMensal} /></label>
        <label className="campo todo"><span>Já guardado</span><CampoValor valor={guardado} onChange={setGuardado} /></label>
        <button type="submit">Adicionar objetivo</button>
      </form>
    </section>
  );
}
