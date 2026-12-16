'use client';
import { useState } from 'react';

export default function Sync({ codigo, sync, onAtiva, onRetry }) {
  const [c, setC] = useState('');
  const [aviso, setAviso] = useState('');

  const ativa = (e) => {
    e.preventDefault();
    const x = c.trim();
    if (x.length < 6) { setAviso('O código precisa ter pelo menos 6 caracteres.'); return; }
    setAviso('');
    onAtiva(x);
  };

  const falhou = sync.startsWith('Não');

  return (
    <section className="secao sync">
      <h2>Usar no celular e no PC</h2>
      {codigo ? (
        <>
          <p className="ajuda">Sincronização ativa neste aparelho. {sync || 'Conectando...'}</p>
          {falhou && <p className="ajuda">Se acabou de conectar o banco na Vercel, faça um Redeploy e toque em "Tentar de novo".</p>}
          <div className="form">
            {falhou && <button type="button" onClick={onRetry}>Tentar de novo</button>}
            <button type="button" className="sec" onClick={() => onAtiva('')}>Desativar neste aparelho</button>
          </div>
        </>
      ) : (
        <>
          <p className="ajuda">Crie um código só seu (mínimo 6 caracteres, de preferência longo). Digite o mesmo código no PC e no celular para ver os mesmos valores. Quem souber o código vê os seus dados.</p>
          <form className="form" onSubmit={ativa}>
            <label className="campo todo"><span>Código</span><input value={c} onChange={(e) => { setC(e.target.value); setAviso(''); }} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} /></label>
            {aviso && <p className="ajuda todo neg">{aviso}</p>}
            <button type="submit">Ativar</button>
          </form>
        </>
      )}
    </section>
  );
}
