<p align="center">
  <img src="public/favicon.svg" alt="PokéDraft Logo" width="96" height="96" />
</p>

<h1 align="center">PokéDraft — Competitive Team Architect</h1>

<p align="center">
  A high-performance <strong>Competitive Pokémon Team Builder &amp; Matchup Analyzer</strong> built with <strong>React 19</strong>, <strong>TypeScript</strong>, <strong>Zustand</strong>, and <strong>Recharts</strong> featuring two-tier PokeAPI caching, a <strong>Smart Synergy Recommender</strong>, and a <strong>6×6 Head-to-Head Matchup Lab</strong>.
</p>

<p align="center">
  <a href="https://pokedraft-team-architect.vercel.app"><strong>Live Demo ↗</strong></a>
</p>

---

## Overview

Building a balanced 6-Pokémon competitive squad requires juggling 18×18 type interactions, 4× weaknesses, immunities, STAB offensive blind spots, and speed tiers—all while navigating over 1,000 National Pokédex entries.

**PokéDraft** turns raw PokeAPI data into an instant tactical workbench. Draft up to 6 Pokémon from a paginated, cached explorer, inspect real-time synergy grades and coverage matrices, follow one-click **Smart Synergy Picks** to patch team weaknesses, and test your squad head-to-head in the **Matchup Lab** against Champion and competitive presets.

## Architecture & Engineering Highlights

| Layer | Design Choice | Impact |
| :--- | :--- | :--- |
| **Data Fetching** | Two-tier index (`1` lightweight call) + paginated page detail fetch (max `24` items, concurrency cap `6`, `AbortController`) | Eliminates initial 1,025-request API storm and prevents race conditions during rapid filtering |
| **Persistent Cache** | In-memory `Map` + normalized `localStorage` cache (~500 B/Pokémon) with quota-safe LRU trimming | Instant reloads and zero redundant PokeAPI calls across sessions |
| **Domain Engine** | Pure, side-effect-free TypeScript modules (`typeCalculator`, `recommender`, `matchupAnalyzer`, `teamCodec`) | 100% deterministic competitive math verified by **Vitest** unit tests |
| **State & Sharing** | Zustand with `persist` middleware + query-string URL codec (`?team=...`) + Showdown formatter | Multi-squad local library, one-click shareable team links, and Pokémon Showdown export |
| **Code Splitting & UI** | `React.lazy` for Matchup Lab + native `<dialog>` modals (`closedby="any"` + Safari fallback) | Smaller initial JS bundle and accessible keyboard/touch interactions |

## Key Features

- **Fast National Pokédex Explorer:** Debounced search by name or `#ID`, filtering across all 18 elemental types and Generations I–IX, sorting (Dex `#`, Name, Page BST), skeleton loaders, and retryable error states.
- **Interactive Pokémon Inspector:** Native `<dialog>` detail modal displaying official artwork with a **Shiny toggle**, animated base stat bars, normal & hidden abilities, and full individual defensive matchups (`4×`, `2×`, `0.5×`, `0.25×`, `0×`).
- **Synergy Score & 18-Type Coverage Matrix:** Real-time `S–D` team grading across Defense, STAB Offense, Base Stats, and Role Diversity, paired with an interactive Defensive/Offensive 18-type matrix and average stat radar chart.
- **Smart Synergy Recommender:** Automatically evaluates candidate Pokémon against your current squad's critical weaknesses, offensive blind spots, and missing stat roles—explaining *why* each pick strengthens your build with one-click drafting.
- **Head-to-Head Matchup Lab:** Pit your squad against iconic Champion and meta presets (*Champion Cynthia*, *VGC Rain Core*, *Kanto Classics*, *Paldea Threat Squad*) or any of your saved squads, featuring a **6×6 STAB Matchup Matrix**, **Dual-Radar Stat Overlay**, **Speed Tier Ladder**, MVPs, and key threats.
- **Saved Team Library, Shareable URLs & Showdown Export:** Save multiple squads locally, share exact builds via URL (`?team=6,260,212&name=...`), or copy a Pokémon Showdown-compatible team paste.

---

## Requirements

- **Node.js 20+** and `npm`
- Modern evergreen browser

---

## Installation

1. **Clone this repository:**

   ```bash
   git clone https://github.com/LuckDay21/pokedraft-team-architect.git
   cd pokedraft-team-architect
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the local development server:**

   ```bash
   npm run dev
   ```

---

## Usage

### Building & Analyzing a Team
- Browse or filter the **Pokédex Explorer** by name, `#ID`, elemental type, or generation, then click **Draft** (or click any card to inspect stats and type matchups first).
- Click **Quick-Load Sample Squad** inside the team panel if you want an instant 3-Pokémon core to see the Synergy Score, Type Matrix, and Smart Synergy Picks in action immediately.
- Reorder slots with the arrow controls, toggle between **Defense** and **Offense** in the 18-type matrix, and click **+ Add** on any **Smart Synergy Pick** to close critical team weaknesses.

### Running Head-to-Head Simulations
- Switch to the **Matchup Lab** tab in the top navigation bar.
- Select a Champion/Meta preset or any squad from your **Saved Squads** to compare overall advantage score, 6×6 STAB matchups, Dual-Radar base stats, and the combined **Speed Tier Ladder**.

### Saving & Sharing Builds
- Click **Save Squad** to store multiple builds in your persistent local **Library**.
- Click **Share URL** to generate and copy a link that automatically hydrates your team when opened, or click **Showdown** to copy a Pokémon Showdown-ready paste.

---

## Development & Testing

Run the full verification pipeline locally before opening a PR or deploying:

```bash
# Run unit & component tests (Vitest + React Testing Library)
npm run test:run

# Run ESLint across TypeScript & React files
npm run lint

# Run strict TypeScript check and production Vite build
npm run build
```

### Repository Structure

```text
pokedraft-team-architect/
├── index.html                           # App entry HTML & metadata
├── package.json                         # Dependencies & build/test/lint scripts
├── tsconfig.json                        # Strict TypeScript configuration
├── vite.config.ts                       # Vite & Vitest (jsdom) configuration
├── eslint.config.js                     # ESLint 10 + typescript-eslint flat config
├── public/
│   └── favicon.svg                      # Custom PokéDraft SVG emblem
└── src/
    ├── main.tsx                         # React 19 root mount
    ├── App.tsx                          # Workspace shell, tabs, URL sync & toasts
    ├── index.css                        # Dark tactical theme & native <dialog> styles
    ├── types/
    │   └── pokemon.ts                   # Shared strict TypeScript domain types
    ├── data/
    │   ├── constants.ts                 # 18-type chart, colors, Gen I–IX ranges
    │   └── presetTeams.ts               # Champion presets & competitive candidate pool
    ├── services/
    │   └── pokemonService.ts            # Two-tier PokeAPI client, concurrency cap & cache
    ├── store/
    │   └── useTeamStore.ts              # Persistent Zustand store for active & saved squads
    ├── hooks/
    │   ├── usePokemonExplorer.ts        # Debounced search, filters & paginated fetching
    │   ├── useSynergyPool.ts            # Lazy candidate pool hydration for recommender
    │   └── useUrlTeamSync.ts            # Shareable ?team=... query hydration
    ├── utils/
    │   ├── typeCalculator.ts            # Multipliers, defense/offense matrices & grading
    │   ├── recommender.ts               # Smart Synergy Picks scoring engine
    │   ├── matchupAnalyzer.ts           # 6×6 head-to-head matrix, radar & speed ladder
    │   ├── teamCodec.ts                 # URL encoder/decoder & Showdown paste formatter
    │   └── __tests__/                   # Vitest unit test suites
    └── components/
        ├── ExplorerToolbar.tsx          # Search, type, generation & sort controls
        ├── PokemonCard.tsx              # Accessible card + loading skeleton
        ├── PokemonDetailModal.tsx       # Native <dialog> inspector with Shiny toggle
        ├── TeamPanel.tsx                # 6-slot builder, reorder, save, share & export
        ├── AnalysisDashboard.tsx        # Grade card, radar, matrix & Smart Picks
        ├── MatchupLab.tsx               # Lazy-loaded Team vs Team simulator
        ├── SavedTeamsModal.tsx          # Native <dialog> library & preset loader
        ├── TypeBadge.tsx                # Elemental type pill badge
        └── __tests__/                   # React Testing Library component tests
```

---

## License

MIT © [LuckDay21](https://github.com/LuckDay21)
