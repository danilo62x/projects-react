# Project Management / React

[Read in English](./README.md)

[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-blue.svg)](./LICENSE) ![Grátis](https://img.shields.io/badge/pre%C3%A7o-gr%C3%A1tis-brightgreen)

Front end de gestão de projetos feito com React 19, TypeScript, Vite 6 e Tailwind CSS v4. Ele cobre o dia a dia de um time de produto pequeno: um site de marketing do produto e, depois do login, uma área com quadro Kanban, detalhe de tarefa com checklists e comentários, fila pessoal de tarefas, calendário, timeline de entregas e diretório do time. Cada registro fica em uma store Zustand persistida no `localStorage`, então o app roda sem backend e mantém suas alterações entre recarregamentos.

Demonstração ao vivo: https://template.dev.br/preview/projects-react/

## Páginas incluídas

15 páginas de rota em `src/pages/`, divididas entre o site público e o app autenticado:

- Landing (`/`): página do produto com hero, seções de recursos e planos
- Contato (`/contato`): formulário de contato com validação
- Login, Registro e Esqueci a senha: telas de autenticação isoladas, com o layout `AuthShell` em comum
- Dashboard (`/app`): resumo de carga de trabalho, gráficos, prazos e feed de atividade recente
- Projetos (`/app/projetos`): lista de projetos com progresso, responsável e status, mais criar e editar
- Quadro (`/app/quadro/:id`): Kanban com arrastar e soltar entre listas, etiquetas, prioridades, responsáveis e prazos
- Detalhe da tarefa (`/app/tarefa/:id`): descrição, checklist com progresso, comentários, anexos e trilha de atividade
- Minhas tarefas (`/app/minhas-tarefas`): tudo atribuído ao membro atual, agrupado por prazo
- Calendário (`/app/calendario`): grade do mês com as tarefas nas datas de entrega
- Timeline (`/app/timeline`): visão estilo Gantt de projetos e marcos
- Equipe (`/app/equipe`): diretório de membros com papéis e carga de trabalho
- Configurações (`/app/configuracoes`): perfil, notificações, tema e idioma
- Not found: página 404

## Stack

- React 19 com react-dom 19 e TypeScript 5.7 (strict)
- Tailwind CSS v4 com configuração CSS-first (`@tailwindcss/vite`)
- Vite 6 com `vite-plugin-pwa` 1.3 (PWA instalável, cache offline)
- React Router 7.1 com um wrapper `RequireAuth` nas rotas do app
- Zustand 5 com o middleware `persist` (stores auth, pm e ui)
- i18next 26 + react-i18next 17 + detector de idioma do navegador (en, es, pt-BR)
- ApexCharts 5 via react-apexcharts nos gráficos do dashboard
- TanStack React Table 8.21 nas listagens
- Validação de formulários com Formik 2.4 + Yup 1.7

## Requisitos

- Node.js 18 ou mais novo
- npm

## Como rodar

```bash
npm install
npm run dev
```

O Vite sobe um servidor de desenvolvimento com hot reload. A autenticação é simulada em na store de auth do Zustand, então nenhum backend é necessário. Credenciais de demonstração:

- `admin@projetos.com` / `demo123`

Qualquer e-mail e senha não vazios entram; o par acima é a conta sugerida na tela de login e a dona dos dados de exemplo.

## Build de produção

```bash
npm run build
```

Roda a checagem de tipos do TypeScript e gera o bundle de produção em `dist/`. Para conferir localmente: `npm run preview`.

## Estrutura do projeto

```
src/
├── components/
│   ├── app/           widgets do dashboard e peças da área logada
│   ├── layout/        shells público e do app, header, sidebar
│   ├── pm/            componentes de quadro, card, checklist e timeline
│   └── ui/            botões, inputs, modal, badge e outros primitivos
├── data/              types.ts, mock.ts, board.ts, query.ts
├── i18n/              configuração de idioma e dicionários en/es/pt-BR
├── pages/
│   ├── app/           10 páginas autenticadas
│   └── public/        landing, contato e as telas de autenticação
└── stores/            auth.ts, pm.ts, ui.ts (Zustand + persist)
```

## Tema e personalização

O Tailwind CSS v4 é configurado em CSS, não em arquivo JavaScript. A folha de estilo importa o Tailwind, declara a variante dark e define os tokens de design dentro de `@theme`: a fonte Outfit, breakpoints extras e a rampa da cor da marca. Os tokens semânticos de superfície usam o prefixo `--tx-`. O modo escuro é uma classe no elemento raiz, alternada pela store de ui e persistida. Para trocar a marca, altere a rampa e os valores `--tx-`.

## Internacionalização

Três idiomas acompanham o template: inglês, espanhol e português do Brasil. O idioma do navegador é detectado no primeiro acesso e o seletor no header persiste a escolha. Datas e números são formatados conforme o idioma.

## O mesmo sistema em outras stacks

O mesmo sistema de gestão de projetos existe em cinco stacks, todas com as mesmas telas e a mesma identidade visual. A versão em HTML estático também é gratuita:

- HTML estático: https://github.com/danilo62x/projects-html

As versões Vue 3, Angular e Laravel são pagas, em https://template.dev.br

## Apoie o projeto

Este template é gratuito e licenciado sob MIT. Se ele te poupar tempo, você pode apoiar o trabalho com uma doação em https://template.dev.br/doar?template=projects-react

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
