'use client';
import { useEffect, useRef, useState } from 'react';
import Fundo from '../components/Fundo';
import Grafico from '../components/Grafico';
import Resumo from '../components/Resumo';
import Secao from '../components/Secao';
import { baixarExcel } from '../lib/excel';
import { useFinanceiro } from '../lib/useFinanceiro';
import { mesAtual, mesNome, mudaMes } from '../lib/util';

export default function Home() {
  const [mes, setMes] = useState(mesAtual);
  const [oculto, setOculto] = useState(false);
  const [confirma, setConfirma] = useState(false);
  const f = useFinanceiro(mes);
  const arquivo = useRef(null);

  useEffect(() => {
    try { setOculto(localStorage.getItem('cf-oculto') === '1'); } catch {}
  }, []);

  if (!f.pronto) return <main className="app"><p className="ajuda">Carregando…</p></main>;

  const alternaOculto = () => {
    const novo = !oculto;
    setOculto(novo);
    try { localStorage.setItem('cf-oculto', novo ? '1' : '0'); } catch {}
  };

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

  // Seção pronta; se a pessoa adicionar em outro mês, o app vai para esse mês
  const sec = (tipo, linhas, extra) => (
    <Secao
      mes={mes} oculto={oculto} linhas={linhas}
      onToggle={f.alterna}
      onEdit={(id, v) => f.edita(tipo, id, v)}
      onDelete={(id) => f.remove(tipo, id)}
      onAdd={(x) => { f.adiciona(tipo, x); if (x.mes !== mes) setMes(x.mes); }}
      {...extra}
    />
  );

  return (
    <>
      <Fundo />
      <main className="app">
        <header className="topo">
          <h1>Controle financeiro</h1>
          <div className="acoes">
            <button className="acao" onClick={() => baixarExcel(mes, mesNome(mes), f)}>Gerar Excel</button>
            <div className="mes">
              <button onClick={() => setMes(mudaMes(mes, -1))} aria-label="Mês anterior">‹</button>
              <span>{mesNome(mes)}</span>
              <button onClick={() => setMes(mudaMes(mes, 1))} aria-label="Próximo mês">›</button>
            </div>
          </div>
        </header>

        <div className="alto">
          <Resumo t={f.t} oculto={oculto} onToggle={alternaOculto} />
          <Grafico serie={f.serie} oculto={oculto} />
        </div>

        <div className="colunas">
          {sec('entradas', f.entradas, {
            titulo: 'Entradas do mês',
            ajuda: 'O salário líquido vale deste mês em diante. Adicione aqui o 13º e outros valores que entram.',
            feito: 'Recebido', pendente: 'A receber', rotuloDia: 'Dia', rotuloMes: 'Mês da entrada',
          })}
          {sec('fixas', f.fixas, {
            titulo: 'Contas fixas',
            ajuda: 'Aparecem todo mês. Se o valor mudar, corrija aqui: vale deste mês em diante.',
            feito: 'Pago', pendente: 'A pagar', rotuloDia: 'Vence dia', rotuloMes: 'Vale a partir de',
          })}
          {sec('variaveis', f.variaveis, {
            titulo: 'Outras contas do mês',
            ajuda: 'Gastos que não se repetem todo mês.',
            feito: 'Pago', pendente: 'A pagar', rotuloDia: 'Vence dia', rotuloMes: 'Mês da conta',
          })}
        </div>

        <footer className="rodape">
          <p className="ajuda">Seus dados ficam salvos só neste navegador. Baixe um backup de vez em quando.</p>
          <button onClick={baixa}>Baixar backup</button>
          <button onClick={() => arquivo.current.click()}>Carregar backup</button>
          <button className="aviso" onClick={() => setConfirma(true)}>Restaurar padrão do mês</button>
          <input ref={arquivo} type="file" accept="application/json" onChange={le} hidden />
        </footer>
      </main>

      {confirma && (
        <div className="fundo-modal" onClick={() => setConfirma(false)} onKeyDown={(e) => e.key === 'Escape' && setConfirma(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo" onClick={(e) => e.stopPropagation()}>
            <h2 id="modal-titulo">Restaurar padrão de {mesNome(mes)}?</h2>
            <p>
              Isso apaga as entradas e as outras contas lançadas neste mês e volta tudo para pendente.
              O salário e as contas fixas continuam. Não dá para desfazer.
            </p>
            <div className="modal-botoes">
              <button autoFocus onClick={() => setConfirma(false)}>Cancelar</button>
              <button className="perigo" onClick={() => { f.restauraMes(); setConfirma(false); }}>Restaurar padrão</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
