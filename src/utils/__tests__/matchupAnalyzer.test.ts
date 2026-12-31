import { describe, expect, it } from 'vitest';
import { analyzeTeamMatchup, evaluatePairMatchup } from '../matchupAnalyzer';
import {
  BLASTOISE,
  CHARIZARD,
  CORVIKNIGHT,
  GARCHOMP,
  GENGAR,
  HEATRAN,
  SWAMPERT,
} from './fixtures';

describe('matchupAnalyzer', () => {
  it('rates a clear type advantage accurately in 1v1 evaluation', () => {
    const cell = evaluatePairMatchup(SWAMPERT, HEATRAN);
    expect(cell.myBestMultiplier).toBe(4); // Ground vs Fire/Steel
    expect(cell.advantage).toBeGreaterThan(1.5);
  });

  it('reports Favorable verdict for a Water/Ground squad vs a Fire-heavy squad', () => {
    const report = analyzeTeamMatchup([BLASTOISE, SWAMPERT], [CHARIZARD, HEATRAN]);
    expect(report.verdict).toBe('Favorable');
    expect(report.overallAdvantage).toBeGreaterThan(12);
    expect(report.myWins).toBeGreaterThan(report.opponentWins);
    expect(report.matrix).toHaveLength(2);
    expect(report.matrix[0]).toHaveLength(2);
    expect(report.radarData).toHaveLength(6);
  });

  it('builds a descending speed ladder across both teams', () => {
    const report = analyzeTeamMatchup([GENGAR, CORVIKNIGHT], [GARCHOMP, HEATRAN]);
    const speeds = report.speedComparison.ladder.map((entry) => entry.speed);
    expect(speeds).toEqual([...speeds].sort((a, b) => b - a));
    expect(report.speedComparison.myFastest?.id).toBe(GENGAR.id);
    expect(report.speedComparison.opponentFastest?.id).toBe(GARCHOMP.id);
  });

  it('handles empty teams gracefully', () => {
    const report = analyzeTeamMatchup([], [CHARIZARD]);
    expect(report.overallAdvantage).toBe(0);
    expect(report.verdict).toBe('Even');
    expect(report.speedComparison.myFastest).toBeNull();
  });
});
