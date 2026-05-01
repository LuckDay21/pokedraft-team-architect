import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Check } from 'lucide-react';
import { TypeBadge } from './TypeBadge';
import useTeamStore from '../hooks/useTeamStore';

export const PokemonCard = ({ pokemon }) => {
  const { team, addToTeam } = useTeamStore();
  const isSelected = team.some(p => p.id === pokemon.id);
  const isFull = team.length >= 6;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-4 flex flex-col items-center relative group"
    >
      <div className="absolute top-2 right-2">
        <button
          onClick={() => !isSelected && addToTeam(pokemon)}
          disabled={isSelected || isFull}
          className={`p-2 rounded-full transition-all ${
            isSelected 
              ? 'bg-green-500 text-white' 
              : isFull 
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                : 'bg-blue-500 hover:bg-blue-600 text-white opacity-0 group-hover:opacity-100'
          }`}
        >
          {isSelected ? <Check size={16} /> : <Plus size={16} />}
        </button>
      </div>

      <img
        src={pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default}
        alt={pokemon.name}
        className="w-32 h-32 object-contain drop-shadow-xl group-hover:scale-110 transition-transform duration-300"
      />
      
      <div className="mt-4 text-center">
        <span className="text-gray-400 text-xs font-mono">#{String(pokemon.id).padStart(3, '0')}</span>
        <h3 className="text-lg font-bold capitalize truncate w-full">{pokemon.name}</h3>
        
        <div className="flex gap-2 justify-center mt-2">
          {pokemon.types.map(t => (
            <TypeBadge key={t.type.name} type={t.type.name} />
          ))}
        </div>
      </div>
    </motion.div>
  );
};
