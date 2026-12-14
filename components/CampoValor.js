'use client';
import { brl } from '../lib/util';

// Campo de dinheiro: o usuário digita só números e ele vira R$ 3.000,00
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
