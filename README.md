# Controle financeiro

App web para controlar entradas, contas fixas, outras saídas, cartão de crédito, bancos, diversão e objetivos futuros. Feito com Next.js, publicado via GitHub e Vercel. Tema escuro, com gráficos como arte de fundo.

## O que o app faz

- **Resumo:** "Tenho agora" (com botão de olho que oculta todos os valores do app), "Falta pagar", "Já paguei", "Sobra no fim do mês" e "Cartões de crédito".
- **Gráfico de entradas e saídas:** últimos 12 meses, com a porcentagem de entrada e de saída em cada mês.
- **Entradas do mês:** salário líquido (cai no 5º dia útil) e outras entradas, como o 13º.
- **Contas fixas:** cadastradas uma vez, aparecem todo mês.
- **Outras saídas do mês:** gastos avulsos, em **Cartão de crédito** ou **Dinheiro/Pix**.
- **Tenho agora por banco:** nome do banco e quanto tem em cada um; o restante aparece como "Sem banco definido", que pode ser editado, colocado em um banco ou excluído (isso ajusta o "Tenho agora" do mês em diante; há botão para desfazer).
- **Dinheiro (Diversão):** porcentagem do salário ou valor, descontado do "Tenho agora".
- **Objetivos futuros:** meta, quanto já tem, quanto guarda por mês, porcentagem, quanto falta e em que mês/ano a meta é alcançada.
- **Observações e alertas:** avisos positivos e negativos sobre entradas, saídas, cartão, contas vencidas e objetivos.
- **Gerar Excel** do mês que está na tela, **backup** em arquivo, **restaurar padrão do mês** (com janela de confirmação) e **sincronização** entre PC e celular.

## Regras de cálculo

- **Tenho agora** = acumulado real dos meses anteriores + entradas recebidas − contas pagas − diversão.
- **Falta pagar** = contas fixas e outras saídas (inclusive no cartão) ainda não marcadas como pagas. Saída em Dinheiro/Pix já entra como paga e desconta na hora.
- **Já paguei** = o que está marcado como pago.
- **Cartões de crédito** = soma de todas as saídas no cartão do mês, pagas ou não.
- **Sobra no fim do mês** = acumulado previsto dos meses anteriores + entradas − todas as saídas − diversão − valor guardado nos objetivos. O que sobra (ou falta) passa para o mês seguinte.
- **Salário e contas fixas:** o valor novo vale do mês editado em diante. Apagar uma conta fixa tira ela do mês atual em diante e mantém os meses anteriores.
- **5º dia útil:** conta segunda a sexta e ignora feriados nacionais de data fixa. Feriados móveis (Carnaval, Sexta-feira Santa, Corpus Christi) não entram.
- **Restaurar padrão do mês:** apaga as entradas e outras saídas lançadas naquele mês e volta tudo para pendente. Salário, contas fixas, bancos e objetivos continuam.

## Rodar no computador

```
npm install
npm run dev
```

Abra http://localhost:3000

## Publicar (GitHub e Vercel)

1. No GitHub, crie o repositório e use **Add file > Upload files**.
2. **Extraia o zip antes** (botão "Extrair tudo") e arraste as pastas `app`, `components` e `lib`, mais o `package.json`. Arrastar de dentro do zip aberto envia os arquivos soltos, sem as pastas, e o deploy falha com "Couldn't find any pages or app directory".
3. Na lista do GitHub, confira caminhos como `/app/page.js` e `/lib/util.js` antes de clicar em **Commit changes**.
4. Na Vercel, **Add New > Project**, escolha o repositório e clique em **Deploy**. A cada novo commit, a Vercel publica sozinha.

## Sincronizar PC e celular

Os dados ficam no navegador de cada aparelho (localStorage). Para ver os mesmos valores nos dois:

1. Na Vercel, abra o projeto, vá em **Storage**, crie um banco **Upstash for Redis** (plano gratuito) e conecte ao projeto. Faça **Redeploy** se o banco foi conectado depois do último deploy.
2. No app, em **Usar no celular e no PC**, crie um código seu (mínimo 6 caracteres, de preferência longo) e clique em **Ativar**. Use o mesmo código no outro aparelho.
3. A versão mais nova de cada aparelho vence. Quem souber o código vê os dados.

Sem ativar o código, cada aparelho começa zerado. O botão **Baixar backup** guarda uma cópia em arquivo, e **Carregar backup** restaura.

## Estrutura

```
app/
  api/dados/route.js    leitura e gravação na sincronização (Upstash Redis)
  layout.js, page.js    layout e página principal
  globals.css           estilos
components/
  Resumo, Grafico, Secao, Carteira, Objetivos, Alertas, Sync, Fundo, CampoValor
lib/
  useFinanceiro.js      estado, cálculos e sincronização
  util.js               formatação, meses, 5º dia útil, objetivos
  excel.js              geração do .xlsx
```

## Histórico da conversa

1. **Versão inicial:** entradas e saídas, contas fixas e avulsas, salário líquido, 13º, saldo e quanto falta pagar. Código separado para GitHub e Vercel.
2. **Publicação:** erro "Couldn't find any pages or app directory" por causa das pastas que não subiram; corrigido enviando `app`, `components` e `lib` a partir do zip extraído.
3. **Visual:** fundo escuro, gráfico de entradas e saídas e botão de olho.
4. **Segunda leva:** seções lado a lado, campos em R$, mês ao adicionar, olho oculta todos os valores, Excel, restaurar padrão do mês com confirmação e gráficos de fundo. Novo `package.json` com a biblioteca `xlsx`.
5. **Terceira leva:** Cartões de crédito, gráfico de 12 meses com porcentagem, sobra acumulada, 5º dia útil, data de pagamento editável, objetivos futuros, alertas, bancos, Diversão, "Outras saídas do mês" com cartão ou dinheiro/Pix e sincronização entre aparelhos.
6. **Ajustes finos:** o "Tenho agora" passou a acumular o que realmente entrou e saiu nos meses anteriores, e a caixinha de pago das saídas no cartão voltou a funcionar, somando em "Falta pagar" e "Já paguei".

7. **Quarta leva:** mensagens de erro claras na sincronização (com botão "Tentar de novo"), rota que aceita variáveis do Upstash com prefixo, e "Sem banco definido" editável, movível para um banco ou excluível.

## Observações

- Os dados financeiros ficam no navegador e, se a sincronização estiver ativa, no banco Upstash do seu projeto na Vercel. Nada vai para o repositório do GitHub.
- A biblioteca `xlsx` (versão 0.18.5) é usada só para gerar o arquivo Excel.
