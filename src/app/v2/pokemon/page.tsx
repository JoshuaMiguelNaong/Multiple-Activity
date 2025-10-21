"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabaseClient";
import { Pokemon, getPokemon, uploadPokemon } from "./service/pokemon-service";
import PokemonList from "./components/pokemonList";

export default function PokemonPage() {
  const [user, setUser] = useState<import("@supabase/supabase-js").User | null>(
    null
  );
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<"name" | "created_at">(
    "created_at"
  );
  const [sortAsc, setSortAsc] = useState(false);
  const [fileUploading, setFileUploading] = useState(false);
  const [newPokemonName, setNewPokemonName] = useState("");
  const router = useRouter();

  // Fetch user
  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) router.push("/login");
      else setUser(user);
    };
    fetchUser();
  }, [router]);

  // Load Pokemon
  const loadPokemon = useCallback(async () => {
    if (!user) return;
    try {
      const data = await getPokemon(user.id);

      // Sort
      data.sort((a, b) => {
        const aVal = a[sortField] || "";
        const bVal = b[sortField] || "";
        if (aVal < bVal) return sortAsc ? -1 : 1;
        if (aVal > bVal) return sortAsc ? 1 : -1;
        return 0;
      });

      setPokemon(data);
    } catch (err) {
      console.error("Failed to load Pokemon:", err);
    }
  }, [user, sortField, sortAsc]);

  useEffect(() => {
    loadPokemon();
  }, [loadPokemon]);

  // Handle Upload
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length || !user || !newPokemonName) return;

    setFileUploading(true);
    try {
      await uploadPokemon(e.target.files[0], newPokemonName, user.id);
      setNewPokemonName("");
      loadPokemon();
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setFileUploading(false);
      e.target.value = "";
    }
  };

  if (!user) return <p>Loading...</p>;

  return (
    <div className="p-10 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Pokemon Review App</h1>

      {/* Upload Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <input
          type="text"
          value={newPokemonName}
          onChange={(e) => setNewPokemonName(e.target.value)}
          placeholder="Pokemon name"
          className="border p-2 rounded"
        />
        <label className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded cursor-pointer">
          + Add Pokemon
          <input
            type="file"
            onChange={handleUpload}
            className="hidden"
            disabled={fileUploading || !newPokemonName}
          />
        </label>
        {fileUploading && <span>Uploading...</span>}

        {/* Search */}
        <input
          type="text"
          placeholder="Search Pokemon..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded"
        />

        {/* Sort */}
        <select
          value={sortField}
          onChange={(e) =>
            setSortField(e.target.value as "name" | "created_at")
          }
          className="border p-2 rounded"
        >
          <option value="name">Sort by Name</option>
          <option value="created_at">Sort by Upload Date</option>
        </select>

        <button
          onClick={() => setSortAsc(!sortAsc)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          {sortAsc ? "Asc" : "Desc"}
        </button>
      </div>

      {/* Pokemon List */}
      <PokemonList
        pokemon={pokemon.filter((p) =>
          p.name.toLowerCase().includes(search.toLowerCase())
        )}
        currentUserId={user.id}
        refreshPokemon={loadPokemon}
      />
    </div>
  );
}
