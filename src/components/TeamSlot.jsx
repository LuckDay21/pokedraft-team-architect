import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy } from 'lucide-react';
import { TypeBadge } from './TypeBadge';
import useTeamStore from '../hooks/useTeamStore';

export const TeamSlot = ({ pokemon, index }) => {
  const { removeFromTeam } = useTeamStore();

  return (
    <div className="relative aspect-square rounded-2xl border-2 border-dashed border-slate-700/50 flex items-center justify-center overflow-hidden bg-slate-900/30">
      <AnimatePresence mode="wait">
        {pokemon ? (
          <motion.div
            key={`filled-${pokemon.id}`}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="w-full h-full p-2 flex flex-col items-center justify-center relative group"
          >
            <button
              onClick={() => removeFromTeam(pokemon.id)}
              className="absolute top-1 right-1 p-1 bg-red-500/80 hover:bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity z-20"
            >
              <X size={10} />
            </button>
            
            <img
              src={pokemon.sprites.front_default}
              alt={pokemon.name}
              className="w-16 h-16 object-contain drop-shadow-lg"
            />
            
            <div className="text-center">
              <p className="text-[8px] font-black uppercase tracking-tighter truncate max-w-[60px] text-slate-400">{pokemon.name}</p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`empty-${index}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center text-slate-700"
          >
            <Trophy size={16} className="opacity-10" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
