// Gera um arquivo Excel (.xlsx) com o mês que está na tela
export async function baixarExcel(mes, nomeMes, f) {
  const XLSX = await import('xlsx');
  const linhas = (l, ok, pend) => l.map((x) => [x.nome, x.valor, x.dia || '', x.rotulo || (x.ok ? ok : pend)]);
  const rows = [
    [`Controle financeiro - ${nomeMes}`], [],
    ['Resumo'],
    ['Tenho agora', f.t.tenho], ['Falta pagar', f.t.falta], ['Cartões de crédito', f.t.cartao], ['Já paguei', f.t.pago], ['Sobra no fim do mês', f.t.sobra], [],
    ['Entradas do mês', 'Valor', 'Dia', 'Situação'], ...linhas(f.entradas, 'Recebido', 'A receber'), ['Total de entradas', f.t.entradas], [],
    ['Contas fixas', 'Valor', 'Dia', 'Situação'], ...linhas(f.fixas, 'Pago', 'A pagar'), [],
    ['Outras saídas do mês', 'Valor', 'Dia', 'Situação'], ...linhas(f.variaveis, 'Pago', 'A pagar'), [],
    ['Total das contas', f.t.contas],
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  Object.keys(ws).forEach((k) => {
    if (/^B\d+$/.test(k) && ws[k].t === 'n') ws[k].z = '"R$" #,##0.00';
  });
  ws['!cols'] = [{ wch: 32 }, { wch: 16 }, { wch: 8 }, { wch: 14 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, nomeMes.slice(0, 31));
  XLSX.writeFile(wb, `controle-financeiro-${mes}.xlsx`);
}
