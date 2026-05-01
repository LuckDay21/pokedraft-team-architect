import { create } from 'zustand';

const useTeamStore = create((set) => ({
  team: [],
  addToTeam: (pokemon) => set((state) => {
    if (state.team.length >= 6) return state;
    if (state.team.find(p => p.id === pokemon.id)) return state;
    return { team: [...state.team, pokemon] };
  }),
  removeFromTeam: (pokemonId) => set((state) => ({
    team: state.team.filter(p => p.id !== pokemonId)
  })),
  clearTeam: () => set({ team: [] }),
}));

export default useTeamStore;
