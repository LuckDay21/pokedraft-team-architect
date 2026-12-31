import { useEffect, useId, useRef, useState } from 'react';
import { Check, Plus, Sparkles, Trash2, X } from 'lucide-react';
import useTeamStore from '../store/useTeamStore';
import type { Pokemon, PokemonType } from '../types/pokemon';
import { getPokemonDefensiveProfile } from '../utils/typeCalculator';
import { TypeBadge } from './TypeBadge';

interface PokemonDetailModalProps {
  pokemon: Pokemon | null;
  onClose: () => void;
}

const STAT_BAR_COLORS: Record<string, string> = {
  hp: 'bg-emerald-400',
  attack: 'bg-orange-400',
  defense: 'bg-amber-400',
  'special-attack': 'bg-sky-400',
  'special-defense': 'bg-indigo-400',
  speed: 'bg-pink-400',
};

function MatchupRow({
  label,
  badgeClass,
  types,
}: {
  label: string;
  badgeClass: string;
  types: PokemonType[];
}) {
  if (types.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md min-w-[64px] text-center ${badgeClass}`}
      >
        {label}
      </span>
      <div className="flex flex-wrap gap-1">
        {types.map((t) => (
          <TypeBadge key={t} type={t} size="xs" />
        ))}
      </div>
    </div>
  );
}

export function PokemonDetailModal({
  pokemon,
  onClose,
}: PokemonDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [shinyPokemonId, setShinyPokemonId] = useState<number | null>(null);

  const team = useTeamStore((s) => s.team);
  const addToTeam = useTeamStore((s) => s.addToTeam);
  const removeFromTeam = useTeamStore((s) => s.removeFromTeam);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (pokemon) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [pokemon]);

  // Safari fallback for declarative closedby="any" light dismiss
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  if (!pokemon) {
    return <dialog ref={dialogRef} className="hidden" />;
  }

  const isSelected = team.some((p) => p.id === pokemon.id);
  const isFull = team.length >= 6;
  const shiny = shinyPokemonId === pokemon.id;
  const defenseProfile = getPokemonDefensiveProfile(pokemon);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="w-full"
    >
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xs font-mono font-bold text-slate-400">
              #{String(pokemon.id).padStart(4, '0')}
            </span>
            <h1
              id={titleId}
              className="text-xl font-black capitalize text-white truncate"
            >
              {pokemon.name.replace(/-/g, ' ')}
            </h1>
            <div className="hidden sm:flex gap-1.5">
              {pokemon.types.map((t) => (
                <TypeBadge key={t} type={t} size="sm" />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close Pokémon details"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            autoFocus
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Artwork & Basics */}
            <div className="md:col-span-5 flex flex-col items-center bg-slate-950/60 border border-slate-800 rounded-2xl p-4 relative">
              <button
                type="button"
                onClick={() => setShinyPokemonId(shiny ? null : pokemon.id)}
                aria-pressed={shiny}
                className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  shiny
                    ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles size={12} />
                <span>Shiny</span>
              </button>

              <img
                src={shiny ? pokemon.sprites.shinyArtwork : pokemon.sprites.artwork}
                alt={`${pokemon.name}${shiny ? ' shiny' : ''}`}
                width={176}
                height={176}
                className="w-44 h-44 object-contain drop-shadow-[0_12px_24px_rgba(56,189,248,0.2)]"
              />

              <div className="flex sm:hidden gap-1.5 mt-2">
                {pokemon.types.map((t) => (
                  <TypeBadge key={t} type={t} size="sm" />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 w-full mt-4 pt-3 border-t border-slate-800 text-center">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                    Height
                  </p>
                  <p className="text-sm font-mono font-bold text-slate-200">
                    {(pokemon.height / 10).toFixed(1)} m
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                    Weight
                  </p>
                  <p className="text-sm font-mono font-bold text-slate-200">
                    {(pokemon.weight / 10).toFixed(1)} kg
                  </p>
                </div>
              </div>
            </div>

            {/* Base Stats */}
            <div className="md:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-widest text-sky-400">
                  Base Stats
                </h2>
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200">
                  Total BST: {pokemon.bst}
                </span>
              </div>

              <div className="space-y-2.5">
                {pokemon.stats.map((stat) => {
                  const pct = Math.min(100, Math.round((stat.base / 200) * 100));
                  return (
                    <div
                      key={stat.key}
                      className="grid grid-cols-12 items-center gap-2 text-xs"
                    >
                      <span className="col-span-3 font-semibold text-slate-400">
                        {stat.label}
                      </span>
                      <span className="col-span-2 font-mono font-bold text-right text-slate-200">
                        {stat.base}
                      </span>
                      <div className="col-span-7 h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${STAT_BAR_COLORS[stat.key] ?? 'bg-sky-400'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Abilities */}
              <div className="pt-2">
                <h2 className="text-xs font-bold uppercase tracking-widest text-sky-400 mb-2">
                  Abilities
                </h2>
                <div className="flex flex-wrap gap-2">
                  {pokemon.abilities.map((ab) => (
                    <span
                      key={ab.name}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize border ${
                        ab.isHidden
                          ? 'bg-violet-500/10 text-violet-300 border-violet-500/30'
                          : 'bg-slate-800/80 text-slate-200 border-slate-700'
                      }`}
                    >
                      {ab.name.replace(/-/g, ' ')}
                      {ab.isHidden && (
                        <span className="ml-1.5 text-[10px] uppercase opacity-75">
                          (Hidden)
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Individual Type Matchups */}
          <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-sky-400 mb-1">
              Defensive Type Matchups
            </h2>
            <MatchupRow
              label="4x Weak"
              badgeClass="bg-rose-600/25 text-rose-300 border border-rose-500/40"
              types={defenseProfile.quadWeak}
            />
            <MatchupRow
              label="2x Weak"
              badgeClass="bg-rose-500/15 text-rose-300 border border-rose-500/25"
              types={defenseProfile.weak}
            />
            <MatchupRow
              label="0.5x Res"
              badgeClass="bg-emerald-500/15 text-emerald-300 border border-emerald-500/25"
              types={defenseProfile.resist}
            />
            <MatchupRow
              label="0.25x Res"
              badgeClass="bg-emerald-600/25 text-emerald-200 border border-emerald-500/40"
              types={defenseProfile.quadResist}
            />
            <MatchupRow
              label="0x Immune"
              badgeClass="bg-sky-500/20 text-sky-300 border border-sky-500/35"
              types={defenseProfile.immune}
            />
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/95 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            Team slots used: <strong className="text-slate-200">{team.length} / 6</strong>
          </span>
          <div className="flex items-center gap-2">
            {isSelected ? (
              <button
                type="button"
                onClick={() => removeFromTeam(pokemon.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 transition-colors"
              >
                <Trash2 size={14} />
                <span>Remove from Team</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isFull}
                onClick={() => addToTeam(pokemon)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                  isFull
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                }`}
              >
                {isFull ? <Check size={14} /> : <Plus size={14} />}
                <span>{isFull ? 'Team Full (6/6)' : 'Add to Draft Team'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
