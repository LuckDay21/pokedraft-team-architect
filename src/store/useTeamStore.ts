import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MAX_TEAM_SIZE } from '../data/constants';
import type { Pokemon, SavedTeam } from '../types/pokemon';

interface TeamStoreState {
  teamName: string;
  team: Pokemon[];
  savedTeams: SavedTeam[];
  setTeamName: (name: string) => void;
  addToTeam: (pokemon: Pokemon) => void;
  removeFromTeam: (pokemonId: number) => void;
  moveSlot: (fromIndex: number, toIndex: number) => void;
  setTeam: (pokemonList: Pokemon[], name?: string) => void;
  clearTeam: () => void;
  saveCurrentTeam: (customName?: string) => SavedTeam | null;
  deleteSavedTeam: (id: string) => void;
}

const useTeamStore = create<TeamStoreState>()(
  persist(
    (set, get) => ({
      teamName: 'My Draft Squad',
      team: [],
      savedTeams: [],

      setTeamName: (name) => set({ teamName: name.slice(0, 40) }),

      addToTeam: (pokemon) =>
        set((state) => {
          if (state.team.length >= MAX_TEAM_SIZE) return state;
          if (state.team.some((p) => p.id === pokemon.id)) return state;
          return { team: [...state.team, pokemon] };
        }),

      removeFromTeam: (pokemonId) =>
        set((state) => ({
          team: state.team.filter((p) => p.id !== pokemonId),
        })),

      moveSlot: (fromIndex, toIndex) =>
        set((state) => {
          if (
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= state.team.length ||
            toIndex >= state.team.length ||
            fromIndex === toIndex
          ) {
            return state;
          }
          const next = [...state.team];
          const [moved] = next.splice(fromIndex, 1);
          next.splice(toIndex, 0, moved);
          return { team: next };
        }),

      setTeam: (pokemonList, name) =>
        set((state) => ({
          team: pokemonList.slice(0, MAX_TEAM_SIZE),
          teamName: name ? name.slice(0, 40) : state.teamName,
        })),

      clearTeam: () => set({ team: [] }),

      saveCurrentTeam: (customName) => {
        const state = get();
        if (state.team.length === 0) return null;

        const cleanName =
          (customName ?? state.teamName).trim().slice(0, 40) || 'Untitled Squad';
        const pokemonIds = state.team.map((p) => p.id);
        const now = Date.now();

        const existingIndex = state.savedTeams.findIndex(
          (t) => t.name.toLowerCase() === cleanName.toLowerCase(),
        );

        const entry: SavedTeam =
          existingIndex >= 0
            ? {
                ...state.savedTeams[existingIndex],
                name: cleanName,
                pokemonIds,
                updatedAt: now,
              }
            : {
                id: `team-${now}-${Math.random().toString(36).slice(2, 7)}`,
                name: cleanName,
                pokemonIds,
                updatedAt: now,
              };

        const nextSaved =
          existingIndex >= 0
            ? state.savedTeams.map((t, idx) => (idx === existingIndex ? entry : t))
            : [entry, ...state.savedTeams];

        set({ teamName: cleanName, savedTeams: nextSaved.slice(0, 20) });
        return entry;
      },

      deleteSavedTeam: (id) =>
        set((state) => ({
          savedTeams: state.savedTeams.filter((t) => t.id !== id),
        })),
    }),
    {
      name: 'pokedraft:team-store:v1',
      partialize: (state) => ({
        teamName: state.teamName,
        team: state.team,
        savedTeams: state.savedTeams,
      }),
    },
  ),
);

export default useTeamStore;
