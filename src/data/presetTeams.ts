import type { PresetTeam } from '../types/pokemon';

export const PRESET_TEAMS: PresetTeam[] = [
  {
    id: 'champion-cynthia',
    name: 'Champion Cynthia',
    subtitle: 'Sinnoh League iconic balanced threat squad',
    archetype: 'Balanced Offense',
    difficulty: 'Champion',
    pokemonIds: [442, 407, 468, 448, 350, 445], // Spiritomb, Roserade, Togekiss, Lucario, Milotic, Garchomp
  },
  {
    id: 'rain-core',
    name: 'VGC Rain Core',
    subtitle: 'Water-heavy weather offense backed by Steel & Flying checks',
    archetype: 'Weather Hyper Offense',
    difficulty: 'Competitive',
    pokemonIds: [279, 260, 598, 145, 752, 884], // Pelipper, Swampert, Ferrothorn, Zapdos, Araquanid, Duraludon
  },
  {
    id: 'kanto-legends',
    name: 'Kanto Classics',
    subtitle: 'Gen I fan-favorite core with strong dual-type coverage',
    archetype: 'Bulky Offense',
    difficulty: 'Classic',
    pokemonIds: [6, 9, 94, 143, 149, 130], // Charizard, Blastoise, Gengar, Snorlax, Dragonite, Gyarados
  },
  {
    id: 'paldea-meta',
    name: 'Paldea Threat Squad',
    subtitle: 'Modern Gen IX offensive pressure & Steel-Fairy-Dragon core',
    archetype: 'Modern Meta',
    difficulty: 'Champion',
    pokemonIds: [1000, 983, 987, 998, 977, 937], // Gholdengo, Kingambit, Flutter Mane, Baxcalibur, Dondozo, Ceruledge
  },
];

/**
 * Curated pool of 36 competitively diverse Pokémon across all 18 types and stat roles.
 * Loaded lazily on-demand when the Smart Synergy Recommender needs rich coverage candidates.
 */
export const COMPETITIVE_POOL_IDS: number[] = [
  // Steel / Tank / Pivot
  212, // Scizor (Bug/Steel)
  598, // Ferrothorn (Grass/Steel)
  823, // Corviknight (Flying/Steel)
  1000, // Gholdengo (Steel/Ghost)
  376, // Metagross (Steel/Psychic)
  485, // Heatran (Fire/Steel)
  // Fairy / Support / Special
  468, // Togekiss (Fairy/Flying)
  987, // Flutter Mane (Ghost/Fairy)
  282, // Gardevoir (Psychic/Fairy)
  184, // Azumarill (Water/Fairy)
  700, // Sylveon (Fairy)
  // Ground / Dragon / Physical
  445, // Garchomp (Dragon/Ground)
  472, // Gliscor (Ground/Flying)
  530, // Excadrill (Ground/Steel)
  887, // Dragapult (Dragon/Ghost)
  149, // Dragonite (Dragon/Flying)
  // Water / Ice / Bulky
  130, // Gyarados (Water/Flying)
  260, // Swampert (Water/Ground)
  350, // Milotic (Water)
  748, // Toxapex (Poison/Water)
  461, // Weavile (Dark/Ice)
  473, // Mamoswine (Ice/Ground)
  // Fire / Electric / Fast
  145, // Zapdos (Electric/Flying)
  637, // Volcarona (Bug/Fire)
  727, // Incineroar (Fire/Dark)
  479, // Rotom (Electric/Ghost)
  937, // Ceruledge (Fire/Ghost)
  // Dark / Fighting / Ghost / Grass / Rock / Poison / Normal
  248, // Tyranitar (Rock/Dark)
  983, // Kingambit (Dark/Steel)
  448, // Lucario (Fighting/Steel)
  94, // Gengar (Ghost/Poison)
  3, // Venusaur (Grass/Poison)
  812, // Rillaboom (Grass)
  143, // Snorlax (Normal)
  242, // Blissey (Normal)
  778, // Mimikyu (Ghost/Fairy)
];
