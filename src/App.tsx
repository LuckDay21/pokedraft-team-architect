import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Loader2,
  RefreshCw,
  Sparkles,
  Swords,
} from 'lucide-react';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { ExplorerToolbar } from './components/ExplorerToolbar';
import { PokemonCard, PokemonCardSkeleton } from './components/PokemonCard';
import { PokemonDetailModal } from './components/PokemonDetailModal';
import { SavedTeamsModal } from './components/SavedTeamsModal';
import { TeamPanel } from './components/TeamPanel';

const MatchupLab = lazy(() =>
  import('./components/MatchupLab').then((m) => ({ default: m.MatchupLab })),
);
import { PAGE_SIZE } from './data/constants';
import { usePokemonExplorer } from './hooks/usePokemonExplorer';
import { useUrlTeamSync } from './hooks/useUrlTeamSync';
import { fetchPokemonByIds } from './services/pokemonService';
import useTeamStore from './store/useTeamStore';
import type { Pokemon } from './types/pokemon';
import { encodeTeamToQuery, formatShowdownExport } from './utils/teamCodec';

type ActiveTab = 'builder' | 'matchup';

const SAMPLE_STARTER_IDS = [6, 260, 212]; // Charizard, Swampert, Scizor (3-mon core to showcase Recommender)

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('builder');
  const [inspectedPokemon, setInspectedPokemon] = useState<Pokemon | null>(null);
  const [savedModalOpen, setSavedModalOpen] = useState(false);
  const [loadingStarter, setLoadingStarter] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const explorer = usePokemonExplorer();
  const team = useTeamStore((s) => s.team);
  const teamName = useTeamStore((s) => s.teamName);
  const setTeam = useTeamStore((s) => s.setTeam);
  const saveCurrentTeam = useTeamStore((s) => s.saveCurrentTeam);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleImportedFromUrl = useCallback(
    (count: number, name: string | null) => {
      showToast(
        `Loaded ${count} Pokémon from shared link${name ? ` (${name})` : ''}.`,
      );
    },
    [showToast],
  );

  useUrlTeamSync(handleImportedFromUrl);

  const handleQuickLoadStarter = useCallback(async () => {
    setLoadingStarter(true);
    try {
      const list = await fetchPokemonByIds(SAMPLE_STARTER_IDS);
      setTeam(list, 'Starter Core');
      showToast(
        'Loaded 3-Pokémon Starter Core — check Smart Synergy Picks to complete your squad!',
      );
    } catch {
      showToast('Could not load starter squad. Check your network connection.');
    } finally {
      setLoadingStarter(false);
    }
  }, [setTeam, showToast]);

  const handleSaveTeam = useCallback(() => {
    const saved = saveCurrentTeam();
    if (saved) {
      showToast(`Saved "${saved.name}" to your Team Library.`);
    }
  }, [saveCurrentTeam, showToast]);

  const handleShareUrl = useCallback(async () => {
    if (team.length === 0) return;
    const query = encodeTeamToQuery(
      team.map((p) => p.id),
      teamName,
    );
    const url = `${window.location.origin}${window.location.pathname}${query}`;
    window.history.replaceState(null, '', query);

    try {
      await navigator.clipboard.writeText(url);
      showToast('Shareable team URL copied to clipboard!');
    } catch {
      showToast('Updated URL bar — copy the address to share your team.');
    }
  }, [team, teamName, showToast]);

  const handleCopyShowdown = useCallback(async () => {
    if (team.length === 0) return;
    const paste = formatShowdownExport(team, teamName);
    try {
      await navigator.clipboard.writeText(paste);
      showToast('Copied Pokémon Showdown export to clipboard!');
    } catch {
      showToast('Unable to access clipboard in this browser.');
    }
  }, [team, teamName, showToast]);

  return (
    <div className="min-h-screen text-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-40 glass border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-sky-500 to-indigo-600 rounded-xl shadow-lg shadow-sky-500/20">
              <Sparkles className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-white uppercase italic leading-none">
                Poké<span className="text-sky-400">Draft</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                Competitive Team Architect
              </p>
            </div>
          </div>

          {/* Primary Navigation Tabs */}
          <nav
            aria-label="Workspace views"
            className="inline-flex items-center gap-1 p-1 rounded-2xl bg-slate-950/80 border border-slate-800"
          >
            <button
              type="button"
              onClick={() => setActiveTab('builder')}
              aria-current={activeTab === 'builder' ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'builder'
                  ? 'bg-sky-500 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <LayoutGrid size={14} />
              <span>Team Builder</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('matchup')}
              aria-current={activeTab === 'matchup' ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'matchup'
                  ? 'bg-sky-500 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Swords size={14} />
              <span>Matchup Lab</span>
              {team.length > 0 && (
                <span
                  className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    activeTab === 'matchup'
                      ? 'bg-slate-950/20 text-slate-950'
                      : 'bg-sky-500/20 text-sky-300'
                  }`}
                >
                  {team.length}/6
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'builder' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Explorer */}
            <div className="lg:col-span-8 space-y-5">
              <ExplorerToolbar
                searchInput={explorer.searchInput}
                onSearchChange={explorer.setSearchInput}
                selectedType={explorer.selectedType}
                onTypeChange={explorer.setSelectedType}
                selectedGen={explorer.selectedGen}
                onGenChange={explorer.setSelectedGen}
                sortBy={explorer.sortBy}
                onSortChange={explorer.setSortBy}
                totalResults={explorer.totalResults}
                loading={explorer.loading}
                hasActiveFilters={explorer.hasActiveFilters}
                onResetFilters={explorer.resetFilters}
              />

              {/* Error Banner */}
              {explorer.error && (
                <div
                  role="alert"
                  className="glass rounded-2xl p-5 border-rose-500/40 bg-rose-500/10 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 text-rose-200 text-sm">
                    <AlertCircle size={18} className="text-rose-400 shrink-0" />
                    <span>{explorer.error}</span>
                  </div>
                  <button
                    type="button"
                    onClick={explorer.retry}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500 hover:bg-rose-400 text-slate-950 transition-colors"
                  >
                    <RefreshCw size={13} />
                    <span>Retry</span>
                  </button>
                </div>
              )}

              {/* Grid */}
              {explorer.loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {Array.from({ length: Math.min(12, PAGE_SIZE) }).map((_, i) => (
                    <PokemonCardSkeleton key={i} />
                  ))}
                </div>
              ) : explorer.pokemon.length === 0 ? (
                <div className="glass rounded-3xl p-12 text-center space-y-3">
                  <p className="text-base font-bold text-slate-200">
                    No Pokémon match your current filters
                  </p>
                  <p className="text-xs text-slate-400">
                    Try clearing your search query or switching to another type or
                    generation.
                  </p>
                  {explorer.hasActiveFilters && (
                    <button
                      type="button"
                      onClick={explorer.resetFilters}
                      className="mt-2 px-4 py-2 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950"
                    >
                      Reset all filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {explorer.pokemon.map((p, idx) => (
                    <PokemonCard
                      key={p.id}
                      pokemon={p}
                      priority={explorer.page === 1 && idx < 2}
                      onInspect={setInspectedPokemon}
                    />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {explorer.totalResults > PAGE_SIZE && (
                <nav
                  aria-label="Pokédex pagination"
                  className="glass rounded-2xl px-4 py-3 flex items-center justify-between gap-4"
                >
                  <button
                    type="button"
                    disabled={explorer.page <= 1 || explorer.loading}
                    onClick={() => {
                      explorer.setPage(explorer.page - 1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <ChevronLeft size={14} />
                    <span>Previous</span>
                  </button>

                  <span className="text-xs font-mono text-slate-400">
                    Page <strong className="text-slate-100">{explorer.page}</strong>{' '}
                    of <strong className="text-slate-100">{explorer.totalPages}</strong>
                  </span>

                  <button
                    type="button"
                    disabled={
                      explorer.page >= explorer.totalPages || explorer.loading
                    }
                    onClick={() => {
                      explorer.setPage(explorer.page + 1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <span>Next</span>
                    <ChevronRight size={14} />
                  </button>
                </nav>
              )}
            </div>

            {/* Right Column: Team Builder + Analytics */}
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
              <TeamPanel
                onInspect={setInspectedPokemon}
                onOpenSavedModal={() => setSavedModalOpen(true)}
                onShareUrl={handleShareUrl}
                onCopyShowdown={handleCopyShowdown}
                onSaveTeam={handleSaveTeam}
                onQuickLoadStarter={handleQuickLoadStarter}
                loadingStarter={loadingStarter}
              />

              <AnalysisDashboard onInspect={setInspectedPokemon} />
            </aside>
          </div>
        ) : (
          <Suspense
            fallback={
              <div className="glass rounded-3xl p-12 flex flex-col items-center justify-center gap-3">
                <Loader2 className="animate-spin text-sky-400" size={30} />
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  Loading Matchup Lab...
                </p>
              </div>
            }
          >
            <MatchupLab
              onBackToBuilder={() => setActiveTab('builder')}
              onQuickLoadStarter={handleQuickLoadStarter}
              onInspect={setInspectedPokemon}
            />
          </Suspense>
        )}
      </main>

      {/* Modals */}
      <PokemonDetailModal
        pokemon={inspectedPokemon}
        onClose={() => setInspectedPokemon(null)}
      />

      <SavedTeamsModal
        open={savedModalOpen}
        onClose={() => setSavedModalOpen(false)}
        onLoaded={(name) => showToast(`Loaded "${name}" into active builder.`)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-slate-900/95 border border-sky-500/40 text-slate-100 px-4 py-3 rounded-2xl shadow-2xl text-xs font-semibold max-w-sm"
        >
          <CheckCircle2 size={16} className="text-sky-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
