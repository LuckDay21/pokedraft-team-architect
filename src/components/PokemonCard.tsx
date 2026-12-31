import { Check, Info, Plus, Zap } from 'lucide-react';
import useTeamStore from '../store/useTeamStore';
import type { Pokemon } from '../types/pokemon';
import { getStatValue } from '../utils/typeCalculator';
import { TypeBadge } from './TypeBadge';

interface PokemonCardProps {
  pokemon: Pokemon;
  priority?: boolean;
  onInspect: (pokemon: Pokemon) => void;
}

export function PokemonCard({
  pokemon,
  priority = false,
  onInspect,
}: PokemonCardProps) {
  const team = useTeamStore((s) => s.team);
  const addToTeam = useTeamStore((s) => s.addToTeam);
  const removeFromTeam = useTeamStore((s) => s.removeFromTeam);

  const isSelected = team.some((p) => p.id === pokemon.id);
  const isFull = team.length >= 6;
  const speed = getStatValue(pokemon, 'speed');

  const handleToggleDraft = () => {
    if (isSelected) {
      removeFromTeam(pokemon.id);
    } else if (!isFull) {
      addToTeam(pokemon);
    }
  };

  return (
    <article className="glass-card rounded-2xl p-4 flex flex-col justify-between relative group">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[11px] font-mono font-semibold text-slate-400">
          #{String(pokemon.id).padStart(4, '0')}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onInspect(pokemon)}
            aria-label={`Inspect ${pokemon.name} details`}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Inspect stats & matchups"
          >
            <Info size={14} />
          </button>
          <button
            type="button"
            onClick={handleToggleDraft}
            disabled={!isSelected && isFull}
            aria-label={
              isSelected
                ? `Remove ${pokemon.name} from team`
                : `Add ${pokemon.name} to team`
            }
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              isSelected
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40'
                : isFull
                  ? 'bg-slate-800/50 text-slate-500 border border-slate-700/50 cursor-not-allowed'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
            }`}
          >
            {isSelected ? (
              <>
                <Check size={13} />
                <span>In Team</span>
              </>
            ) : (
              <>
                <Plus size={13} />
                <span>Draft</span>
              </>
            )}
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onInspect(pokemon)}
        className="flex flex-col items-center text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl py-1"
      >
        <img
          src={pokemon.sprites.artwork}
          alt={pokemon.name}
          width={120}
          height={120}
          loading={priority ? undefined : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          className="w-28 h-28 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)] group-hover:scale-105 transition-transform duration-200"
        />

        <h3 className="mt-2 text-base font-bold capitalize text-slate-100 truncate max-w-full">
          {pokemon.name.replace(/-/g, ' ')}
        </h3>

        <div className="flex flex-wrap gap-1.5 justify-center mt-1.5">
          {pokemon.types.map((type) => (
            <TypeBadge key={type} type={type} size="sm" />
          ))}
        </div>
      </button>

      <div className="mt-3 pt-2.5 border-t border-slate-700/40 flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <span>
          BST <strong className="text-slate-200">{pokemon.bst}</strong>
        </span>
        <span className="inline-flex items-center gap-1">
          <Zap size={11} className="text-amber-400" />
          <span>SPE</span>
          <strong className="text-slate-200">{speed}</strong>
        </span>
      </div>
    </article>
  );
}

export function PokemonCardSkeleton() {
  return (
    <div
      className="glass-card rounded-2xl p-4 flex flex-col justify-between animate-pulse"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="h-4 w-12 rounded bg-slate-800" />
        <div className="h-6 w-16 rounded-lg bg-slate-800" />
      </div>
      <div className="flex flex-col items-center py-2">
        <div className="w-24 h-24 rounded-full bg-slate-800/80" />
        <div className="mt-3 h-5 w-28 rounded bg-slate-800" />
        <div className="mt-2 flex gap-2">
          <div className="h-4 w-14 rounded-full bg-slate-800" />
          <div className="h-4 w-14 rounded-full bg-slate-800" />
        </div>
      </div>
      <div className="mt-3 pt-2.5 border-t border-slate-800 flex justify-between">
        <div className="h-3.5 w-16 rounded bg-slate-800" />
        <div className="h-3.5 w-14 rounded bg-slate-800" />
      </div>
    </div>
  );
}
