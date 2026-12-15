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

export const difMes = (a, b) => {
  const [y1, m1] = a.split('-').map(Number);
  const [y2, m2] = b.split('-').map(Number);
  return (y2 - y1) * 12 + (m2 - m1);
};

// Quanto de um objetivo é guardado em um mês (para quando a meta já foi alcançada, vira 0)
export const aporte = (o, m) => {
  if (!o.mensal || m < o.inicio) return 0;
  const feito = o.guardado + o.mensal * difMes(o.inicio, m);
  return Math.max(0, Math.min(o.mensal, o.meta - feito));
};

// 5º dia útil (segunda a sexta, sem feriados nacionais de data fixa; feriados móveis não entram)
const FERIADOS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '12-25'];
export const quintoDiaUtil = (mes) => {
  const [y, m] = mes.split('-').map(Number);
  let n = 0;
  for (let dia = 1; dia <= 31; dia++) {
    const dt = new Date(y, m - 1, dia);
    if (dt.getMonth() !== m - 1) break;
    const fer = FERIADOS.includes(`${String(m).padStart(2, '0')}-${String(dia).padStart(2, '0')}`);
    if (dt.getDay() !== 0 && dt.getDay() !== 6 && !fer && ++n === 5) return dia;
  }
  return 5;
};
