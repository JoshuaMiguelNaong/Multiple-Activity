"use client";

import PokemonItem from "./pokemonItems";
import { Pokemon } from "../service/pokemon-service";

interface PokemonListProps {
  pokemon: Pokemon[];
  currentUserId: string;
  refreshPokemon: () => void;
}

export default function PokemonList({
  pokemon,
  currentUserId,
  refreshPokemon,
}: PokemonListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {pokemon.map((p) => (
        <PokemonItem
          key={p.id}
          pokemon={p}
          currentUserId={currentUserId}
          refreshPokemon={refreshPokemon}
        />
      ))}
    </div>
  );
}
