import { describe, expect, it } from 'vitest';
import {
  decodeTeamFromSearch,
  encodeTeamToQuery,
  formatShowdownExport,
} from '../teamCodec';
import { CHARIZARD, GENGAR } from './fixtures';

describe('teamCodec', () => {
  it('encodes and decodes valid team IDs and team names cleanly', () => {
    const query = encodeTeamToQuery([6, 94, 445], 'Sinnoh Core');
    expect(query).toContain('team=6%2C94%2C445');
    const decoded = decodeTeamFromSearch(query);
    expect(decoded.ids).toEqual([6, 94, 445]);
    expect(decoded.name).toBe('Sinnoh Core');
  });

  it('deduplicates IDs, drops invalid entries, and caps at 6 Pokémon', () => {
    const decoded = decodeTeamFromSearch(
      '?team=6,6,-1,9999,abc,9,94,149,212,445,823,1000',
    );
    expect(decoded.ids).toEqual([6, 9, 94, 149, 212, 445]);
  });

  it('formats a valid Pokémon Showdown paste', () => {
    const output = formatShowdownExport([CHARIZARD, GENGAR], 'Kanto Duo');
    expect(output).toContain('=== Kanto Duo (PokéDraft Export) ===');
    expect(output).toContain('Charizard\nAbility: Blaze');
    expect(output).toContain('Gengar\nAbility: Cursed Body');
  });
});
