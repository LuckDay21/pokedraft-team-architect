import { useCallback, useEffect, useMemo, useState } from 'react';
import { GENERATIONS, PAGE_SIZE } from '../data/constants';
import {
  fetchPokemonByIds,
  fetchPokemonIdsByType,
  fetchPokemonIndex,
} from '../services/pokemonService';
import type {
  GenerationId,
  Pokemon,
  PokemonIndexEntry,
  PokemonType,
  SortOption,
} from '../types/pokemon';

export interface ExplorerFiltersState {
  search: string;
  type: PokemonType | 'all';
  generation: GenerationId;
  sortBy: SortOption;
  page: number;
}

export function usePokemonExplorer() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedType, setSelectedType] = useState<PokemonType | 'all'>('all');
  const [selectedGen, setSelectedGen] = useState<GenerationId>('all');
  const [sortBy, setSortBy] = useState<SortOption>('id-asc');
  const [page, setPage] = useState(1);

  const [index, setIndex] = useState<PokemonIndexEntry[]>([]);
  const [typeFilterData, setTypeFilterData] = useState<{
    type: PokemonType;
    ids: Set<number>;
  } | null>(null);
  const [pokemonPage, setPokemonPage] = useState<Pokemon[]>([]);
  const [loadingIndex, setLoadingIndex] = useState(true);
  const [loadingPage, setLoadingPage] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  // Debounce search query
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim().toLowerCase());
      setPage(1);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Load lightweight 1,025-entry index once
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadIndex() {
      setLoadingIndex(true);
      setError(null);
      try {
        const entries = await fetchPokemonIndex(controller.signal);
        if (active) {
          setIndex(entries);
        }
      } catch (err) {
        if (!controller.signal.aborted && active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load Pokédex index from PokeAPI.',
          );
        }
      } finally {
        if (active) setLoadingIndex(false);
      }
    }

    loadIndex();
    return () => {
      active = false;
      controller.abort();
    };
  }, [retryCounter]);

  // Fetch type membership IDs lazily when a type filter is chosen
  useEffect(() => {
    if (selectedType === 'all') return;

    const targetType = selectedType;
    const controller = new AbortController();
    let active = true;

    async function loadTypeIds() {
      setLoadingPage(true);
      setError(null);
      try {
        const ids = await fetchPokemonIdsByType(targetType, controller.signal);
        if (active) {
          setTypeFilterData({ type: targetType, ids: new Set(ids) });
        }
      } catch (err) {
        if (!controller.signal.aborted && active) {
          setError(
            err instanceof Error
              ? err.message
              : `Failed to filter by ${targetType} type.`,
          );
        }
      }
    }

    loadTypeIds();
    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedType, retryCounter]);

  const activeTypeIdSet = useMemo(() => {
    if (selectedType === 'all') return null;
    return typeFilterData?.type === selectedType ? typeFilterData.ids : null;
  }, [selectedType, typeFilterData]);

  const waitingForType = selectedType !== 'all' && activeTypeIdSet === null;

  // Compute filtered & sorted index synchronously
  const filteredIndex = useMemo(() => {
    const genRange =
      GENERATIONS.find((g) => g.id === selectedGen) ?? GENERATIONS[0];

    const matches = index.filter((entry) => {
      if (entry.id < genRange.start || entry.id > genRange.end) return false;
      if (activeTypeIdSet && !activeTypeIdSet.has(entry.id)) return false;
      if (debouncedSearch) {
        const idStr = String(entry.id);
        return (
          entry.name.toLowerCase().includes(debouncedSearch) ||
          idStr === debouncedSearch ||
          `#${idStr.padStart(3, '0')}`.includes(debouncedSearch)
        );
      }
      return true;
    });

    const sorted = [...matches];
    if (sortBy === 'id-asc') sorted.sort((a, b) => a.id - b.id);
    else if (sortBy === 'id-desc') sorted.sort((a, b) => b.id - a.id);
    else if (sortBy === 'name-asc') sorted.sort((a, b) => a.name.localeCompare(b.name));
    else sorted.sort((a, b) => a.id - b.id);

    return sorted;
  }, [index, selectedGen, activeTypeIdSet, debouncedSearch, sortBy]);

  const totalResults = filteredIndex.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pageIds = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredIndex.slice(start, start + PAGE_SIZE).map((entry) => entry.id);
  }, [filteredIndex, safePage]);

  // Fetch details ONLY for the current visible page (<= 24 items, bounded concurrency, cached)
  useEffect(() => {
    if (loadingIndex || waitingForType || pageIds.length === 0) return;

    const controller = new AbortController();
    let active = true;

    async function loadPage() {
      setLoadingPage(true);
      setError(null);
      try {
        const details = await fetchPokemonByIds(pageIds, controller.signal);
        if (active) {
          const ordered =
            sortBy === 'bst-desc'
              ? [...details].sort((a, b) => b.bst - a.bst || a.id - b.id)
              : details;
          setPokemonPage(ordered);
        }
      } catch (err) {
        if (!controller.signal.aborted && active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load Pokémon details from PokeAPI.',
          );
        }
      } finally {
        if (active) setLoadingPage(false);
      }
    }

    loadPage();
    return () => {
      active = false;
      controller.abort();
    };
  }, [pageIds, loadingIndex, waitingForType, sortBy, retryCounter]);

  const handleTypeChange = useCallback((type: PokemonType | 'all') => {
    setSelectedType(type);
    setPage(1);
  }, []);

  const handleGenChange = useCallback((gen: GenerationId) => {
    setSelectedGen(gen);
    setPage(1);
  }, []);

  const handleSortChange = useCallback((nextSort: SortOption) => {
    setSortBy(nextSort);
    setPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedType('all');
    setSelectedGen('all');
    setSortBy('id-asc');
    setPage(1);
  }, []);

  const retry = useCallback(() => {
    setRetryCounter((c) => c + 1);
  }, []);

  const visiblePokemon = pageIds.length === 0 ? [] : pokemonPage;
  const isLoading =
    loadingIndex || waitingForType || (pageIds.length > 0 && loadingPage);

  return {
    pokemon: visiblePokemon,
    loading: isLoading,
    error,
    retry,
    searchInput,
    setSearchInput,
    selectedType,
    setSelectedType: handleTypeChange,
    selectedGen,
    setSelectedGen: handleGenChange,
    sortBy,
    setSortBy: handleSortChange,
    page: safePage,
    totalPages,
    totalResults,
    setPage,
    resetFilters,
    hasActiveFilters:
      searchInput.trim().length > 0 ||
      selectedType !== 'all' ||
      selectedGen !== 'all' ||
      sortBy !== 'id-asc',
  };
}
