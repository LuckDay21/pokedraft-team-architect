import { useEffect, useState } from 'react';
import { COMPETITIVE_POOL_IDS } from '../data/presetTeams';
import {
  fetchPokemonByIds,
  getCachedPokemonList,
} from '../services/pokemonService';
import type { Pokemon } from '../types/pokemon';

/**
 * Lazily hydrates a diverse competitive candidate pool (merged with already-cached Pokémon)
 * so the Smart Synergy Recommender always suggests high-value counter picks.
 */
export function useSynergyPool(enabled: boolean) {
  const [pool, setPool] = useState<Pokemon[]>(() => getCachedPokemonList());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    let active = true;

    async function hydratePool() {
      setLoading(true);
      try {
        await fetchPokemonByIds(COMPETITIVE_POOL_IDS, controller.signal);
        if (active) {
          setPool(getCachedPokemonList());
        }
      } catch {
        // Fallback gracefully to whatever is already in cache
        if (active) {
          setPool(getCachedPokemonList());
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    hydratePool();
    return () => {
      active = false;
      controller.abort();
    };
  }, [enabled]);

  return { pool, loading };
}
