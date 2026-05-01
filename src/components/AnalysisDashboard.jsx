import React, { useMemo } from 'react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer 
} from 'recharts';
import { calculateTeamWeaknesses } from '../utils/typeCalculator';
import { TypeBadge } from './TypeBadge';

export const AnalysisDashboard = ({ team }) => {
  const statsData = useMemo(() => {
    if (team.length === 0) return [];
    
    const stats = [
      { name: 'HP', full: 255 },
      { name: 'Attack', full: 255 },
      { name: 'Defense', full: 255 },
      { name: 'Sp. Atk', full: 255 },
      { name: 'Sp. Def', full: 255 },
      { name: 'Speed', full: 255 },
    ];

    const totals = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    
    team.forEach(p => {
      p.stats.forEach((s, i) => {
        totals[i] += s.base_stat;
      });
    });

    return stats.map((s, i) => ({
      subject: s.name,
      A: totals[i] / team.length,
      fullMark: 255,
    }));
  }, [team]);

  const weaknesses = useMemo(() => calculateTeamWeaknesses(team), [team]);

  return (
    <div className="space-y-8 min-h-[500px]">
      <section>
        <h3 className="text-sm font-bold uppercase tracking-widest text-blue-400 mb-4">Stat Distribution (Avg)</h3>
        <div className="h-[250px] w-full glass-card rounded-2xl p-4">
          {team.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={statsData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Radar
                  name="Team Avg"
                  dataKey="A"
                  stroke="#38bdf8"
                  fill="#38bdf8"
                  fillOpacity={0.6}
                />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs uppercase tracking-widest font-bold">
              Add Pokémon to see stats
            </div>
          )}
        </div>
      </section>

      <section>
        <h3 className="text-sm font-bold uppercase tracking-widest text-blue-400 mb-4">Type Weakness Analysis</h3>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(weaknesses).map(([type, score]) => (
            <div 
              key={type} 
              className={`flex flex-col items-center p-2 rounded-xl transition-all border ${
                score > 0 ? 'bg-red-500/10 border-red-500/20' : 
                score < 0 ? 'bg-green-500/10 border-green-500/20' : 
                'bg-slate-800/30 border-slate-700/30'
              }`}
            >
              <TypeBadge type={type} className="scale-75" />
              <span className={`text-[10px] font-black mt-1 ${
                score > 0 ? 'text-red-400' : 
                score < 0 ? 'text-green-400' : 
                'text-slate-500'
              }`}>
                {score > 0 ? `+${score}` : score === 0 ? '±0' : score}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
