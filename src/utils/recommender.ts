import type {
  Pokemon,
  PokemonType,
  SynergyRecommendation,
} from '../types/pokemon';
import {
  analyzeTeam,
  getStatValue,
  getTypeMultiplier,
} from './typeCalculator';

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Recommends the highest-synergy Pokémon from a candidate pool to complement
 * the current team (closing critical defensive threats, covering offensive blind
 * spots, and balancing stat roles).
 */
export function recommendSynergyPicks(
  team: Pokemon[],
  candidates: Pokemon[],
  limit = 5,
): SynergyRecommendation[] {
  if (team.length >= 6 || candidates.length === 0) return [];

  const existingIds = new Set(team.map((p) => p.id));
  const currentAnalysis = analyzeTeam(team);

  // Track existing type counts to discourage stacking 3+ of the same type
  const existingTypeCounts = new Map<PokemonType, number>();
  for (const member of team) {
    for (const t of member.types) {
      existingTypeCounts.set(t, (existingTypeCounts.get(t) ?? 0) + 1);
    }
  }

  const vulnerableTypes = currentAnalysis.defensive
    .filter((d) => d.isCriticalThreat || d.netScore >= 1.5)
    .map((d) => d.type);
  const blindSpots = new Set(currentAnalysis.offensiveBlindSpots);

  const scored: SynergyRecommendation[] = [];

  for (const candidate of candidates) {
    if (existingIds.has(candidate.id)) continue;

    const nextTeam = [...team, candidate];
    const nextAnalysis = analyzeTeam(nextTeam);
    const scoreDelta = nextAnalysis.grade.score - currentAnalysis.grade.score;

    let synergyScore = scoreDelta * 2.2;
    const reasons: string[] = [];
    const coveredThreats: PokemonType[] = [];

    // 1. Defensive threat mitigation
    for (const threat of vulnerableTypes) {
      const mult = getTypeMultiplier(threat, candidate.types);
      if (mult === 0) {
        synergyScore += 14;
        coveredThreats.push(threat);
      } else if (mult <= 0.5) {
        synergyScore += 9;
        coveredThreats.push(threat);
      } else if (mult >= 2) {
        synergyScore -= 8; // Worsens existing weakness!
      }
    }

    if (coveredThreats.length > 0) {
      const labelList = coveredThreats.slice(0, 2).map(capitalize).join(' & ');
      reasons.push(`Covers ${labelList} weakness`);
    }

    // Penalize introducing brand-new critical threats
    const newCriticalCount = nextAnalysis.criticalThreats.filter(
      (t) => !currentAnalysis.criticalThreats.includes(t),
    ).length;
    synergyScore -= newCriticalCount * 7;

    // 2. Offensive STAB blind spot coverage
    const newlyCoveredOffense: PokemonType[] = [];
    for (const blindType of blindSpots) {
      const hitsSE = candidate.types.some(
        (stab) => getTypeMultiplier(stab, [blindType]) >= 2,
      );
      if (hitsSE) {
        newlyCoveredOffense.push(blindType);
      }
    }
    if (newlyCoveredOffense.length > 0) {
      synergyScore += Math.min(18, newlyCoveredOffense.length * 4.5);
      reasons.push(
        `Hits ${newlyCoveredOffense.slice(0, 2).map(capitalize).join('/')} super-effectively`,
      );
    }

    // 3. Role & Stat complementarity
    const candSpeed = getStatValue(candidate, 'speed');
    const candAtk = getStatValue(candidate, 'attack');
    const candSpa = getStatValue(candidate, 'special-attack');
    const candBulk =
      getStatValue(candidate, 'hp') +
      getStatValue(candidate, 'defense') +
      getStatValue(candidate, 'special-defense');

    if (team.length > 0) {
      if (currentAnalysis.roles.speedsters === 0 && candSpeed >= 100) {
        synergyScore += 9;
        reasons.push(`Adds speed control (${candSpeed} SPE)`);
      } else if (currentAnalysis.roles.tanks === 0 && candBulk >= 270) {
        synergyScore += 8;
        reasons.push('Adds defensive bulk');
      } else if (
        currentAnalysis.roles.specialAttackers === 0 &&
        candSpa >= 105
      ) {
        synergyScore += 7;
        reasons.push(`Adds special firepower (${candSpa} SpA)`);
      } else if (
        currentAnalysis.roles.physicalAttackers === 0 &&
        candAtk >= 105
      ) {
        synergyScore += 7;
        reasons.push(`Adds physical pressure (${candAtk} ATK)`);
      }
    } else if (candidate.bst >= 520) {
      synergyScore += 6;
      reasons.push(`Strong anchor (${candidate.bst} BST)`);
    }

    // 4. Discourage redundant type stacking
    for (const t of candidate.types) {
      const count = existingTypeCounts.get(t) ?? 0;
      if (count >= 2) synergyScore -= 10;
      else if (count === 1) synergyScore -= 2;
    }

    // Small BST tiebreaker
    synergyScore += (candidate.bst - 450) / 40;

    if (reasons.length === 0) {
      reasons.push(
        `Raises team score to ${nextAnalysis.grade.score} (${candidate.bst} BST)`,
      );
    }

    scored.push({
      pokemon: candidate,
      synergyScore: Number(synergyScore.toFixed(1)),
      projectedTeamScore: nextAnalysis.grade.score,
      scoreDelta,
      reasons: reasons.slice(0, 3),
      coveredThreats,
    });
  }

  return scored
    .sort((a, b) => b.synergyScore - a.synergyScore || b.pokemon.bst - a.pokemon.bst)
    .slice(0, limit);
}
