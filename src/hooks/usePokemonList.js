import { useState, useEffect } from "react";
import axios from "axios";

const POKEMON_CACHE = new Map();

export const usePokemonList = () => {
  const [pokemon, setPokemon] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPokemonDetails = async (results) => {
    const details = await Promise.all(
      results.map(async (p) => {
        if (POKEMON_CACHE.has(p.url)) {
          return POKEMON_CACHE.get(p.url);
        }
        const res = await axios.get(p.url);
        const data = res.data;
        POKEMON_CACHE.set(p.url, data);
        return data;
      }),
    );
    return details;
  };

  useEffect(() => {
    let ignore = false;

    const loadPokemon = async () => {
      try {
        const res = await axios.get(
          "https://pokeapi.co/api/v2/pokemon?limit=1025",
        );
        const details = await fetchPokemonDetails(res.data.results);
        
        if (!ignore) {
          setPokemon(details);
          setLoading(false);
        }
      } catch (error) {
        console.error("Error fetching pokemon:", error);
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadPokemon();

    return () => {
      ignore = true;
    };
  }, []);

  return { pokemon, loading };
};
