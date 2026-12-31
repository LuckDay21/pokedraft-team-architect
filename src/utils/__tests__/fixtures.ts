import type { Pokemon, PokemonType } from '../../types/pokemon';

export function makePokemon(overrides: {
  id: number;
  name: string;
  types: PokemonType[];
  stats: [number, number, number, number, number, number]; // HP, ATK, DEF, SPA, SPD, SPE
  ability?: string;
}): Pokemon {
  const [hp, atk, def, spa, spd, spe] = overrides.stats;
  return {
    id: overrides.id,
    name: overrides.name,
    types: overrides.types,
    stats: [
      { key: 'hp', label: 'HP', base: hp },
      { key: 'attack', label: 'Attack', base: atk },
      { key: 'defense', label: 'Defense', base: def },
      { key: 'special-attack', label: 'Sp. Atk', base: spa },
      { key: 'special-defense', label: 'Sp. Def', base: spd },
      { key: 'speed', label: 'Speed', base: spe },
    ],
    bst: hp + atk + def + spa + spd + spe,
    abilities: [{ name: overrides.ability ?? 'pressure', isHidden: false }],
    height: 15,
    weight: 600,
    sprites: {
      artwork: `https://example.com/art/${overrides.id}.png`,
      pixel: `https://example.com/pixel/${overrides.id}.png`,
      shinyArtwork: `https://example.com/shiny/${overrides.id}.png`,
    },
  };
}

export const CHARIZARD = makePokemon({
  id: 6,
  name: 'charizard',
  types: ['fire', 'flying'],
  stats: [78, 84, 78, 109, 85, 100],
  ability: 'blaze',
});

export const BLASTOISE = makePokemon({
  id: 9,
  name: 'blastoise',
  types: ['water'],
  stats: [79, 83, 100, 85, 105, 78],
  ability: 'torrent',
});

export const GENGAR = makePokemon({
  id: 94,
  name: 'gengar',
  types: ['ghost', 'poison'],
  stats: [60, 65, 60, 130, 75, 110],
  ability: 'cursed-body',
});

export const GARCHOMP = makePokemon({
  id: 445,
  name: 'garchomp',
  types: ['dragon', 'ground'],
  stats: [108, 130, 95, 80, 85, 102],
  ability: 'rough-skin',
});

export const SCIZOR = makePokemon({
  id: 212,
  name: 'scizor',
  types: ['bug', 'steel'],
  stats: [70, 130, 100, 55, 80, 65],
  ability: 'technician',
});

export const CORVIKNIGHT = makePokemon({
  id: 823,
  name: 'corviknight',
  types: ['flying', 'steel'],
  stats: [98, 87, 105, 53, 85, 67],
  ability: 'mirror-armor',
});

export const HEATRAN = makePokemon({
  id: 485,
  name: 'heatran',
  types: ['fire', 'steel'],
  stats: [91, 90, 106, 130, 106, 77],
  ability: 'flash-fire',
});

export const SWAMPERT = makePokemon({
  id: 260,
  name: 'swampert',
  types: ['water', 'ground'],
  stats: [100, 110, 90, 85, 90, 60],
  ability: 'torrent',
});

export const TOGEKISS = makePokemon({
  id: 468,
  name: 'togekiss',
  types: ['fairy', 'flying'],
  stats: [85, 50, 95, 120, 115, 80],
  ability: 'serene-grace',
});
