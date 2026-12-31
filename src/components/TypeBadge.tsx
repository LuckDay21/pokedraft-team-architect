import { twMerge } from 'tailwind-merge';
import { TYPE_COLORS } from '../data/constants';
import type { PokemonType } from '../types/pokemon';

interface TypeBadgeProps {
  type: PokemonType;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<TypeBadgeProps['size']>, string> = {
  xs: 'px-1.5 py-0.5 text-[9px] tracking-wide',
  sm: 'px-2 py-0.5 text-[10px] tracking-wider',
  md: 'px-2.5 py-1 text-xs tracking-wider',
};

export function TypeBadge({ type, size = 'sm', className }: TypeBadgeProps) {
  const style = TYPE_COLORS[type] ?? TYPE_COLORS.normal;

  return (
    <span
      className={twMerge(
        'inline-flex items-center justify-center rounded-full font-bold uppercase shadow-sm select-none',
        SIZE_CLASSES[size],
        style.badge,
        className,
      )}
    >
      {type}
    </span>
  );
}
