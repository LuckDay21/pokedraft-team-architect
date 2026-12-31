import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Loader2,
  Plus,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { STAT_ORDER } from '../data/constants';
import { useSynergyPool } from '../hooks/useSynergyPool';
import useTeamStore from '../store/useTeamStore';
import type { LetterGrade, Pokemon } from '../types/pokemon';
import { recommendSynergyPicks } from '../utils/recommender';
import { analyzeTeam } from '../utils/typeCalculator';
import { TypeBadge } from './TypeBadge';

interface AnalysisDashboardProps {
  onInspect: (pokemon: Pokemon) => void;
}

const GRADE_STYLES: Record<LetterGrade, string> = {
  S: 'bg-amber-400/20 text-amber-300 border-amber-400/50',
  A: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50',
  B: 'bg-sky-500/20 text-sky-300 border-sky-500/50',
  C: 'bg-orange-500/20 text-orange-300 border-orange-500/50',
  D: 'bg-slate-700/40 text-slate-300 border-slate-600/50',
};

export function AnalysisDashboard({ onInspect }: AnalysisDashboardProps) {
  const team = useTeamStore((s) => s.team);
  const addToTeam = useTeamStore((s) => s.addToTeam);
  const [matrixMode, setMatrixMode] = useState<'defense' | 'offense'>('defense');

  const analysis = useMemo(() => analyzeTeam(team), [team]);
  const shouldRecommend = team.length > 0 && team.length < 6;
  const { pool, loading: loadingPool } = useSynergyPool(shouldRecommend);

  const recommendations = useMemo(() => {
    if (!shouldRecommend) return [];
    return recommendSynergyPicks(team, pool, 4);
  }, [shouldRecommend, team, pool]);

  const radarData = useMemo(
    () =>
      STAT_ORDER.map(({ key, label }) => ({
        subject: label,
        value: analysis.avgStats[key],
      })),
    [analysis.avgStats],
  );

  return (
    <div className="space-y-5">
      {/* 1. Team Grade & Synergy Score */}
      <section className="glass rounded-3xl p-5 space-y-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-sky-400">
              Synergy Score
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              {analysis.grade.summary}
            </p>
          </div>
          <div
            className={`shrink-0 w-12 h-12 rounded-2xl border flex flex-col items-center justify-center ${GRADE_STYLES[analysis.grade.grade]}`}
          >
            <span className="text-lg font-black leading-none">
              {analysis.grade.grade}
            </span>
            <span className="text-[10px] font-mono font-bold">
              {analysis.grade.score}
            </span>
          </div>
        </div>

        {/* 4-Pillar Score Bars */}
        <div className="grid grid-cols-2 gap-2.5 text-[11px]">
          {[
            { label: 'Defense', value: analysis.grade.breakdown.defense, max: 35, bar: 'bg-emerald-400' },
            { label: 'STAB Offense', value: analysis.grade.breakdown.offense, max: 30, bar: 'bg-sky-400' },
            { label: 'Base Stats', value: analysis.grade.breakdown.stats, max: 20, bar: 'bg-indigo-400' },
            { label: 'Role Diversity', value: analysis.grade.breakdown.diversity, max: 15, bar: 'bg-amber-400' },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-2.5"
            >
              <div className="flex justify-between font-semibold text-slate-300 mb-1">
                <span>{item.label}</span>
                <span className="font-mono text-slate-400">
                  {item.value}/{item.max}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${item.bar}`}
                  style={{ width: `${Math.round((item.value / item.max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Role Chips */}
        {team.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] font-semibold">
            <span className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300">
              Avg BST: <strong className="text-white">{analysis.avgBst}</strong>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300">
              Phys: <strong>{analysis.roles.physicalAttackers}</strong>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300">
              Spec: <strong>{analysis.roles.specialAttackers}</strong>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300">
              Tanks: <strong>{analysis.roles.tanks}</strong>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300">
              Fast (100+): <strong>{analysis.roles.speedsters}</strong>
            </span>
          </div>
        )}
      </section>

      {/* 2. Smart Synergy Recommender */}
      {shouldRecommend && (
        <section className="glass rounded-3xl p-5 space-y-3 shadow-xl border-sky-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-sky-400" />
              <h2 className="text-xs font-bold uppercase tracking-widest text-sky-400">
                Smart Synergy Picks
              </h2>
            </div>
            {loadingPool && (
              <Loader2 size={14} className="animate-spin text-sky-400" />
            )}
          </div>

          {analysis.criticalThreats.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3 py-2 text-[11px] text-rose-200">
              <AlertTriangle size={13} className="text-rose-400 shrink-0" />
              <span className="font-semibold">Exposed to:</span>
              {analysis.criticalThreats.slice(0, 4).map((t) => (
                <TypeBadge key={t} type={t} size="xs" />
              ))}
            </div>
          )}

          {recommendations.length > 0 ? (
            <div className="space-y-2">
              {recommendations.map((rec) => (
                <div
                  key={rec.pokemon.id}
                  className="bg-slate-950/60 border border-slate-800 hover:border-sky-500/40 rounded-2xl p-2.5 flex items-center gap-3 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onInspect(rec.pokemon)}
                    className="shrink-0 w-11 h-11 rounded-xl bg-slate-900 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                    title={`Inspect ${rec.pokemon.name}`}
                  >
                    <img
                      src={rec.pokemon.sprites.pixel}
                      alt={rec.pokemon.name}
                      width={44}
                      height={44}
                      loading="lazy"
                      className="w-11 h-11 object-contain"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onInspect(rec.pokemon)}
                        className="text-xs font-bold capitalize text-slate-100 hover:text-sky-300 truncate"
                      >
                        {rec.pokemon.name.replace(/-/g, ' ')}
                      </button>
                      {rec.scoreDelta > 0 && (
                        <span className="text-[10px] font-mono font-bold text-emerald-400">
                          +{rec.scoreDelta} pts
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {rec.reasons.join(' · ')}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => addToTeam(rec.pokemon)}
                    aria-label={`Add recommended ${rec.pokemon.name} to team`}
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition-colors"
                  >
                    <Plus size={12} />
                    <span>Add</span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Analyzing candidate pool for optimal synergy...
            </p>
          )}
        </section>
      )}

      {/* 3. Average Stat Radar */}
      <section className="glass rounded-3xl p-5 space-y-3 shadow-xl">
        <h2 className="text-xs font-bold uppercase tracking-widest text-sky-400">
          Stat Distribution (Avg)
        </h2>
        <div className="h-[220px] w-full bg-slate-950/50 border border-slate-800/80 rounded-2xl p-2">
          {team.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="74%" data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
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
                <Radar
                  name="Team Avg"
                  dataKey="value"
                  stroke="#38bdf8"
                  fill="#38bdf8"
                  fillOpacity={0.45}
                />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs uppercase tracking-widest font-bold text-center px-4">
              Draft Pokémon to visualize team stats
            </div>
          )}
        </div>
      </section>

      {/* 4. Defensive & Offensive Type Matrix */}
      <section className="glass rounded-3xl p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-sky-400">
            Type Matrix
          </h2>
          <div className="inline-flex rounded-xl bg-slate-950/80 p-0.5 border border-slate-800 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setMatrixMode('defense')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors ${
                matrixMode === 'defense'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Shield size={12} />
              <span>Defense</span>
            </button>
            <button
              type="button"
              onClick={() => setMatrixMode('offense')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors ${
                matrixMode === 'offense'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Swords size={12} />
              <span>Offense</span>
            </button>
          </div>
        </div>

        {matrixMode === 'defense' ? (
          <div className="grid grid-cols-3 gap-2">
            {analysis.defensive.map((entry) => {
              const totalWeak = entry.weak + entry.quadWeak;
              const totalRes = entry.resist + entry.quadResist + entry.immune;
              return (
                <div
                  key={entry.type}
                  title={`4x: ${entry.quadWeak}, 2x: ${entry.weak}, 0.5x: ${entry.resist}, 0.25x: ${entry.quadResist}, 0x: ${entry.immune}`}
                  className={`flex flex-col items-center p-2 rounded-xl border transition-colors ${
                    entry.isCriticalThreat
                      ? 'bg-rose-500/15 border-rose-500/45'
                      : entry.netScore > 0
                        ? 'bg-rose-500/5 border-rose-500/20'
                        : entry.netScore < 0
                          ? 'bg-emerald-500/10 border-emerald-500/25'
                          : 'bg-slate-900/50 border-slate-800'
                  }`}
                >
                  <TypeBadge type={entry.type} size="xs" />
                  <div className="mt-1.5 flex items-center gap-1.5 text-[10px] font-mono font-bold">
                    <span className={totalWeak > 0 ? 'text-rose-400' : 'text-slate-600'}>
                      {totalWeak}W
                    </span>
                    <span className="text-slate-700">/</span>
                    <span className={totalRes > 0 ? 'text-emerald-400' : 'text-slate-600'}>
                      {totalRes}R
                    </span>
                  </div>
                  {entry.quadWeak > 0 && (
                    <span className="text-[9px] font-black text-rose-300 mt-0.5">
                      4x!
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {analysis.offensive.map((entry) => (
              <div
                key={entry.type}
                className={`flex flex-col items-center p-2 rounded-xl border ${
                  entry.isBlindSpot
                    ? 'bg-amber-500/10 border-amber-500/35'
                    : entry.superEffectiveCount >= 2
                      ? 'bg-emerald-500/15 border-emerald-500/35'
                      : entry.superEffectiveCount === 1
                        ? 'bg-sky-500/10 border-sky-500/25'
                        : 'bg-slate-900/50 border-slate-800'
                }`}
              >
                <TypeBadge type={entry.type} size="xs" />
                <span
                  className={`mt-1.5 text-[10px] font-mono font-bold ${
                    entry.isBlindSpot
                      ? 'text-amber-300'
                      : entry.superEffectiveCount > 0
                        ? 'text-emerald-300'
                        : 'text-slate-500'
                  }`}
                >
                  {entry.isBlindSpot
                    ? 'Blind spot'
                    : `${entry.superEffectiveCount}x SE`}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
