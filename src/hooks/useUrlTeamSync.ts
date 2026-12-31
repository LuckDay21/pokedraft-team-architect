import { useEffect, useRef } from 'react';
import { fetchPokemonByIds } from '../services/pokemonService';
import useTeamStore from '../store/useTeamStore';
import { decodeTeamFromSearch } from '../utils/teamCodec';

/**
 * Hydrates the active team from `?team=6,9,94&name=...` share URLs on first load.
 */
export function useUrlTeamSync(onImported?: (count: number, name: string | null) => void) {
  const setTeam = useTeamStore((s) => s.setTeam);
  const didRunRef = useRef(false);

  useEffect(() => {
    if (didRunRef.current) return;
    didRunRef.current = true;

    const { ids, name } = decodeTeamFromSearch(window.location.search);
    if (ids.length === 0) return;

    const controller = new AbortController();
    fetchPokemonByIds(ids, controller.signal)
      .then((pokemon) => {
        if (pokemon.length > 0) {
          setTeam(pokemon, name ?? 'Shared Squad');
          onImported?.(pokemon.length, name);
        }
      })
      .catch(() => {
        // Ignore aborted or failed import silently
      });

    return () => controller.abort();
  }, [setTeam, onImported]);
}
