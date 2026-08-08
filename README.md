# Project Management / React

[Leia em português](./README.pt-BR.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

A project management front end built with React 19, TypeScript, Vite 6 and Tailwind CSS v4. It covers the working day of a small product team: a marketing site for the product, then an authenticated area with a Kanban board, task detail with checklists and comments, a personal task queue, a calendar, a delivery timeline and a team directory. Every record lives in a Zustand store persisted to `localStorage`, so the app runs with no backend and keeps your changes across reloads.

Live preview: https://template.dev.br/preview/projects-react/

## Pages included

15 route pages in `src/pages/`, split between the public site and the authenticated app:

- Landing (`/`): product page with hero, feature sections and pricing
- Contact (`/contato`): contact form with validation
- Login, Register and Forgot password: standalone auth screens sharing an `AuthShell` layout
- Dashboard (`/app`): workload summary, charts, deadlines and the latest activity feed
- Projects (`/app/projetos`): project list with progress, owner and status, plus create and edit
- Board (`/app/quadro/:id`): Kanban board with drag and drop between lists, labels, priorities, assignees and due dates
- Task detail (`/app/tarefa/:id`): description, checklist with progress, comments, attachments and the activity trail
- My tasks (`/app/minhas-tarefas`): everything assigned to the current member, grouped by due date
- Calendar (`/app/calendario`): month grid with tasks placed on their due dates
- Timeline (`/app/timeline`): Gantt-style view of projects and milestones
- Team (`/app/equipe`): member directory with roles and workload
- Settings (`/app/configuracoes`): profile, notifications, theme and language
- Not found: 404 page

## Tech stack

- React 19 with react-dom 19 and TypeScript 5.7 (strict)
- Tailwind CSS v4 with CSS-first configuration (`@tailwindcss/vite`)
- Vite 6 with `vite-plugin-pwa` 1.3 (installable PWA, offline cache)
- React Router 7.1 with a `RequireAuth` wrapper on the app routes
- Zustand 5 with the `persist` middleware (auth, pm and ui stores)
- i18next 26 + react-i18next 17 + browser language detector (en, es, pt-BR)
- ApexCharts 5 via react-apexcharts for the dashboard charts
- TanStack React Table 8.21 for the list views
- Formik 2.4 + Yup 1.7 form validation

## Requirements

- Node.js 18 or newer
- npm

## Getting started

```bash
npm install
npm run dev
```

Vite starts a dev server with hot reload. Authentication is simulated in the Zustand auth store, so no backend is needed. Demo credentials:

- `admin@projetos.com` / `demo123`

Any non-empty email and password logs in; the pair above is the account suggested on the login screen and the one the seed data belongs to.

## Build for production

```bash
npm run build
```

Runs the TypeScript check and writes the production bundle to `dist/`. Preview it locally with `npm run preview`.

## Project structure

```
src/
├── components/
│   ├── app/           dashboard widgets and app-area pieces
│   ├── layout/        public and app shells, header, sidebar
│   ├── pm/            board, card, checklist, timeline components
│   └── ui/            buttons, inputs, modal, badge and other primitives
├── data/              types.ts, mock.ts, board.ts, query.ts
├── i18n/              locale setup and en/es/pt-BR dictionaries
├── pages/
│   ├── app/           10 authenticated pages
│   └── public/        landing, contact and the auth screens
└── stores/            auth.ts, pm.ts, ui.ts (Zustand + persist)
```

## Theming and customization

Tailwind CSS v4 is configured in CSS, not in a JavaScript config file. The stylesheet imports Tailwind, declares the dark variant and defines the design tokens inside `@theme`: the Outfit font family, extra breakpoints and the brand color ramp. Semantic surface tokens use the `--tx-` prefix. Dark mode is a class on the root element, toggled by the ui store and persisted. To rebrand, change the brand ramp and the `--tx-` values.

## Internationalization

Three locales ship with the template: English, Spanish and Brazilian Portuguese. The browser language is detected on first load and the header switcher persists the choice. Dates and numbers are formatted per locale.

## The same system in other stacks

The same project management system exists in five stacks, all sharing the screens and the visual identity. The static HTML build is also free:

- Static HTML: https://github.com/danilo62x/projects-html

The Vue 3, Angular and Laravel builds are paid, at https://template.dev.br

## Support this project

This template is free and MIT licensed. If it saves you time, you can support the work with a donation at https://template.dev.br/doar?template=projects-react

## License

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
