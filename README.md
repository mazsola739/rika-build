# RikaBuild

Six hundred years behind schedule, which is about normal for a building site.

**A fairy-tale construction site in your pocket**: wish for provisions and golems, and record the
carts that arrive against the pacts made with merchants. Under the fairy tale it is a real
construction workflow: material and plant requisitions, and goods received against purchase
orders. It is my portfolio version of a client project I worked on from 2021 to 2022, rebuilt from
scratch in 2026.

**Live:** https://mazsola739.github.io/rika-build/

A mobile-first app: on a desktop it is shown inside a drawn phone, on a real phone it runs full
screen. Every guild, quest, merchant and pact in it is made-up sample data that lives in your
browser, so try anything; **Spellbook → Reset demo data** brings back the starting data.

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

## What it does

- **Wish scrolls**
  - Status tabs: All, Sketch, Sent by owl, Blessed, Awaiting, Banished.
  - Sorting by created or required date, and filters for type, guild and quest. The list state is
    in the address, so the back button keeps it.
  - Details and ware details: an overall status worked out from the wares, rejection reasons and
    pact numbers that lead to the pact.
- **Ordering from merchants**
  - "Order from a merchant" on a wish scroll with blessed wares, or "Order this ware" on one of
    them: tick the wares, compare the merchants that carry all of them by price in gold crowns
    and by days on the road, check the basket and seal the pact.
  - The pact gets a new number, its wares are sent by owl, and a success screen shows the cart
    rolling off; the cart then waits under Cart arrivals for its arrival to be written down.
- **Golems on the quest**
  - A golem in a pact can be summoned from its ware page and released later: its stones fly
    together and its eyes light up, or it crumbles back into pebbles. With reduced motion the
    change is instant.
- **New wish**
  - Guild and quest pickers with search and "last used".
  - A Provisions / Golems switch and a catalogue picker with categories.
  - Quantity steppers, and summon and release dates for golems.
  - Validation, save as sketch, delete, a seal confirmation and a success screen.
  - A warning when you leave a form with unsaved changes.
- **Cart arrivals**
  - Open and Sealed tabs, and finding a pact by its number, or by quest and merchant, for an
    arrival or a send-back.
  - Carts on their way at the top of the Open tab: every pact with nothing arrived yet.
  - Pact details with the cart's journey (Pact sealed, Loaded, On the road, Arrived) and the
    progress of every line.
- **Cart arrival form**
  - Reference, arrival date, and receipt and ware photos from the camera or the gallery.
  - A "Complete" or "Partial" quantity for each line, limited by what is outstanding or has
    arrived.
- **Everything around them**
  - The tale takes place in 1426: the app's clock runs 600 years behind, and the months have
    fairy-tale names (Frostmoon … Starnight).
  - Default wish type and cart arrival type in the Spellbook, and two realms with data of their
    own.
  - Side menu, bottom navigation, toasts, skeleton loaders and confirm dialogs.
  - **Footer** under the drawn phone like on my other project pages, and a **Contact me** window
    (the message reaches me through [Web3Forms](https://web3forms.com)). On a phone the side menu
    has the same links: Portfolio, Source code and Contact me.
  - Works with the keyboard and with screen readers.

## Design

My own design: the screens, the star-dust infinity logo and a set of fairy-tale line icons (47 of
them, as SVG files in [`design/icons`](design/icons)). The blue castle-building picture of the
landing page was made with AI.
One colour palette comes from the unicorn and butterfly pictures: wing blues, mane indigo, horn
gold, leaf green, pinks and turquoise, in light, dark or system mode. The font is Mulish, and the
date picker is an English calendar of my own.

Every colour, font size and shadow comes from the `--rb-*` variables in
[`src/theme/tokens.css`](src/theme/tokens.css); every component has its own CSS module.

## Built with

React 19 · TypeScript · [TanStack Query 5](https://tanstack.com/query) ·
[React Router 7](https://reactrouter.com) · CSS Modules with design tokens ·
[Vite](https://vite.dev) · [Vitest](https://vitest.dev) + Testing Library ·
[Biome](https://biomejs.dev) · [Bun](https://bun.sh)

There is no server: `src/api` is a small fake backend, an in-memory database with network delay,
saved to `localStorage`, so the demo works as a static site.

```
src/
  api/          types, sample data, the fake backend, business rules (logic.ts), React Query hooks
  app/          app shell, routes, the drawn phone and the footer under it
  components/   UI kit: page, side menu, sheets, pickers, date field, dialogs, toasts, Contact me
  icons/        the app's own fairy-tale line icons (design/icons has them as SVG files)
  features/     landing, requisitions, grn, settings
  theme/        design tokens (tokens.css) and the theme state
  test/         test setup and a helper that renders the whole app at a route
  utils/        dates of the year 1426, localStorage
  site.ts       links to my portfolio and to this repository
```

## History

From 2021 to 2022 I worked on a client project: a mobile app for construction sites, where site
staff requested materials and plant hire from their phones and recorded deliveries against
purchase orders. I liked that project, but its code, design and data belong to the client, so I
can't show it.

- 2021–2022 – the client project; nothing of it is in this repository: no code, no design, no
  images and no data
- 2026 – rebuilt from scratch, from what I remembered of the workflow, with my own design; the
  fairy tale replaced every real name
- 2026 – footer with a Contact me window, like on my other project pages

## Run it

You need [Bun](https://bun.sh).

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

Every push to `main` is linted, type checked, tested, built and published to GitHub Pages by
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

## Support

If this castle helps you build something, you can [sponsor me](https://mazsola739.github.io/mazsola739/support/) 🦄
(GitHub Sponsors). Six hundred years late, but grateful on time.

## License

The code is under the [MIT License](LICENSE). The background picture of the landing page
(`src/assets/landing-background.webp`) was made with AI and is not covered by it.
