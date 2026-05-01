import { TYPE_CHART } from '../data/constants';

export const calculateTeamWeaknesses = (team) => {
  const result = {};
  const types = [
    'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting',
    'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost',
    'dragon', 'dark', 'steel', 'fairy'
  ];

  types.forEach(type => {
    result[type] = 0;
  });

  team.forEach(pokemon => {
    const pokeTypes = pokemon.types.map(t => t.type.name);
    
    types.forEach(attackingType => {
      let multiplier = 1;
      
      pokeTypes.forEach(defendingType => {
        const row = TYPE_CHART[attackingType];
        if (row && row[defendingType] !== undefined) {
          multiplier *= row[defendingType];
        }
      });
      
      if (multiplier > 1) result[attackingType]++;
      if (multiplier < 1) result[attackingType]--;
    });
  });

  return result;
};
