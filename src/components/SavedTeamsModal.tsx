import { useEffect, useId, useRef, useState } from 'react';
import { Download, Loader2, Trash2, X } from 'lucide-react';
import { PRESET_TEAMS } from '../data/presetTeams';
import { fetchPokemonByIds } from '../services/pokemonService';
import useTeamStore from '../store/useTeamStore';

interface SavedTeamsModalProps {
  open: boolean;
  onClose: () => void;
  onLoaded: (teamName: string) => void;
}

export function SavedTeamsModal({
  open,
  onClose,
  onLoaded,
}: SavedTeamsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const savedTeams = useTeamStore((s) => s.savedTeams);
  const setTeam = useTeamStore((s) => s.setTeam);
  const deleteSavedTeam = useTeamStore((s) => s.deleteSavedTeam);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Safari fallback for closedby="any"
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
      if (pressedOutside && isOutside(e)) dialog.close();
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleLoadIds = async (id: string, name: string, pokemonIds: number[]) => {
    setLoadingId(id);
    try {
      const list = await fetchPokemonByIds(pokemonIds);
      setTeam(list, name);
      onLoaded(name);
      dialogRef.current?.close();
    } finally {
      setLoadingId(null);
    }
  };

  if (!open) {
    return <dialog ref={dialogRef} className="hidden" />;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="w-full"
    >
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden max-h-[85dvh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h1 id={titleId} className="text-lg font-black text-white">
            Team Library & Competitive Presets
          </h1>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close library"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
            autoFocus
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* User's Saved Squads */}
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-sky-400">
              Your Saved Squads ({savedTeams.length})
            </h2>

            {savedTeams.length === 0 ? (
              <p className="text-xs text-slate-400 bg-slate-950/50 border border-slate-800 rounded-2xl p-4">
                No saved squads yet. Draft Pokémon and click{' '}
                <strong className="text-slate-200">Save Squad</strong> to store
                multiple builds locally.
              </p>
            ) : (
              <div className="space-y-2">
                {savedTeams.map((saved) => (
                  <div
                    key={saved.id}
                    className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-100 truncate">
                        {saved.name}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono">
                        {saved.pokemonIds.length} Pokémon · Updated{' '}
                        {new Date(saved.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={loadingId !== null}
                        onClick={() =>
                          handleLoadIds(saved.id, saved.name, saved.pokemonIds)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 disabled:opacity-50"
                      >
                        {loadingId === saved.id ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <Download size={13} />
                        )}
                        <span>Load</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavedTeam(saved.id)}
                        aria-label={`Delete ${saved.name}`}
                        className="p-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Competitive Presets */}
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-400">
              Load Competitive Preset
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PRESET_TEAMS.map((preset) => (
                <div
                  key={preset.id}
                  className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3.5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-white">
                        {preset.name}
                      </p>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300">
                        {preset.archetype}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {preset.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={loadingId !== null}
                    onClick={() =>
                      handleLoadIds(preset.id, preset.name, preset.pokemonIds)
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-slate-200 transition-colors disabled:opacity-50"
                  >
                    {loadingId === preset.id ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Download size={13} />
                    )}
                    <span>Load into Builder</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </dialog>
  );
}
