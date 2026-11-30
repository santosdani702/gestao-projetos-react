# Sistema de Gestão de Projetos

## Descrição

Aplicação web desenvolvida para gerir projetos e tarefas,
utilizando React, TypeScript e uma API REST.

## Funcionalidades

- Criar, editar e excluir projetos.
- Adicionar, editar e excluir tarefas.
- Definir prioridades: Alta, Média e Baixa.
- Concluir e reabrir tarefas.
- Dashboard com indicadores de progresso.
- Armazenamento de dados através de uma API REST.
- Tratamento de erros de comunicação com a API.

## Tecnologias utilizadas

- React
- TypeScript
- Vite
- HTML e CSS
- JSON Server
- Node.js

## Instalação

Instalar as dependências:

    npm install

## Executar o projeto

No primeiro terminal, iniciar a API REST:

    npx json-server db.json --port 3001

No segundo terminal, iniciar a aplicação React:

    npm run dev

Aceder à aplicação:

    http://localhost:5173

Endereço da API:

    http://localhost:3001/projetos

## Métodos HTTP utilizados

- GET: consultar projetos.
- POST: criar projetos.
- PUT: atualizar projetos e tarefas.
- DELETE: excluir projetos.

## Compilação

    npm run build

## Testes realizados

- Criação, edição e exclusão de projetos e tarefas.
- Atualização do dashboard.
- Persistência dos dados após atualizar a página.
- Comunicação com a API REST.
- Compilação sem erros.

## Contexto académico

Projeto desenvolvido no âmbito da formação de
Programação da Master D.