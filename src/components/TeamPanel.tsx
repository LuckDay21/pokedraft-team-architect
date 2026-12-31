import {
  ChevronLeft,
  ChevronRight,
  Copy,
  FolderOpen,
  Save,
  Share2,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { MAX_TEAM_SIZE } from '../data/constants';
import useTeamStore from '../store/useTeamStore';
import type { Pokemon } from '../types/pokemon';
import { TypeBadge } from './TypeBadge';

interface TeamPanelProps {
  onInspect: (pokemon: Pokemon) => void;
  onOpenSavedModal: () => void;
  onShareUrl: () => void;
  onCopyShowdown: () => void;
  onSaveTeam: () => void;
  onQuickLoadStarter: () => void;
  loadingStarter: boolean;
}

export function TeamPanel({
  onInspect,
  onOpenSavedModal,
  onShareUrl,
  onCopyShowdown,
  onSaveTeam,
  onQuickLoadStarter,
  loadingStarter,
}: TeamPanelProps) {
  const team = useTeamStore((s) => s.team);
  const teamName = useTeamStore((s) => s.teamName);
  const savedCount = useTeamStore((s) => s.savedTeams.length);
  const setTeamName = useTeamStore((s) => s.setTeamName);
  const removeFromTeam = useTeamStore((s) => s.removeFromTeam);
  const moveSlot = useTeamStore((s) => s.moveSlot);
  const clearTeam = useTeamStore((s) => s.clearTeam);

  return (
    <section className="glass rounded-3xl p-5 space-y-4 shadow-xl">
      {/* Top row: editable squad name + slot counter */}
      <div className="flex items-center justify-between gap-2">
        <input
          type="text"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          aria-label="Draft team name"
          placeholder="Squad name..."
          className="bg-transparent border-b border-transparent hover:border-slate-700 focus:border-sky-400 focus:outline-none text-sm font-black uppercase tracking-wider text-slate-100 w-full max-w-[200px] py-0.5 transition-colors"
        />
        <span
          className={`shrink-0 text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
            team.length === MAX_TEAM_SIZE
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
          }`}
        >
          {team.length} / {MAX_TEAM_SIZE}
        </span>
      </div>

      {/* 6 Team Slots */}
      <div className="grid grid-cols-3 gap-2.5">
        {Array.from({ length: MAX_TEAM_SIZE }).map((_, index) => {
          const member = team[index];
          if (!member) {
            return (
              <div
                key={`empty-${index}`}
                className="aspect-square rounded-2xl border border-dashed border-slate-700/70 bg-slate-950/40 flex flex-col items-center justify-center text-slate-600 gap-1"
              >
                <Trophy size={16} className="opacity-30" />
                <span className="text-[9px] font-mono uppercase">
                  Slot {index + 1}
                </span>
              </div>
            );
          }

          return (
            <div
              key={member.id}
              className="relative aspect-square rounded-2xl border border-slate-700/80 bg-slate-900/80 p-1.5 flex flex-col items-center justify-between group"
            >
              {/* Always-visible compact remove button for touch & keyboard */}
              <button
                type="button"
                onClick={() => removeFromTeam(member.id)}
                aria-label={`Remove ${member.name}`}
                className="absolute top-1 right-1 p-1 rounded-full bg-slate-800/90 hover:bg-rose-500 text-slate-300 hover:text-white transition-colors z-10"
              >
                <X size={11} />
              </button>

              <button
                type="button"
                onClick={() => onInspect(member)}
                aria-label={`Inspect ${member.name}`}
                className="flex flex-col items-center justify-center flex-1 w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl"
              >
                <img
                  src={member.sprites.pixel}
                  alt={member.name}
                  width={56}
                  height={56}
                  className="w-14 h-14 object-contain drop-shadow"
                />
                <span className="text-[10px] font-bold capitalize text-slate-200 truncate max-w-[78px]">
                  {member.name.replace(/-/g, ' ')}
                </span>
                <div className="flex gap-0.5 mt-0.5">
                  {member.types.slice(0, 2).map((t) => (
                    <TypeBadge key={t} type={t} size="xs" className="text-[8px] px-1 py-0" />
                  ))}
                </div>
              </button>

              {/* Reorder arrows */}
              {team.length > 1 && (
                <div className="flex items-center justify-between w-full px-0.5 opacity-80">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveSlot(index, index - 1)}
                    aria-label={`Move ${member.name} left`}
                    className="p-0.5 text-slate-400 hover:text-sky-400 disabled:opacity-25 disabled:pointer-events-none"
                  >
                    <ChevronLeft size={12} />
                  </button>
                  <button
                    type="button"
                    disabled={index === team.length - 1}
                    onClick={() => moveSlot(index, index + 1)}
                    aria-label={`Move ${member.name} right`}
                    className="p-0.5 text-slate-400 hover:text-sky-400 disabled:opacity-25 disabled:pointer-events-none"
                  >
                    <ChevronRight size={12} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action Bar */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          onClick={onSaveTeam}
          disabled={team.length === 0}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Save size={13} />
          <span>Save Squad</span>
        </button>

        <button
          type="button"
          onClick={onOpenSavedModal}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
        >
          <FolderOpen size={13} />
          <span>Library ({savedCount})</span>
        </button>

        <button
          type="button"
          onClick={onShareUrl}
          disabled={team.length === 0}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-700/70 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Share2 size={13} />
          <span>Share URL</span>
        </button>

        <button
          type="button"
          onClick={onCopyShowdown}
          disabled={team.length === 0}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-700/70 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Copy size={13} />
          <span>Showdown</span>
        </button>
      </div>

      {/* Footer helper: quick load starter OR clear */}
      {team.length === 0 ? (
        <button
          type="button"
          onClick={onQuickLoadStarter}
          disabled={loadingStarter}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold bg-gradient-to-r from-sky-500/20 to-indigo-500/20 hover:from-sky-500/30 hover:to-indigo-500/30 text-sky-200 border border-sky-500/30 transition-all"
        >
          <Sparkles size={14} />
          <span>
            {loadingStarter
              ? 'Loading Sample Squad...'
              : 'Quick-Load Sample Squad (3 Pokémon)'}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={clearTeam}
          className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold text-slate-400 hover:text-rose-400 transition-colors"
        >
          <Trash2 size={12} />
          <span>Clear active team</span>
        </button>
      )}
    </section>
  );
}
