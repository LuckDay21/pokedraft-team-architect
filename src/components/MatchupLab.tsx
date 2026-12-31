import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Crown,
  Loader2,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { PRESET_TEAMS } from '../data/presetTeams';
import { fetchPokemonByIds } from '../services/pokemonService';
import useTeamStore from '../store/useTeamStore';
import type { Pokemon } from '../types/pokemon';
import { analyzeTeamMatchup } from '../utils/matchupAnalyzer';
import { TypeBadge } from './TypeBadge';

interface MatchupLabProps {
  onBackToBuilder: () => void;
  onQuickLoadStarter: () => void;
  onInspect: (pokemon: Pokemon) => void;
}

export function MatchupLab({
  onBackToBuilder,
  onQuickLoadStarter,
  onInspect,
}: MatchupLabProps) {
  const myTeam = useTeamStore((s) => s.team);
  const myTeamName = useTeamStore((s) => s.teamName);
  const savedTeams = useTeamStore((s) => s.savedTeams);

  const [selectedSourceId, setSelectedSourceId] = useState<string>(
    PRESET_TEAMS[0].id,
  );
  const [opponentTeam, setOpponentTeam] = useState<Pokemon[]>([]);
  const [loadingOpponent, setLoadingOpponent] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedSource = useMemo(() => {
    const preset = PRESET_TEAMS.find((p) => p.id === selectedSourceId);
    if (preset) {
      return {
        id: preset.id,
        name: preset.name,
        subtitle: preset.subtitle,
        badge: preset.difficulty,
        pokemonIds: preset.pokemonIds,
      };
    }
    const saved = savedTeams.find((s) => s.id === selectedSourceId);
    if (saved) {
      return {
        id: saved.id,
        name: saved.name,
        subtitle: 'Custom saved squad from your library',
        badge: 'Saved Squad',
        pokemonIds: saved.pokemonIds,
      };
    }
    return {
      id: PRESET_TEAMS[0].id,
      name: PRESET_TEAMS[0].name,
      subtitle: PRESET_TEAMS[0].subtitle,
      badge: PRESET_TEAMS[0].difficulty,
      pokemonIds: PRESET_TEAMS[0].pokemonIds,
    };
  }, [selectedSourceId, savedTeams]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadOpponent() {
      setLoadingOpponent(true);
      setError(null);
      try {
        const list = await fetchPokemonByIds(
          selectedSource.pokemonIds,
          controller.signal,
        );
        if (active) setOpponentTeam(list);
      } catch (err) {
        if (!controller.signal.aborted && active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load opponent team.',
          );
        }
      } finally {
        if (active) setLoadingOpponent(false);
      }
    }

    loadOpponent();
    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedSource]);

  const report = useMemo(
    () => analyzeTeamMatchup(myTeam, opponentTeam),
    [myTeam, opponentTeam],
  );

  if (myTeam.length === 0) {
    return (
      <div className="glass rounded-3xl p-10 text-center max-w-xl mx-auto space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center mx-auto text-sky-400">
          <Swords size={28} />
        </div>
        <h2 className="text-xl font-black text-white">
          Matchup Lab Requires an Active Team
        </h2>
        <p className="text-sm text-slate-400">
          Draft at least 1 Pokémon (or load a sample squad) to simulate head-to-head
          STAB type matchups, dual-radar stats, and speed tiers against Champion
          presets or your saved squads.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onQuickLoadStarter}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition-colors"
          >
            <Sparkles size={14} />
            <span>Load Sample Squad & Analyze</span>
          </button>
          <button
            type="button"
            onClick={onBackToBuilder}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Explorer</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Opponent Selector Bar */}
      <section className="glass rounded-3xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-sky-400">
              Opponent Matchup Selector
            </h2>
            <p className="text-sm text-slate-300 mt-0.5">
              Compare <strong>{myTeamName}</strong> ({myTeam.length}) against iconic
              competitive squads or your saved teams.
            </p>
          </div>
          <span className="text-xs font-mono px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300 self-start">
            {selectedSource.badge}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {PRESET_TEAMS.map((preset) => {
            const active = selectedSourceId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedSourceId(preset.id)}
                className={`text-left p-3 rounded-2xl border transition-all ${
                  active
                    ? 'bg-sky-500/15 border-sky-400/60 shadow-lg shadow-sky-500/10'
                    : 'bg-slate-950/50 border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">
                    {preset.name}
                  </span>
                  <span className="text-[10px] font-mono text-sky-300">
                    {preset.difficulty}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  {preset.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {savedTeams.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Your Saved Squads:
            </span>
            {savedTeams.map((saved) => (
              <button
                key={saved.id}
                type="button"
                onClick={() => setSelectedSourceId(saved.id)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-colors ${
                  selectedSourceId === saved.id
                    ? 'bg-indigo-500/20 border-indigo-400 text-indigo-200'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {saved.name} ({saved.pokemonIds.length})
              </button>
            ))}
          </div>
        )}
      </section>

      {loadingOpponent ? (
        <div className="glass rounded-3xl p-12 flex flex-col items-center justify-center gap-3">
          <Loader2 className="animate-spin text-sky-400" size={32} />
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Loading {selectedSource.name} roster...
          </p>
        </div>
      ) : error ? (
        <div className="glass rounded-3xl p-8 text-center text-rose-300 text-sm">
          {error}
        </div>
      ) : (
        <>
          {/* Verdict Summary */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 glass rounded-3xl p-6 flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
                  Matchup Verdict
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                    report.verdict === 'Favorable'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : report.verdict === 'Unfavorable'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {report.verdict}
                </span>
              </div>

              <div className="flex items-baseline gap-3">
                <span
                  className={`text-4xl font-black font-mono ${
                    report.overallAdvantage > 0
                      ? 'text-emerald-400'
                      : report.overallAdvantage < 0
                        ? 'text-rose-400'
                        : 'text-amber-300'
                  }`}
                >
                  {report.overallAdvantage > 0
                    ? `+${report.overallAdvantage}`
                    : report.overallAdvantage}
                </span>
                <span className="text-xs text-slate-400">
                  Head-to-Head Index (-100 to +100)
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-3">
                  <p className="text-lg font-black font-mono text-emerald-300">
                    {report.myWins}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                    Your Wins
                  </p>
                </div>
                <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-3">
                  <p className="text-lg font-black font-mono text-slate-200">
                    {report.evenMatches}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                    Even
                  </p>
                </div>
                <div className="bg-rose-500/10 border border-rose-500/25 rounded-2xl p-3">
                  <p className="text-lg font-black font-mono text-rose-300">
                    {report.opponentWins}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                    Opp Wins
                  </p>
                </div>
              </div>

              {/* MVPs & Threats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1 mb-2">
                    <Crown size={12} />
                    <span>Your MVPs</span>
                  </p>
                  <div className="space-y-1.5">
                    {report.myMvps.length > 0 ? (
                      report.myMvps.map((item) => (
                        <button
                          key={item.pokemon.id}
                          type="button"
                          onClick={() => onInspect(item.pokemon)}
                          className="w-full flex items-center justify-between text-xs bg-slate-950/60 hover:bg-slate-900 rounded-xl px-2.5 py-1.5 transition-colors"
                        >
                          <span className="capitalize font-semibold text-slate-200 truncate">
                            {item.pokemon.name.replace(/-/g, ' ')}
                          </span>
                          <span className="font-mono text-[11px] text-emerald-400">
                            {item.favorableCount}W
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">No standout sweep</p>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1 mb-2">
                    <AlertTriangle size={12} />
                    <span>Watch Out For</span>
                  </p>
                  <div className="space-y-1.5">
                    {report.keyThreatsFromOpponent.length > 0 ? (
                      report.keyThreatsFromOpponent.map((item) => (
                        <button
                          key={item.pokemon.id}
                          type="button"
                          onClick={() => onInspect(item.pokemon)}
                          className="w-full flex items-center justify-between text-xs bg-slate-950/60 hover:bg-slate-900 rounded-xl px-2.5 py-1.5 transition-colors"
                        >
                          <span className="capitalize font-semibold text-slate-200 truncate">
                            {item.pokemon.name.replace(/-/g, ' ')}
                          </span>
                          <span className="font-mono text-[11px] text-rose-400">
                            Threatens {item.threatenedCount}
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">No major threats</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Dual Radar Stat Comparison */}
            <div className="lg:col-span-7 glass rounded-3xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-widest text-sky-400">
                  Average Base Stat Overlay
                </h3>
                <span className="text-[11px] text-slate-400">
                  {myTeamName} vs {selectedSource.name}
                </span>
              </div>
              <div className="h-[290px] w-full bg-slate-950/50 border border-slate-800/80 rounded-2xl p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    cx="50%"
                    cy="50%"
                    outerRadius="72%"
                    data={report.radarData}
                  >
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis
                      dataKey="subject"
                      tick={{ fill: '#cbd5e1', fontSize: 11 }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 160]}
                      tick={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Radar
                      name={myTeamName}
                      dataKey="mine"
                      stroke="#38bdf8"
                      fill="#38bdf8"
                      fillOpacity={0.35}
                    />
                    <Radar
                      name={selectedSource.name}
                      dataKey="opponent"
                      stroke="#fb7185"
                      fill="#fb7185"
                      fillOpacity={0.28}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* 6x6 Head-to-Head Matrix & Speed Ladder */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Matrix */}
            <div className="xl:col-span-8 glass rounded-3xl p-5 space-y-4 overflow-x-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-widest text-sky-400">
                  Head-to-Head STAB Matchup Matrix
                </h3>
                <span className="text-[11px] text-slate-400">
                  Rows: Your Team · Columns: {selectedSource.name}
                </span>
              </div>

              <table className="w-full border-separate border-spacing-1.5 text-xs min-w-[540px]">
                <thead>
                  <tr>
                    <th className="text-left text-[10px] uppercase tracking-wider text-slate-500 p-2">
                      You \ Opp
                    </th>
                    {opponentTeam.map((opp) => (
                      <th key={opp.id} className="p-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => onInspect(opp)}
                          className="flex flex-col items-center mx-auto hover:text-sky-300"
                        >
                          <img
                            src={opp.sprites.pixel}
                            alt={opp.name}
                            width={40}
                            height={40}
                            loading="lazy"
                            className="w-10 h-10 object-contain"
                          />
                          <span className="capitalize text-[10px] font-bold text-slate-300 truncate max-w-[68px]">
                            {opp.name.replace(/-/g, ' ')}
                          </span>
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {myTeam.map((mine, rowIndex) => (
                    <tr key={mine.id}>
                      <th className="p-1.5 text-left font-normal">
                        <button
                          type="button"
                          onClick={() => onInspect(mine)}
                          className="flex items-center gap-2 hover:text-sky-300"
                        >
                          <img
                            src={mine.sprites.pixel}
                            alt={mine.name}
                            width={36}
                            height={36}
                            loading="lazy"
                            className="w-9 h-9 object-contain shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="capitalize font-bold text-slate-200 truncate max-w-[90px]">
                              {mine.name.replace(/-/g, ' ')}
                            </p>
                            <div className="flex gap-0.5 mt-0.5">
                              {mine.types.map((t) => (
                                <TypeBadge
                                  key={t}
                                  type={t}
                                  size="xs"
                                  className="text-[7px] px-1 py-0"
                                />
                              ))}
                            </div>
                          </div>
                        </button>
                      </th>

                      {report.matrix[rowIndex]?.map((cell) => {
                        const isWin = cell.advantage >= 0.6;
                        const isLoss = cell.advantage <= -0.6;
                        return (
                          <td
                            key={`${cell.myPokemonId}-${cell.opponentPokemonId}`}
                            title={`Your best STAB: ${cell.myBestMultiplier}x · Opponent best STAB: ${cell.opponentBestMultiplier}x`}
                            className={`rounded-xl p-2 text-center font-mono border ${
                              isWin
                                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                                : isLoss
                                  ? 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                                  : 'bg-slate-900/60 border-slate-800 text-slate-400'
                            }`}
                          >
                            <div className="font-black text-[11px]">
                              {isWin ? 'WIN' : isLoss ? 'LOSS' : 'EVEN'}
                            </div>
                            <div className="text-[10px] opacity-80">
                              {cell.myBestMultiplier}x / {cell.opponentBestMultiplier}x
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Speed Tier Ladder */}
            <div className="xl:col-span-4 glass rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-widest text-sky-400 flex items-center gap-1.5">
                  <Zap size={14} className="text-amber-400" />
                  <span>Speed Tier Ladder</span>
                </h3>
                <span className="text-[11px] font-mono text-slate-400">
                  Avg {report.speedComparison.myAvgSpeed} vs{' '}
                  {report.speedComparison.opponentAvgSpeed}
                </span>
              </div>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {report.speedComparison.ladder.map((entry) => {
                  const pct = Math.min(100, Math.round((entry.speed / 160) * 100));
                  const isMine = entry.side === 'mine';
                  return (
                    <div
                      key={`${entry.side}-${entry.pokemon.id}`}
                      className="bg-slate-950/60 border border-slate-800/80 rounded-xl px-3 py-2 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                              isMine
                                ? 'bg-sky-500/20 text-sky-300'
                                : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {isMine ? 'YOU' : 'OPP'}
                          </span>
                          <span className="capitalize font-semibold text-slate-200 truncate">
                            {entry.pokemon.name.replace(/-/g, ' ')}
                          </span>
                        </div>
                        <span className="font-mono font-bold text-slate-200">
                          {entry.speed}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isMine ? 'bg-sky-400' : 'bg-rose-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
