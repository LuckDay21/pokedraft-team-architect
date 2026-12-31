import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { GENERATIONS, POKEMON_TYPES } from '../data/constants';
import type { GenerationId, PokemonType, SortOption } from '../types/pokemon';

interface ExplorerToolbarProps {
  searchInput: string;
  onSearchChange: (value: string) => void;
  selectedType: PokemonType | 'all';
  onTypeChange: (type: PokemonType | 'all') => void;
  selectedGen: GenerationId;
  onGenChange: (gen: GenerationId) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  totalResults: number;
  loading: boolean;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function ExplorerToolbar({
  searchInput,
  onSearchChange,
  selectedType,
  onTypeChange,
  selectedGen,
  onGenChange,
  sortBy,
  onSortChange,
  totalResults,
  loading,
  hasActiveFilters,
  onResetFilters,
}: ExplorerToolbarProps) {
  return (
    <div className="glass rounded-2xl p-4 space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Search */}
        <div className="md:col-span-5 relative">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            size={16}
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name or #ID (e.g. garchomp, 445)..."
            aria-label="Search Pokémon"
            className="w-full bg-slate-950/70 border border-slate-700/70 rounded-xl py-2 pl-10 pr-9 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Type Filter */}
        <div className="md:col-span-3">
          <select
            value={selectedType}
            onChange={(e) => onTypeChange(e.target.value as PokemonType | 'all')}
            aria-label="Filter by type"
            className="w-full bg-slate-950/70 border border-slate-700/70 rounded-xl py-2 px-3 text-sm text-slate-100 capitalize focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500"
          >
            <option value="all">All 18 Types</option>
            {POKEMON_TYPES.map((type) => (
              <option key={type} value={type} className="capitalize">
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Generation Filter */}
        <div className="md:col-span-2">
          <select
            value={String(selectedGen)}
            onChange={(e) =>
              onGenChange(
                e.target.value === 'all'
                  ? 'all'
                  : (Number(e.target.value) as GenerationId),
              )
            }
            aria-label="Filter by generation"
            className="w-full bg-slate-950/70 border border-slate-700/70 rounded-xl py-2 px-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500"
          >
            {GENERATIONS.map((gen) => (
              <option key={String(gen.id)} value={String(gen.id)}>
                {gen.id === 'all' ? 'All Gens' : `${gen.label} (${gen.region})`}
              </option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div className="md:col-span-2">
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            aria-label="Sort Pokémon"
            className="w-full bg-slate-950/70 border border-slate-700/70 rounded-xl py-2 px-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500"
          >
            <option value="id-asc">Dex # ↑</option>
            <option value="id-desc">Dex # ↓</option>
            <option value="name-asc">Name A–Z</option>
            <option value="bst-desc">Page BST ↓</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={13} className="text-sky-400" />
          <span>
            {loading
              ? 'Loading paginated Pokédex...'
              : `${totalResults.toLocaleString()} Pokémon matched`}
          </span>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-semibold transition-colors"
          >
            <RotateCcw size={12} />
            <span>Reset filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
