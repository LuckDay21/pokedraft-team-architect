import { describe, expect, it } from 'vitest';
import {
  analyzeOffensiveCoverage,
  analyzeTeam,
  analyzeTeamDefense,
  getPokemonDefensiveProfile,
  getTypeMultiplier,
} from '../typeCalculator';
import {
  BLASTOISE,
  CHARIZARD,
  CORVIKNIGHT,
  GARCHOMP,
  GENGAR,
  HEATRAN,
  SCIZOR,
  TOGEKISS,
} from './fixtures';

describe('typeCalculator', () => {
  it('computes exact dual-type multipliers including 4x, 0.25x, and 0x immunities', () => {
    expect(getTypeMultiplier('rock', CHARIZARD.types)).toBe(4);
    expect(getTypeMultiplier('ground', CHARIZARD.types)).toBe(0);
    expect(getTypeMultiplier('ice', GARCHOMP.types)).toBe(4);
    expect(getTypeMultiplier('electric', GARCHOMP.types)).toBe(0);
    expect(getTypeMultiplier('grass', SCIZOR.types)).toBe(0.25);
    expect(getTypeMultiplier('normal', GENGAR.types)).toBe(0);
    expect(getTypeMultiplier('dragon', TOGEKISS.types)).toBe(0);
  });

  it('builds an individual defensive profile accurately', () => {
    const profile = getPokemonDefensiveProfile(SCIZOR);
    expect(profile.quadWeak).toEqual(['fire']);
    expect(profile.weak).toEqual([]);
    expect(profile.immune).toEqual(['poison']);
    expect(profile.quadResist).toEqual(['grass']);
  });

  it('flags critical threats when multiple members share an uncovered weakness', () => {
    const defense = analyzeTeamDefense([HEATRAN, SCIZOR, GENGAR]);
    const ground = defense.find((d) => d.type === 'ground');
    expect(ground).toBeDefined();
    expect(ground?.quadWeak).toBe(1); // Heatran 4x weak to Ground
    expect(ground?.weak).toBe(1); // Gengar 2x weak to Ground
    expect(ground?.isCriticalThreat).toBe(true);
  });

  it('calculates STAB offensive coverage and blind spots', () => {
    const offense = analyzeOffensiveCoverage([BLASTOISE]);
    const fire = offense.find((o) => o.type === 'fire');
    const water = offense.find((o) => o.type === 'water');
    expect(fire?.superEffectiveCount).toBe(1);
    expect(fire?.isBlindSpot).toBe(false);
    expect(water?.superEffectiveCount).toBe(0);
    expect(water?.isBlindSpot).toBe(true);
  });

  it('handles empty teams safely without NaN and scores well-rounded 6-mon teams high', () => {
    const empty = analyzeTeam([]);
    expect(empty.grade.score).toBe(0);
    expect(empty.avgBst).toBe(0);
    expect(empty.criticalThreats).toEqual([]);

    const balanced = analyzeTeam([
      CHARIZARD,
      BLASTOISE,
      GARCHOMP,
      CORVIKNIGHT,
      GENGAR,
      TOGEKISS,
    ]);
    expect(balanced.grade.score).toBeGreaterThanOrEqual(72);
    expect(['S', 'A']).toContain(balanced.grade.grade);
    expect(balanced.roles.speedsters).toBeGreaterThanOrEqual(2);
    expect(balanced.roles.tanks).toBeGreaterThanOrEqual(1);
  });
});
