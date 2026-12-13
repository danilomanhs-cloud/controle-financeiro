'use client';
import { useRef, useState } from 'react';
import Grafico from '../components/Grafico';
import Resumo from '../components/Resumo';
import Secao from '../components/Secao';
import { useFinanceiro } from '../lib/useFinanceiro';
import { mesAtual, mesNome, mudaMes } from '../lib/util';

export default function Home() {
  const [mes, setMes] = useState(mesAtual);
  const f = useFinanceiro(mes);
  const arquivo = useRef(null);

  if (!f.pronto) return <main className="app"><p className="ajuda">Carregando…</p></main>;

  const baixa = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(f.d)], { type: 'application/json' }));
    a.download = `controle-financeiro-${mes}.json`;
    a.click();
  };

  const le = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    file.text().then((txt) => {
      try { f.restaura(JSON.parse(txt)); } catch { alert('Este arquivo não é um backup válido.'); }
    });
    e.target.value = '';
  };

  return (
    <main className="app">
      <header className="topo">
        <h1>Controle financeiro</h1>
        <div className="mes">
          <button onClick={() => setMes(mudaMes(mes, -1))} aria-label="Mês anterior">‹</button>
          <span>{mesNome(mes)}</span>
          <button onClick={() => setMes(mudaMes(mes, 1))} aria-label="Próximo mês">›</button>
        </div>
      </header>

      <Resumo t={f.t} />

      <Grafico serie={f.serie} />

      <Secao
        titulo="Entradas do mês"
        ajuda="O salário líquido vale deste mês em diante. Adicione aqui o 13º e outros valores que entram."
        linhas={f.entradas} feito="Recebido" pendente="A receber" rotuloDia="Dia"
        onToggle={f.alterna}
        onEdit={(id, v) => f.edita('entradas', id, v)}
        onDelete={(id) => f.remove('entradas', id)}
        onAdd={(x) => f.adiciona('entradas', x)}
      />

      <Secao
        titulo="Contas fixas"
        ajuda="Aparecem todo mês. Se o valor mudar, corrija aqui: vale deste mês em diante."
        linhas={f.fixas} feito="Pago" pendente="A pagar" rotuloDia="Vence dia"
        onToggle={f.alterna}
        onEdit={(id, v) => f.edita('fixas', id, v)}
        onDelete={(id) => f.remove('fixas', id)}
        onAdd={(x) => f.adiciona('fixas', x)}
      />

      <Secao
        titulo="Outras contas deste mês"
        ajuda="Gastos que não se repetem todo mês."
        linhas={f.variaveis} feito="Pago" pendente="A pagar" rotuloDia="Vence dia"
        onToggle={f.alterna}
        onEdit={(id, v) => f.edita('variaveis', id, v)}
        onDelete={(id) => f.remove('variaveis', id)}
        onAdd={(x) => f.adiciona('variaveis', x)}
      />

      <footer className="rodape">
        <p className="ajuda">Seus dados ficam salvos só neste navegador. Baixe um backup de vez em quando.</p>
        <button onClick={baixa}>Baixar backup</button>
        <button onClick={() => arquivo.current.click()}>Restaurar backup</button>
        <input ref={arquivo} type="file" accept="application/json" onChange={le} hidden />
      </footer>
    </main>
  );
}
