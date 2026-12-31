import { STAT_ORDER } from '../data/constants';
import type { MatchupCell, MatchupReport, Pokemon } from '../types/pokemon';
import {
  computeAverageStats,
  getStatValue,
  getTypeMultiplier,
} from './typeCalculator';

function bestStabMultiplier(attacker: Pokemon, defender: Pokemon): number {
  let best = 0;
  for (const stabType of attacker.types) {
    const mult = getTypeMultiplier(stabType, defender.types);
    if (mult > best) best = mult;
  }
  return best;
}

/**
 * Evaluates a single 1v1 matchup using STAB type effectiveness plus
 * speed/BST edge when type interactions are symmetric.
 * Positive = favors `mine`, Negative = favors `opponent`.
 */
export function evaluatePairMatchup(
  mine: Pokemon,
  opponent: Pokemon,
): MatchupCell {
  const myBestMultiplier = bestStabMultiplier(mine, opponent);
  const opponentBestMultiplier = bestStabMultiplier(opponent, mine);

  const multScore = (m: number): number => {
    if (m === 0) return -1.5;
    if (m === 0.25) return -1;
    if (m === 0.5) return -0.5;
    if (m === 1) return 0;
    if (m === 2) return 1.5;
    return 2.5; // 4x
  };

  let advantage = multScore(myBestMultiplier) - multScore(opponentBestMultiplier);

  // Speed & BST tiebreakers keep neutral matchups realistic
  const mySpeed = getStatValue(mine, 'speed');
  const oppSpeed = getStatValue(opponent, 'speed');
  if (mySpeed > oppSpeed + 10) advantage += 0.35;
  else if (oppSpeed > mySpeed + 10) advantage -= 0.35;

  if (Math.abs(advantage) < 0.2) {
    if (mine.bst > opponent.bst + 40) advantage += 0.25;
    else if (opponent.bst > mine.bst + 40) advantage -= 0.25;
  }

  return {
    myPokemonId: mine.id,
    opponentPokemonId: opponent.id,
    myBestMultiplier,
    opponentBestMultiplier,
    advantage: Number(advantage.toFixed(2)),
  };
}

export function analyzeTeamMatchup(
  myTeam: Pokemon[],
  opponentTeam: Pokemon[],
): MatchupReport {
  const matrix: MatchupCell[][] = myTeam.map((mine) =>
    opponentTeam.map((opp) => evaluatePairMatchup(mine, opp)),
  );

  let myWins = 0;
  let opponentWins = 0;
  let evenMatches = 0;
  let advantageSum = 0;
  const totalCells = myTeam.length * opponentTeam.length;

  const myWinCounts = new Map<number, number>();
  const oppThreatCounts = new Map<number, number>();

  for (let i = 0; i < matrix.length; i++) {
    for (let j = 0; j < matrix[i].length; j++) {
      const cell = matrix[i][j];
      advantageSum += cell.advantage;
      if (cell.advantage >= 0.6) {
        myWins++;
        myWinCounts.set(cell.myPokemonId, (myWinCounts.get(cell.myPokemonId) ?? 0) + 1);
      } else if (cell.advantage <= -0.6) {
        opponentWins++;
        oppThreatCounts.set(
          cell.opponentPokemonId,
          (oppThreatCounts.get(cell.opponentPokemonId) ?? 0) + 1,
        );
      } else {
        evenMatches++;
      }
    }
  }

  // Normalize overall advantage to -100 .. +100
  const rawMean = totalCells > 0 ? advantageSum / totalCells : 0;
  const overallAdvantage = Math.max(-100, Math.min(100, Math.round(rawMean * 40)));

  const verdict: MatchupReport['verdict'] =
    overallAdvantage >= 12
      ? 'Favorable'
      : overallAdvantage <= -12
        ? 'Unfavorable'
        : 'Even';

  const myStats = computeAverageStats(myTeam);
  const oppStats = computeAverageStats(opponentTeam);

  const radarData = STAT_ORDER.map(({ key, label }) => ({
    subject: label,
    mine: myStats.avgStats[key],
    opponent: oppStats.avgStats[key],
    fullMark: 160,
  }));

  const ladder = [
    ...myTeam.map((pokemon) => ({
      pokemon,
      side: 'mine' as const,
      speed: getStatValue(pokemon, 'speed'),
    })),
    ...opponentTeam.map((pokemon) => ({
      pokemon,
      side: 'opponent' as const,
      speed: getStatValue(pokemon, 'speed'),
    })),
  ].sort((a, b) => b.speed - a.speed);

  const myFastest =
    myTeam.length > 0
      ? [...myTeam].sort(
          (a, b) => getStatValue(b, 'speed') - getStatValue(a, 'speed'),
        )[0]
      : null;

  const opponentFastest =
    opponentTeam.length > 0
      ? [...opponentTeam].sort(
          (a, b) => getStatValue(b, 'speed') - getStatValue(a, 'speed'),
        )[0]
      : null;

  const keyThreatsFromOpponent = opponentTeam
    .map((pokemon) => ({
      pokemon,
      threatenedCount: oppThreatCounts.get(pokemon.id) ?? 0,
    }))
    .filter((entry) => entry.threatenedCount > 0)
    .sort((a, b) => b.threatenedCount - a.threatenedCount)
    .slice(0, 3);

  const myMvps = myTeam
    .map((pokemon) => ({
      pokemon,
      favorableCount: myWinCounts.get(pokemon.id) ?? 0,
    }))
    .filter((entry) => entry.favorableCount > 0)
    .sort((a, b) => b.favorableCount - a.favorableCount)
    .slice(0, 3);

  return {
    overallAdvantage,
    verdict,
    myWins,
    opponentWins,
    evenMatches,
    matrix,
    speedComparison: {
      myAvgSpeed: myStats.avgStats.speed,
      opponentAvgSpeed: oppStats.avgStats.speed,
      myFastest,
      opponentFastest,
      ladder,
    },
    radarData,
    keyThreatsFromOpponent,
    myMvps,
  };
}
