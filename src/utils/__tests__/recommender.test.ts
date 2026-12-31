import { describe, expect, it } from 'vitest';
import { recommendSynergyPicks } from '../recommender';
import {
  BLASTOISE,
  CHARIZARD,
  CORVIKNIGHT,
  GARCHOMP,
  GENGAR,
  HEATRAN,
  SCIZOR,
  SWAMPERT,
  TOGEKISS,
} from './fixtures';

describe('recommendSynergyPicks', () => {
  it('prioritizes Ground-immune or Ground-resistant picks for a Ground-weak squad', () => {
    // Heatran (4x Ground) + Gengar (2x Ground) have a severe Ground threat
    const recs = recommendSynergyPicks(
      [HEATRAN, GENGAR],
      [CORVIKNIGHT, TOGEKISS, BLASTOISE, HEATRAN, GENGAR],
      3,
    );

    expect(recs.length).toBe(3);
    // Neither Heatran nor Gengar should be recommended again
    expect(recs.some((r) => r.pokemon.id === HEATRAN.id)).toBe(false);
    expect(recs.some((r) => r.pokemon.id === GENGAR.id)).toBe(false);

    // Top recommendation should cover the Ground weakness (Corviknight or Togekiss)
    expect([CORVIKNIGHT.id, TOGEKISS.id]).toContain(recs[0].pokemon.id);
    expect(recs[0].coveredThreats).toContain('ground');
    expect(recs[0].reasons.length).toBeGreaterThan(0);
  });

  it('returns empty list when team already has 6 Pokémon', () => {
    const fullTeam = [
      CHARIZARD,
      BLASTOISE,
      GENGAR,
      GARCHOMP,
      SCIZOR,
      TOGEKISS,
    ];
    expect(recommendSynergyPicks(fullTeam, [CORVIKNIGHT, SWAMPERT])).toEqual([]);
  });
});
