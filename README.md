# RikaBuild

**A fairy-tale construction site in your pocket**: wish for provisions and golems, and record the carts
that arrive against the pacts made with merchants.

**Live:** <https://mazsola739.github.io/rika-build/> · **Portfolio:** <https://mazsola739.github.io/mazsola739/>

A mobile-first app: on a desktop it is shown inside a drawn phone, on a real phone it runs full
screen. Under the fairy tale it is a real construction workflow: material and plant requisitions,
and goods received against purchase orders. The landing page and its illustration are my own design.
Every guild, quest, merchant and pact in it is made-up sample data that lives in your browser.

| In the app              | On a real building site       |
| ----------------------- | ----------------------------- |
| Wish scroll             | Requisition                   |
| Cart arrival            | Goods received note (GRN)     |
| Guild · Quest · Realm   | Company · Project · Workspace |
| Merchant · Pact · Wares | Supplier · Order · Items      |
| Provisions · Golems     | Materials · Plant hire        |
| Summoned · Released     | On hire · Off hire            |
| Arrival · Send back     | Delivery · Return             |
| Sketch · Sealed         | Draft · Submitted             |

## Background

From 2021 to 2022 I worked on a client project: a mobile app for construction sites, where site
staff requested materials and plant hire from their phones and recorded deliveries against purchase
orders. I liked that project, but its code, design and data belong to the client, so I can't show
it.

RikaBuild is my portfolio version of it. In 2026 I rebuilt it from scratch, from what I remembered
of the workflow: every line of code is new, and the design, the icons and the landing illustration
are my own. The fairy tale replaced every real name. Nothing in this repository comes from the
original app: no code, no design, no images and no data.

## Features

- **Wish scrolls**
  - Status tabs: All, Sketch, Sent by owl, Blessed, Awaiting, Banished.
  - Sorting by created or required date, and filters for type, guild and quest. The list state is in the address, so the back button keeps it.
  - Details and ware details: an overall status worked out from the wares, rejection reasons and pact numbers.
- **New wish**
  - Guild and quest pickers with search and "last used".
  - A Provisions / Golems switch and a catalogue picker with categories.
  - Quantity steppers, and summon and release dates for golems.
  - Validation, save as sketch, delete, a seal confirmation and a success screen.
  - A warning when you leave a form with unsaved changes.
- **Cart arrivals**
  - Open and Sealed tabs, and finding a pact by its number, or by quest and merchant, for an arrival or a send-back.
  - Pact details with the progress of every line.
- **Cart arrival form**
  - Reference, arrival date, and receipt and ware photos from the camera or the gallery.
  - A "Complete" or "Partial" quantity for each line, limited by what is outstanding or has arrived.
- **Look and feel**
  - One colour palette from the unicorn and butterfly pictures, in light, dark or system mode.
  - Its own set of fairy-tale line icons and an English date picker with a calendar.
  - The tale takes place in 1426: the app's clock runs 600 years behind, and the months have fairy-tale names (Frostmoon … Starnight).
  - Default wish type and cart arrival type in the Spellbook.
  - Two realms with data of their own.
  - Side menu, bottom navigation, toasts, skeleton loaders and confirm dialogs.
  - Links to my portfolio and to this repository at the bottom of the side menu; they open in a new tab.
  - Works with the keyboard and with screen readers.

## Stack

React 19 · TypeScript · [TanStack Query 5](https://tanstack.com/query) · [React Router 7](https://reactrouter.com) ·
CSS Modules with design tokens · [Vite](https://vite.dev) · [Vitest](https://vitest.dev) + Testing Library ·
[Biome](https://biomejs.dev) · [Bun](https://bun.sh)

There is no server: `src/api` is a small fake backend, an in-memory database with network delay. It is
saved to `localStorage`, so the demo works as a static site. **Settings → Reset demo data** brings back
the sample data.

## Run locally

```bash
bun install
bun run dev
```

| Script              | What it does                                 |
| ------------------- | -------------------------------------------- |
| `bun run dev`       | dev server with hot reload                   |
| `bun run build`     | type check + production build into `dist/`   |
| `bun run preview`   | serve the production build locally           |
| `bun run test`      | unit and component tests (Vitest, happy-dom) |
| `bun run typecheck` | TypeScript check only                        |
| `bun run lint`      | Biome: lint, formatting and import order     |
| `bun run format`    | apply every safe Biome fix and format code   |

## Project structure

```
src/
  api/          types, sample data, the fake backend, business rules (logic.ts), React Query hooks
  app/          app shell, routes, the drawn phone
  components/   UI kit: page, side menu, sheets, pickers, date field, dialogs, toasts
  icons/        the app's own fairy-tale line icons (design/icons has them as SVG files)
  features/     landing, requisitions, grn, settings
  theme/        design tokens (tokens.css) and the theme state
  test/         test setup and a helper that renders the whole app at a route
  site.ts       links to my portfolio and to this repository
```

Every colour, font size and shadow comes from the `--rb-*` variables in `src/theme/tokens.css`.

## Deployment

Every push to `main` is linted, type checked, tested, built and published by
`.github/workflows/deploy.yml`. One-time setup in the repository: **Settings → Pages → Source: GitHub Actions**.

## License

The code is under the [MIT License](LICENSE). The background picture of the landing page
(`src/assets/landing-background.webp`) was made with AI and is not covered by it.
