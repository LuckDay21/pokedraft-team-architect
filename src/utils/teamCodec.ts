import { MAX_POKEMON_ID, MAX_TEAM_SIZE } from '../data/constants';
import type { Pokemon } from '../types/pokemon';

export interface DecodedTeamQuery {
  ids: number[];
  name: string | null;
}

export function encodeTeamToQuery(ids: number[], name?: string): string {
  const validIds = Array.from(
    new Set(
      ids.filter(
        (id) => Number.isInteger(id) && id >= 1 && id <= MAX_POKEMON_ID,
      ),
    ),
  ).slice(0, MAX_TEAM_SIZE);

  if (validIds.length === 0) return '';

  const params = new URLSearchParams();
  params.set('team', validIds.join(','));
  const cleanName = name?.trim().slice(0, 40);
  if (cleanName) {
    params.set('name', cleanName);
  }
  return `?${params.toString()}`;
}

export function decodeTeamFromSearch(search: string): DecodedTeamQuery {
  const params = new URLSearchParams(search);
  const rawTeam = params.get('team');
  if (!rawTeam) {
    return { ids: [], name: null };
  }

  const seen = new Set<number>();
  const ids: number[] = [];

  for (const part of rawTeam.split(',')) {
    const num = Number(part.trim());
    if (
      Number.isInteger(num) &&
      num >= 1 &&
      num <= MAX_POKEMON_ID &&
      !seen.has(num)
    ) {
      seen.add(num);
      ids.push(num);
      if (ids.length >= MAX_TEAM_SIZE) break;
    }
  }

  const rawName = params.get('name')?.trim().slice(0, 40) || null;
  return { ids, name: rawName };
}

function formatName(slug: string): string {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Generates a Pokémon Showdown-compatible team paste for easy import into Showdown Teambuilder.
 */
export function formatShowdownExport(team: Pokemon[], teamName?: string): string {
  if (team.length === 0) return '';

  const header = teamName?.trim()
    ? `=== ${teamName.trim()} (PokéDraft Export) ===\n\n`
    : '';

  const blocks = team.map((pokemon) => {
    const primaryAbility =
      pokemon.abilities.find((a) => !a.isHidden)?.name ??
      pokemon.abilities[0]?.name ??
      'Pressure';
    return [
      formatName(pokemon.name),
      `Ability: ${formatName(primaryAbility)}`,
      'Level: 50',
      `Tera Type: ${formatName(pokemon.types[0] ?? 'normal')}`,
      '- Protect',
    ].join('\n');
  });

  return `${header}${blocks.join('\n\n')}`;
}
