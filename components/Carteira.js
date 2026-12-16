'use client';
import { useState } from 'react';
import CampoValor, { ValorSalvo } from './CampoValor';
import { mostra, num } from '../lib/util';

function Banco({ b, oculto, onEdita, onRemove }) {
  const [nome, setNome] = useState(b.nome);
  return (
    <li>
      <input className="nome" value={nome} onChange={(e) => setNome(e.target.value)} onBlur={() => nome !== b.nome && onEdita(b.id, { nome })} aria-label="Nome do banco" />
      <ValorSalvo className="valor" valor={b.valor} oculto={oculto} onSave={(valor) => onEdita(b.id, { valor })} aria-label={`Saldo em ${b.nome}`} />
      <button className="x" onClick={() => onRemove(b.id)} aria-label={`Apagar ${b.nome}`}>×</button>
    </li>
  );
}

export default function Carteira({ t, bancos, oculto, onAdd, onEdita, onRemove, onDiversao, onAjusta, onZeraAjuste }) {
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState(0);
  const soma = bancos.reduce((s, b) => s + b.valor, 0);
  const resto = Math.round((t.tenhoBancos - soma) * 100) / 100;
  const [destino, setDestino] = useState('');
  const [novoNome, setNovoNome] = useState('');
  const pct = t.sal ? (t.diversao / t.sal) * 100 : 0;

  const envia = (e) => {
    e.preventDefault();
    if (!nome.trim()) return;
    onAdd({ nome: nome.trim(), valor });
    setNome(''); setValor(0);
  };

  const edita = (novo) => onAjusta(Math.round((novo - resto) * 100) / 100);
  const apaga = () => {
    if (typeof window === 'undefined' || window.confirm('Tirar esse valor do "Tenho agora"? Ele deixa de contar como dinheiro seu.')) onAjusta(-resto);
  };
  const guarda = () => {
    if (resto <= 0) return;
    const alvo = bancos.find((b) => b.id === destino);
    if (alvo) onEdita(alvo.id, { valor: Math.round((alvo.valor + resto) * 100) / 100 });
    else if (novoNome.trim()) { onAdd({ nome: novoNome.trim(), valor: resto }); setNovoNome(''); }
    else return;
    setDestino('');
  };

  return (
    <>
      <section className="secao">
        <div className="secao-topo"><h2>Tenho agora por banco</h2><strong>{mostra(soma, oculto)}</strong></div>
        <p className="ajuda">Digite o nome do banco e quanto tem em cada um. Aqui entra só o dinheiro que entrou e saiu das contas; o valor da Diversão não é descontado daqui. Se sobrar valor do "Tenho agora" sem banco, aparece uma linha "Sem banco definido", que você pode editar, colocar em um banco ou excluir.</p>
        <ul>
          {bancos.map((b) => <Banco key={b.id} b={b} oculto={oculto} onEdita={onEdita} onRemove={onRemove} />)}
          {resto !== 0 && (
            <li>
              <span className="suave">Sem banco definido</span>
              {oculto
                ? <span className="valor oculto">{mostra(resto, oculto)}</span>
                : <ValorSalvo className={`valor ${resto < 0 ? 'neg' : ''}`} valor={resto} oculto={oculto} onSave={edita} aria-label="Valor sem banco definido" />}
              {!oculto ? <button className="x" onClick={apaga} aria-label="Excluir valor sem banco definido">×</button> : <span />}
            </li>
          )}
        </ul>
        {resto > 0 && !oculto && (
          <div className="form mover">
            <label className="campo"><span>Colocar o "Sem banco definido" em</span>
              <select value={destino} onChange={(e) => setDestino(e.target.value)}>
                <option value="">Novo banco...</option>
                {bancos.map((b) => <option key={b.id} value={b.id}>{b.nome}</option>)}
              </select>
            </label>
            {!destino && <label className="campo"><span>Nome do novo banco</span><input value={novoNome} onChange={(e) => setNovoNome(e.target.value)} /></label>}
            <button type="button" onClick={guarda}>Colocar no banco</button>
          </div>
        )}
        {t.ajuste !== 0 && !oculto && (
          <p className="ajuda">Você ajustou o "Tenho agora" em {mostra(t.ajuste, oculto)} neste mês. <button type="button" className="link" onClick={onZeraAjuste}>Desfazer ajuste</button></p>
        )}
        <form className="form" onSubmit={envia}>
          <label className="campo"><span>Banco</span><input value={nome} onChange={(e) => setNome(e.target.value)} /></label>
          <label className="campo"><span>Quanto tenho</span><CampoValor valor={valor} onChange={setValor} /></label>
          <button type="submit">Adicionar banco</button>
        </form>
      </section>

      <section className="secao">
        <div className="secao-topo"><h2>Dinheiro (Diversão)</h2><strong>{mostra(t.diversao, oculto)}</strong></div>
        <p className="ajuda">Esse valor sai direto do "Tenho agora", deste mês em diante. Mude a porcentagem do salário ou o valor.</p>
        <div className="form">
          <label className="campo">
            <span>% do salário</span>
            <input inputMode="decimal" key={pct.toFixed(2)} defaultValue={pct.toFixed(1).replace('.', ',')}
              onBlur={(e) => { const p = num(e.target.value); if (Math.abs(p - pct) > 0.05) onDiversao(Math.round(t.sal * p) / 100); }} />
          </label>
          <label className="campo"><span>Valor</span><ValorSalvo valor={t.diversao} oculto={oculto} onSave={onDiversao} /></label>
        </div>
      </section>
    </>
  );
}
