'use client';
import { useState } from 'react';

export default function Sync({ codigo, sync, onAtiva }) {
  const [c, setC] = useState('');
  return (
    <section className="secao sync">
      <h2>Usar no celular e no PC</h2>
      {codigo ? (
        <>
          <p className="ajuda">Sincronização ativa neste aparelho. {sync}</p>
          {sync.startsWith('Não') && <p className="ajuda">Confira se o banco de dados (Upstash) foi criado e conectado ao projeto na Vercel.</p>}
          <button onClick={() => onAtiva('')}>Desativar neste aparelho</button>
        </>
      ) : (
        <>
          <p className="ajuda">Crie um código só seu (mínimo 6 caracteres, de preferência longo). Digite o mesmo código no PC e no celular para ver os mesmos valores. Quem souber o código vê os seus dados.</p>
          <div className="form">
            <label className="campo todo"><span>Código</span><input value={c} onChange={(e) => setC(e.target.value)} autoComplete="off" /></label>
            <button onClick={() => c.trim().length >= 6 && onAtiva(c)}>Ativar</button>
          </div>
        </>
      )}
    </section>
  );
}
