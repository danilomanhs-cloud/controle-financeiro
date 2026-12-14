export const brl = (n) =>
  (n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

export const mesAtual = () => fmt(new Date());

export const mudaMes = (m, delta) => {
  const [y, mm] = m.split('-').map(Number);
  return fmt(new Date(y, mm - 1 + delta, 1));
};

export const mesNome = (m) => {
  const [y, mm] = m.split('-').map(Number);
  const s = new Date(y, mm - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return s.charAt(0).toUpperCase() + s.slice(1);
};

// Aceita "1500", "1500.50", "1.500,50" ou "1500,5"
export const num = (s) => {
  const t = String(s).trim();
  const v = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

// Valor em vigor num mês: pega o último valor definido até aquele mês
export const valorEm = (mapa = {}, mes) => {
  const ks = Object.keys(mapa).filter((k) => k <= mes).sort();
  return ks.length ? mapa[ks[ks.length - 1]] : 0;
};

// Mostra o valor em reais, ou pontinhos quando os valores estão ocultos
export const mostra = (n, oculto) => (oculto ? 'R$ ••••••' : brl(n));
