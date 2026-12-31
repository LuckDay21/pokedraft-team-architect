import type { GenerationId, PokemonType, StatKey } from '../types/pokemon';

export const MAX_POKEMON_ID = 1025;
export const MAX_TEAM_SIZE = 6;
export const PAGE_SIZE = 24;

export const POKEMON_TYPES: PokemonType[] = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
];

/**
 * Complete Gen 6+ 18-type effectiveness chart.
 * Outer key = Attacking type, inner key = Defending type.
 * Missing entries default to 1 (neutral).
 */
export const TYPE_CHART: Record<PokemonType, Partial<Record<PokemonType, number>>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

export const TYPE_COLORS: Record<PokemonType, { badge: string; hex: string }> = {
  normal: { badge: 'bg-slate-400 text-slate-950', hex: '#94a3b8' },
  fire: { badge: 'bg-orange-500 text-white', hex: '#f97316' },
  water: { badge: 'bg-sky-500 text-white', hex: '#0ea5e9' },
  electric: { badge: 'bg-yellow-400 text-slate-950', hex: '#facc15' },
  grass: { badge: 'bg-emerald-500 text-white', hex: '#10b981' },
  ice: { badge: 'bg-cyan-300 text-slate-950', hex: '#67e8f9' },
  fighting: { badge: 'bg-red-700 text-white', hex: '#b91c1c' },
  poison: { badge: 'bg-purple-500 text-white', hex: '#a855f7' },
  ground: { badge: 'bg-amber-600 text-white', hex: '#d97706' },
  flying: { badge: 'bg-indigo-400 text-slate-950', hex: '#818cf8' },
  psychic: { badge: 'bg-pink-500 text-white', hex: '#ec4899' },
  bug: { badge: 'bg-lime-500 text-slate-950', hex: '#84cc16' },
  rock: { badge: 'bg-stone-500 text-white', hex: '#78716c' },
  ghost: { badge: 'bg-violet-700 text-white', hex: '#6d28d9' },
  dragon: { badge: 'bg-indigo-600 text-white', hex: '#4f46e5' },
  dark: { badge: 'bg-zinc-700 text-zinc-100', hex: '#52525b' },
  steel: { badge: 'bg-slate-300 text-slate-950', hex: '#cbd5e1' },
  fairy: { badge: 'bg-rose-400 text-slate-950', hex: '#fb7185' },
};

export interface GenerationRange {
  id: GenerationId;
  label: string;
  region: string;
  start: number;
  end: number;
}

export const GENERATIONS: GenerationRange[] = [
  { id: 'all', label: 'All Gens', region: 'National', start: 1, end: 1025 },
  { id: 1, label: 'Gen I', region: 'Kanto', start: 1, end: 151 },
  { id: 2, label: 'Gen II', region: 'Johto', start: 152, end: 251 },
  { id: 3, label: 'Gen III', region: 'Hoenn', start: 252, end: 386 },
  { id: 4, label: 'Gen IV', region: 'Sinnoh', start: 387, end: 493 },
  { id: 5, label: 'Gen V', region: 'Unova', start: 494, end: 649 },
  { id: 6, label: 'Gen VI', region: 'Kalos', start: 650, end: 721 },
  { id: 7, label: 'Gen VII', region: 'Alola', start: 722, end: 809 },
  { id: 8, label: 'Gen VIII', region: 'Galar', start: 810, end: 905 },
  { id: 9, label: 'Gen IX', region: 'Paldea', start: 906, end: 1025 },
];

export const STAT_ORDER: Array<{ key: StatKey; label: string; short: string }> = [
  { key: 'hp', label: 'HP', short: 'HP' },
  { key: 'attack', label: 'Attack', short: 'ATK' },
  { key: 'defense', label: 'Defense', short: 'DEF' },
  { key: 'special-attack', label: 'Sp. Atk', short: 'SPA' },
  { key: 'special-defense', label: 'Sp. Def', short: 'SPD' },
  { key: 'speed', label: 'Speed', short: 'SPE' },
];
