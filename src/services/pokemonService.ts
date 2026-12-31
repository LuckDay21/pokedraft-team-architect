import axios from 'axios';
import { MAX_POKEMON_ID, STAT_ORDER } from '../data/constants';
import type {
  Pokemon,
  PokemonIndexEntry,
  PokemonStat,
  PokemonType,
  StatKey,
} from '../types/pokemon';

const API_BASE = 'https://pokeapi.co/api/v2';
const INDEX_CACHE_KEY = 'pokedraft:index:v1';
const DETAIL_CACHE_KEY = 'pokedraft:details:v1';
const TYPE_CACHE_PREFIX = 'pokedraft:type:v1:';
const MAX_LOCAL_CACHE_ENTRIES = 240;
const CONCURRENCY_LIMIT = 6;

const detailMemoryCache = new Map<number, Pokemon>();
const typeMemoryCache = new Map<PokemonType, number[]>();
let indexMemoryCache: PokemonIndexEntry[] | null = null;
let hydratedFromStorage = false;

interface RawPokeApiPokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: Array<{ type: { name: string } }>;
  stats: Array<{ base_stat: number; stat: { name: string } }>;
  abilities: Array<{ is_hidden: boolean; ability: { name: string } }>;
  sprites: {
    front_default: string | null;
    other?: {
      'official-artwork'?: {
        front_default: string | null;
        front_shiny?: string | null;
      };
    };
  };
}

function safeReadStorage<T>(key: string): T | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function safeWriteStorage<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

function hydrateDetailCache(): void {
  if (hydratedFromStorage) return;
  hydratedFromStorage = true;
  const stored = safeReadStorage<Record<string, Pokemon>>(DETAIL_CACHE_KEY);
  if (!stored) return;
  for (const [idStr, pokemon] of Object.entries(stored)) {
    const id = Number(idStr);
    if (Number.isFinite(id) && pokemon?.id) {
      detailMemoryCache.set(id, pokemon);
    }
  }
}

function persistDetailCache(): void {
  const entries = Array.from(detailMemoryCache.entries());
  const trimmed = entries.slice(-MAX_LOCAL_CACHE_ENTRIES);
  const payload: Record<string, Pokemon> = {};
  for (const [id, pokemon] of trimmed) {
    payload[String(id)] = pokemon;
  }
  safeWriteStorage(DETAIL_CACHE_KEY, payload);
}

export function extractIdFromUrl(url: string): number {
  const match = url.match(/\/pokemon\/(\d+)\/?$/);
  return match ? Number(match[1]) : 0;
}

export function normalizePokemon(raw: RawPokeApiPokemon): Pokemon {
  const statMap = new Map<string, number>();
  for (const s of raw.stats) {
    statMap.set(s.stat.name, s.base_stat);
  }

  const stats: PokemonStat[] = STAT_ORDER.map(({ key, label }) => ({
    key: key as StatKey,
    label,
    base: statMap.get(key) ?? 0,
  }));

  const bst = stats.reduce((sum, s) => sum + s.base, 0);
  const artwork =
    raw.sprites.other?.['official-artwork']?.front_default ??
    raw.sprites.front_default ??
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${raw.id}.png`;
  const shinyArtwork =
    raw.sprites.other?.['official-artwork']?.front_shiny ??
    artwork;
  const pixel =
    raw.sprites.front_default ??
    artwork;

  return {
    id: raw.id,
    name: raw.name,
    types: raw.types.map((t) => t.type.name as PokemonType),
    stats,
    bst,
    abilities: raw.abilities.map((a) => ({
      name: a.ability.name,
      isHidden: a.is_hidden,
    })),
    height: raw.height,
    weight: raw.weight,
    sprites: {
      artwork,
      pixel,
      shinyArtwork,
    },
  };
}

/**
 * Fetches lightweight index of all 1,025 Pokémon in a single request (~35 KB)
 * instead of eagerly firing 1,025 detail requests on mount.
 */
export async function fetchPokemonIndex(
  signal?: AbortSignal,
): Promise<PokemonIndexEntry[]> {
  if (indexMemoryCache) return indexMemoryCache;

  const stored = safeReadStorage<PokemonIndexEntry[]>(INDEX_CACHE_KEY);
  if (stored && stored.length >= MAX_POKEMON_ID) {
    indexMemoryCache = stored;
    return stored;
  }

  const res = await axios.get<{ results: Array<{ name: string; url: string }> }>(
    `${API_BASE}/pokemon?limit=${MAX_POKEMON_ID}`,
    { signal },
  );

  const entries: PokemonIndexEntry[] = res.data.results
    .map((item) => ({
      id: extractIdFromUrl(item.url),
      name: item.name,
    }))
    .filter((item) => item.id >= 1 && item.id <= MAX_POKEMON_ID);

  indexMemoryCache = entries;
  safeWriteStorage(INDEX_CACHE_KEY, entries);
  return entries;
}

/**
 * Fetches Pokémon IDs belonging to a specific elemental type in 1 lightweight call.
 */
export async function fetchPokemonIdsByType(
  type: PokemonType,
  signal?: AbortSignal,
): Promise<number[]> {
  const mem = typeMemoryCache.get(type);
  if (mem) return mem;

  const stored = safeReadStorage<number[]>(`${TYPE_CACHE_PREFIX}${type}`);
  if (stored && stored.length > 0) {
    typeMemoryCache.set(type, stored);
    return stored;
  }

  const res = await axios.get<{
    pokemon: Array<{ pokemon: { name: string; url: string } }>;
  }>(`${API_BASE}/type/${type}`, { signal });

  const ids = res.data.pokemon
    .map((entry) => extractIdFromUrl(entry.pokemon.url))
    .filter((id) => id >= 1 && id <= MAX_POKEMON_ID);

  typeMemoryCache.set(type, ids);
  safeWriteStorage(`${TYPE_CACHE_PREFIX}${type}`, ids);
  return ids;
}

/**
 * Fetches normalized Pokémon details by ID with memory + localStorage caching
 * and bounded network concurrency (max 6 concurrent requests).
 */
export async function fetchPokemonByIds(
  ids: number[],
  signal?: AbortSignal,
): Promise<Pokemon[]> {
  hydrateDetailCache();

  const uniqueIds = Array.from(new Set(ids)).filter(
    (id) => Number.isInteger(id) && id >= 1 && id <= MAX_POKEMON_ID,
  );
  const missingIds = uniqueIds.filter((id) => !detailMemoryCache.has(id));

  if (missingIds.length > 0) {
    let cursor = 0;
    const workers = Array.from(
      { length: Math.min(CONCURRENCY_LIMIT, missingIds.length) },
      async () => {
        while (cursor < missingIds.length) {
          const currentIndex = cursor++;
          const id = missingIds[currentIndex];
          if (signal?.aborted) return;
          const res = await axios.get<RawPokeApiPokemon>(
            `${API_BASE}/pokemon/${id}`,
            { signal },
          );
          detailMemoryCache.set(id, normalizePokemon(res.data));
        }
      },
    );

    await Promise.all(workers);
    persistDetailCache();
  }

  return uniqueIds
    .map((id) => detailMemoryCache.get(id))
    .filter((p): p is Pokemon => Boolean(p));
}

export function getCachedPokemonList(): Pokemon[] {
  hydrateDetailCache();
  return Array.from(detailMemoryCache.values());
}

export function getCachedPokemonCount(): number {
  hydrateDetailCache();
  return detailMemoryCache.size;
}
