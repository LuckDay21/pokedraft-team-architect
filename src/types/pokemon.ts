export type PokemonType =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export type StatKey =
  | 'hp'
  | 'attack'
  | 'defense'
  | 'special-attack'
  | 'special-defense'
  | 'speed';

export interface PokemonStat {
  key: StatKey;
  label: string;
  base: number;
}

export interface PokemonAbility {
  name: string;
  isHidden: boolean;
}

export interface PokemonSprites {
  artwork: string;
  pixel: string;
  shinyArtwork: string;
}

export interface Pokemon {
  id: number;
  name: string;
  types: PokemonType[];
  stats: PokemonStat[];
  bst: number;
  abilities: PokemonAbility[];
  height: number; // decimeters
  weight: number; // hectograms
  sprites: PokemonSprites;
}

export interface PokemonIndexEntry {
  id: number;
  name: string;
}

export type GenerationId = 'all' | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type SortOption = 'id-asc' | 'id-desc' | 'name-asc' | 'bst-desc';

export interface SavedTeam {
  id: string;
  name: string;
  pokemonIds: number[];
  updatedAt: number;
}

export interface DefensiveEntry {
  type: PokemonType;
  quadWeak: number;
  weak: number;
  neutral: number;
  resist: number;
  quadResist: number;
  immune: number;
  /** Weighted net score: positive = vulnerable, negative = resistant */
  netScore: number;
  /** True if 2+ members are weak with 0 resistances/immunities, or netScore >= 2.5 */
  isCriticalThreat: boolean;
}

export interface OffensiveEntry {
  type: PokemonType;
  /** Number of team members whose STAB type hits this defending type super-effectively */
  superEffectiveCount: number;
  /** True if no member hits this type super-effectively via STAB */
  isBlindSpot: boolean;
}

export interface TeamRoleSummary {
  physicalAttackers: number;
  specialAttackers: number;
  tanks: number;
  speedsters: number;
}

export type LetterGrade = 'S' | 'A' | 'B' | 'C' | 'D';

export interface TeamGrade {
  score: number;
  grade: LetterGrade;
  breakdown: {
    defense: number;
    offense: number;
    stats: number;
    diversity: number;
  };
  summary: string;
}

export interface TeamAnalysis {
  defensive: DefensiveEntry[];
  offensive: OffensiveEntry[];
  criticalThreats: PokemonType[];
  offensiveBlindSpots: PokemonType[];
  avgStats: Record<StatKey, number>;
  avgBst: number;
  roles: TeamRoleSummary;
  grade: TeamGrade;
}

export interface SynergyRecommendation {
  pokemon: Pokemon;
  synergyScore: number;
  projectedTeamScore: number;
  scoreDelta: number;
  reasons: string[];
  coveredThreats: PokemonType[];
}

export interface MatchupCell {
  myPokemonId: number;
  opponentPokemonId: number;
  myBestMultiplier: number;
  opponentBestMultiplier: number;
  /** Positive favors myPokemon, negative favors opponentPokemon */
  advantage: number;
}

export interface MatchupReport {
  overallAdvantage: number; // -100 to +100
  verdict: 'Favorable' | 'Even' | 'Unfavorable';
  myWins: number;
  opponentWins: number;
  evenMatches: number;
  matrix: MatchupCell[][];
  speedComparison: {
    myAvgSpeed: number;
    opponentAvgSpeed: number;
    myFastest: Pokemon | null;
    opponentFastest: Pokemon | null;
    ladder: Array<{ pokemon: Pokemon; side: 'mine' | 'opponent'; speed: number }>;
  };
  radarData: Array<{
    subject: string;
    mine: number;
    opponent: number;
    fullMark: number;
  }>;
  keyThreatsFromOpponent: Array<{ pokemon: Pokemon; threatenedCount: number }>;
  myMvps: Array<{ pokemon: Pokemon; favorableCount: number }>;
}

export interface PresetTeam {
  id: string;
  name: string;
  subtitle: string;
  archetype: string;
  difficulty: 'Classic' | 'Competitive' | 'Champion';
  pokemonIds: number[];
}
