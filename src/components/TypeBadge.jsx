import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const TYPE_COLORS = {
  normal: 'bg-gray-400',
  fire: 'bg-red-500',
  water: 'bg-blue-500',
  electric: 'bg-yellow-400 text-gray-900',
  grass: 'bg-green-500',
  ice: 'bg-cyan-300 text-gray-900',
  fighting: 'bg-orange-700',
  poison: 'bg-purple-500',
  ground: 'bg-amber-600',
  flying: 'bg-indigo-400',
  psychic: 'bg-pink-500',
  bug: 'bg-lime-500',
  rock: 'bg-stone-500',
  ghost: 'bg-violet-700',
  dragon: 'bg-indigo-700',
  dark: 'bg-zinc-800',
  steel: 'bg-slate-400',
  fairy: 'bg-rose-400',
};

export const TypeBadge = ({ type, className }) => {
  const colorClass = TYPE_COLORS[type.toLowerCase()] || 'bg-gray-400';
  
  return (
    <span className={twMerge(
      'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm',
      colorClass,
      className
    )}>
      {type}
    </span>
  );
};
