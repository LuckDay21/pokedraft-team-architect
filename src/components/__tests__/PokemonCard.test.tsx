import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import useTeamStore from '../../store/useTeamStore';
import { CHARIZARD } from '../../utils/__tests__/fixtures';
import { PokemonCard } from '../PokemonCard';

describe('PokemonCard', () => {
  beforeEach(() => {
    useTeamStore.setState({ team: [], teamName: 'My Draft Squad', savedTeams: [] });
  });

  it('drafts and removes a Pokémon via the accessible button', () => {
    const onInspect = vi.fn();
    render(<PokemonCard pokemon={CHARIZARD} onInspect={onInspect} />);

    expect(screen.getByText('charizard')).toBeInTheDocument();
    expect(screen.getByText('534')).toBeInTheDocument();

    const draftBtn = screen.getByRole('button', { name: /add charizard to team/i });
    fireEvent.click(draftBtn);
    expect(useTeamStore.getState().team).toHaveLength(1);

    const removeBtn = screen.getByRole('button', {
      name: /remove charizard from team/i,
    });
    fireEvent.click(removeBtn);
    expect(useTeamStore.getState().team).toHaveLength(0);
  });

  it('calls onInspect when clicking the inspect button', () => {
    const onInspect = vi.fn();
    render(<PokemonCard pokemon={CHARIZARD} onInspect={onInspect} />);

    fireEvent.click(
      screen.getByRole('button', { name: /inspect charizard details/i }),
    );
    expect(onInspect).toHaveBeenCalledWith(CHARIZARD);
  });
});
