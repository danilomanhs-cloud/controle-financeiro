'use client';
import { useEffect, useState } from 'react';
import { brl } from '../lib/util';

// Campo de dinheiro: digite só números e ele vira R$ 3.000,00
export default function CampoValor({ valor, onChange, ...resto }) {
  return (
    <input
      {...resto}
      inputMode="numeric"
      placeholder="R$ 0,00"
      value={valor ? brl(valor) : ''}
      onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '') || 0) / 100)}
    />
  );
}

// Campo de dinheiro que salva ao sair do campo e some quando os valores estão ocultos
export function ValorSalvo({ valor, onSave, oculto, className = '', ...resto }) {
  const [v, setV] = useState(valor);
  useEffect(() => setV(valor), [valor]);
  if (oculto) return <span className={`${className} oculto`}>R$ ••••••</span>;
  return <CampoValor {...resto} className={className} valor={v} onChange={setV} onBlur={() => v !== valor && onSave(v)} />;
}
