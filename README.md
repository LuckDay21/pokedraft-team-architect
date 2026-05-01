# PokéDraft - Advanced Team Architect

PokéDraft is a sophisticated web application designed to help Pokémon players build and analyze their team compositions. By consuming data from the PokeAPI, the application allows users to search for Pokémon, construct a team of six, and evaluate their combined statistical strengths and type coverage.

## Features

- **Premium UI**: Modern, glassmorphic design built with React and Tailwind CSS.
- **Team Builder**: Interactive drafting system for a 6-member team.
- **Advanced Analysis**:
    - **Stat Distribution**: Radar charts showing average team base stats.
    - **Type Coverage**: Dynamic matrix analyzing team weaknesses and resistances across all 18 types.
- **Comprehensive Database**: Search through 1000+ Pokémon with real-time filtering.
- **High Performance**: Optimized data fetching with local caching.

## Tech Stack

- **Core**: React 19, Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Visualization**: Recharts
- **Icons**: Lucide React
- **Animations**: Framer Motion

## Getting Started

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Folder Structure

- `src/components`: Reusable UI components.
- `src/hooks`: Custom React hooks for business logic and state.
- `src/utils`: Helper functions and calculation logic.
- `src/data`: Static data and constants.
- `src/pages`: Main application page.

## License

MIT
