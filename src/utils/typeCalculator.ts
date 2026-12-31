import { POKEMON_TYPES, STAT_ORDER, TYPE_CHART } from '../data/constants';
import type {
  DefensiveEntry,
  LetterGrade,
  OffensiveEntry,
  Pokemon,
  PokemonType,
  StatKey,
  TeamAnalysis,
  TeamGrade,
  TeamRoleSummary,
} from '../types/pokemon';

export function getStatValue(pokemon: Pokemon, key: StatKey): number {
  return pokemon.stats.find((s) => s.key === key)?.base ?? 0;
}

/**
 * Exact defensive multiplier when an attackingType hits a Pokémon with defendingTypes.
 * Returns 0, 0.25, 0.5, 1, 2, or 4.
 */
export function getTypeMultiplier(
  attackingType: PokemonType,
  defendingTypes: PokemonType[],
): number {
  const row = TYPE_CHART[attackingType];
  let multiplier = 1;

  for (const defendingType of defendingTypes) {
    const value = row?.[defendingType];
    if (value !== undefined) {
      multiplier *= value;
    }
  }

  return multiplier;
}

export interface IndividualMatchupProfile {
  quadWeak: PokemonType[];
  weak: PokemonType[];
  resist: PokemonType[];
  quadResist: PokemonType[];
  immune: PokemonType[];
}

export function getPokemonDefensiveProfile(
  pokemon: Pokemon,
): IndividualMatchupProfile {
  const profile: IndividualMatchupProfile = {
    quadWeak: [],
    weak: [],
    resist: [],
    quadResist: [],
    immune: [],
  };

  for (const attackingType of POKEMON_TYPES) {
    const mult = getTypeMultiplier(attackingType, pokemon.types);
    if (mult === 0) profile.immune.push(attackingType);
    else if (mult === 0.25) profile.quadResist.push(attackingType);
    else if (mult === 0.5) profile.resist.push(attackingType);
    else if (mult === 2) profile.weak.push(attackingType);
    else if (mult === 4) profile.quadWeak.push(attackingType);
  }

  return profile;
}

export function analyzeTeamDefense(team: Pokemon[]): DefensiveEntry[] {
  return POKEMON_TYPES.map((attackingType) => {
    let quadWeak = 0;
    let weak = 0;
    let neutral = 0;
    let resist = 0;
    let quadResist = 0;
    let immune = 0;

    for (const pokemon of team) {
      const mult = getTypeMultiplier(attackingType, pokemon.types);
      if (mult === 0) immune++;
      else if (mult === 0.25) quadResist++;
      else if (mult === 0.5) resist++;
      else if (mult === 1) neutral++;
      else if (mult === 2) weak++;
      else if (mult === 4) quadWeak++;
    }

    // Weighted net score: positive = vulnerable, negative = resistant
    const netScore = Number(
      (quadWeak * 2 + weak * 1 - resist * 1 - quadResist * 1.5 - immune * 2).toFixed(1),
    );

    const totalWeak = weak + quadWeak;
    const totalResist = resist + quadResist + immune;
    const isCriticalThreat =
      team.length > 0 &&
      ((totalWeak >= 2 && totalResist === 0) ||
        (quadWeak >= 1 && totalResist === 0 && team.length >= 2) ||
        netScore >= 2.5);

    return {
      type: attackingType,
      quadWeak,
      weak,
      neutral,
      resist,
      quadResist,
      immune,
      netScore,
      isCriticalThreat,
    };
  });
}

export function analyzeOffensiveCoverage(team: Pokemon[]): OffensiveEntry[] {
  return POKEMON_TYPES.map((defendingType) => {
    let superEffectiveCount = 0;

    for (const pokemon of team) {
      const canHitSuperEffective = pokemon.types.some((stabType) => {
        const mult = getTypeMultiplier(stabType, [defendingType]);
        return mult >= 2;
      });
      if (canHitSuperEffective) {
        superEffectiveCount++;
      }
    }

    return {
      type: defendingType,
      superEffectiveCount,
      isBlindSpot: team.length > 0 && superEffectiveCount === 0,
    };
  });
}

export function summarizeTeamRoles(team: Pokemon[]): TeamRoleSummary {
  let physicalAttackers = 0;
  let specialAttackers = 0;
  let tanks = 0;
  let speedsters = 0;

  for (const pokemon of team) {
    const hp = getStatValue(pokemon, 'hp');
    const atk = getStatValue(pokemon, 'attack');
    const def = getStatValue(pokemon, 'defense');
    const spa = getStatValue(pokemon, 'special-attack');
    const spd = getStatValue(pokemon, 'special-defense');
    const spe = getStatValue(pokemon, 'speed');

    if (atk >= 95 && atk >= spa - 10) physicalAttackers++;
    if (spa >= 95 && spa >= atk - 10) specialAttackers++;
    if (hp + def + spd >= 265) tanks++;
    if (spe >= 100) speedsters++;
  }

  return { physicalAttackers, specialAttackers, tanks, speedsters };
}

export function computeAverageStats(team: Pokemon[]): {
  avgStats: Record<StatKey, number>;
  avgBst: number;
} {
  const avgStats = Object.fromEntries(
    STAT_ORDER.map(({ key }) => [key, 0]),
  ) as Record<StatKey, number>;

  if (team.length === 0) {
    return { avgStats, avgBst: 0 };
  }

  for (const pokemon of team) {
    for (const stat of pokemon.stats) {
      avgStats[stat.key] += stat.base;
    }
  }

  for (const { key } of STAT_ORDER) {
    avgStats[key] = Math.round(avgStats[key] / team.length);
  }

  const avgBst = Math.round(
    team.reduce((sum, p) => sum + p.bst, 0) / team.length,
  );

  return { avgStats, avgBst };
}

function scoreToLetterGrade(score: number): LetterGrade {
  if (score >= 85) return 'S';
  if (score >= 72) return 'A';
  if (score >= 58) return 'B';
  if (score >= 42) return 'C';
  return 'D';
}

export function calculateTeamGrade(
  team: Pokemon[],
  defensive: DefensiveEntry[],
  offensive: OffensiveEntry[],
  avgBst: number,
  roles: TeamRoleSummary,
): TeamGrade {
  if (team.length === 0) {
    return {
      score: 0,
      grade: 'D',
      breakdown: { defense: 0, offense: 0, stats: 0, diversity: 0 },
      summary: 'Draft at least 1 Pokémon to evaluate team synergy.',
    };
  }

  const sizeFactor = Math.min(1, team.length / 6);

  // 1. Defense (0-35): penalize critical threats & net exposure, reward broad resistance coverage
  const criticalCount = defensive.filter((d) => d.isCriticalThreat).length;
  const exposedTypes = defensive.filter((d) => d.netScore > 0).length;
  const coveredTypes = defensive.filter(
    (d) => d.resist + d.quadResist + d.immune > 0,
  ).length;
  const defenseRaw =
    (coveredTypes / 18) * 22 +
    Math.max(0, 13 - criticalCount * 3.5 - Math.max(0, exposedTypes - 5) * 1.1);
  const defense = Math.round(Math.max(0, Math.min(35, defenseRaw)));

  // 2. Offense (0-30): ratio of 18 types hit super-effectively by STAB
  const coveredOffense = offensive.filter((o) => o.superEffectiveCount > 0).length;
  const offense = Math.round(Math.min(30, (coveredOffense / 16) * 30));

  // 3. Stats (0-20): scaled from avg BST (380 -> ~6, 540+ -> 20)
  const statNorm = Math.max(0, Math.min(1, (avgBst - 320) / 230));
  const stats = Math.round(statNorm * 20);

  // 4. Diversity (0-15): unique types + balanced roles (Phys, Spec, Tank, Speed)
  const uniqueTypes = new Set(team.flatMap((p) => p.types)).size;
  const typeScore = Math.min(7, (uniqueTypes / Math.min(9, team.length * 1.6)) * 7);
  const roleHits =
    (roles.physicalAttackers > 0 ? 2 : 0) +
    (roles.specialAttackers > 0 ? 2 : 0) +
    (roles.tanks > 0 ? 2 : 0) +
    (roles.speedsters > 0 ? 2 : 0);
  const diversity = Math.round(Math.min(15, typeScore + roleHits));

  // Scale slightly if team has fewer than 6 Pokémon so partial teams don't prematurely get S
  const rawTotal = defense + offense + stats + diversity;
  const score = Math.round(rawTotal * (0.55 + 0.45 * sizeFactor));
  const grade = scoreToLetterGrade(score);

  let summary = 'Balanced squad ready for competitive testing.';
  if (team.length < 6) {
    summary = `Draft ${6 - team.length} more Pokémon to unlock full 6-slot synergy potential.`;
  } else if (criticalCount >= 3) {
    summary = `High defensive exposure (${criticalCount} critical weaknesses). Consider a pivot or resistance check.`;
  } else if (coveredOffense < 10) {
    summary = 'Solid core, but STAB offensive coverage leaves several type blind spots.';
  } else if (score >= 85) {
    summary = 'Elite competitive balance across defense, STAB coverage, and stat roles.';
  }

  return {
    score,
    grade,
    breakdown: { defense, offense, stats, diversity },
    summary,
  };
}

export function analyzeTeam(team: Pokemon[]): TeamAnalysis {
  const defensive = analyzeTeamDefense(team);
  const offensive = analyzeOffensiveCoverage(team);
  const criticalThreats = defensive
    .filter((d) => d.isCriticalThreat)
    .sort((a, b) => b.netScore - a.netScore)
    .map((d) => d.type);
  const offensiveBlindSpots = offensive
    .filter((o) => o.isBlindSpot)
    .map((o) => o.type);
  const { avgStats, avgBst } = computeAverageStats(team);
  const roles = summarizeTeamRoles(team);
  const grade = calculateTeamGrade(team, defensive, offensive, avgBst, roles);

  return {
    defensive,
    offensive,
    criticalThreats,
    offensiveBlindSpots,
    avgStats,
    avgBst,
    roles,
    grade,
  };
}
