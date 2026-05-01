import React, { useState } from 'react';
import { Search, Loader2, Sparkles } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { usePokemonList } from './hooks/usePokemonList';
import useTeamStore from './hooks/useTeamStore';
import { PokemonCard } from './components/PokemonCard';
import { TeamSlot } from './components/TeamSlot';
import { AnalysisDashboard } from './components/AnalysisDashboard';

function App() {
  const { pokemon, loading } = usePokemonList();
  const { team } = useTeamStore();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPokemon = pokemon.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500 rounded-xl shadow-lg shadow-blue-500/20">
              <Sparkles className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-white uppercase italic">
                Poké<span className="text-blue-400">Draft</span>
              </h1>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Advanced Team Architect</p>
            </div>
          </div>

          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input
              type="text"
              placeholder="Search Pokémon..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Explorer */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">Pokémon Explorer</h2>
            <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-500 font-mono">
              {loading ? 'Loading Pokémon...' : `Showing ${filteredPokemon.length} Results`}
            </span>
          </div>

          {loading && pokemon.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader2 className="animate-spin text-blue-500" size={48} />
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs animate-pulse">Initializing Pokedex...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              <AnimatePresence>
                {filteredPokemon.map((p) => (
                  <PokemonCard key={p.id} pokemon={p} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Right Side: Team Builder & Analysis */}
        <div className="lg:col-span-4 space-y-8">
          <div className="sticky top-28 space-y-8 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2 scrollbar-hide hover:scrollbar-default">
            <section className="glass rounded-3xl p-6 border border-slate-800 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-bold uppercase tracking-widest text-blue-400">Your Draft Team</h2>
                <span className={`text-xs font-bold px-2 py-1 rounded ${team.length === 6 ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>
                  {team.length} / 6
                </span>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                {[...Array(6)].map((_, i) => (
                  <TeamSlot key={i} index={i} pokemon={team[i]} />
                ))}
              </div>
            </section>

            <section className="glass rounded-3xl p-6 border border-slate-800 shadow-2xl">
              <AnalysisDashboard team={team} />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
