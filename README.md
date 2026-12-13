# Controle financeiro

App simples para controlar entradas, contas fixas e contas do mês. Feito com Next.js.
Os dados ficam salvos no navegador (localStorage), sem banco de dados.

## Rodar no computador
```
npm install
npm run dev
```
Abra http://localhost:3000

## Publicar
1. Crie um repositório no GitHub e envie estes arquivos (sem a pasta `node_modules`).
2. Na Vercel: **Add New > Project**, escolha o repositório e clique em **Deploy**.
   Não precisa mudar nenhuma configuração.

## Estrutura
- `app/` página principal, layout e estilos
- `components/` Resumo (saldo e barra) e Secao (lista usada em entradas, contas fixas e outras contas)
- `lib/` regras de cálculo, gravação no navegador e funções auxiliares
