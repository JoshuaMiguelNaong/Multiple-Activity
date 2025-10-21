"use client";

import { useState } from "react";
import Image from "next/image";
import { Pokemon } from "../service/pokemon-service";
import { Edit } from "lucide-react";
import { Trash } from "lucide-react";

import {
  addPokemonReview,
  deletePokemonReview,
} from "../service/pokemon-reviews";
import { deletePokemon, updatePokemonName } from "../service/pokemon-service";

interface PokemonItemProps {
  pokemon: Pokemon;
  currentUserId: string;
  refreshPokemon: () => void;
}

export default function PokemonItem({
  pokemon,
  currentUserId,
  refreshPokemon,
}: PokemonItemProps) {
  const [newComment, setNewComment] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  // Edit name states
  const [editingName, setEditingName] = useState(false);
  const [pokemonName, setPokemonName] = useState(pokemon.name);
  const [savingName, setSavingName] = useState(false);

  const handleSaveName = async () => {
    if (!pokemonName.trim()) return;
    setSavingName(true);
    try {
      await updatePokemonName(pokemon.id, pokemonName);
      setEditingName(false);
      refreshPokemon();
    } catch (err) {
      console.error("Rename Pokemon failed:", err);
    } finally {
      setSavingName(false);
    }
  };

  // Add Review
  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment) return;
    setSubmitting(true);
    try {
      await addPokemonReview(pokemon.id, newComment, newRating, currentUserId);
      setNewComment("");
      setNewRating(5);
      refreshPokemon();
    } catch (err) {
      console.error("Add review failed:", err);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Review
  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deletePokemonReview(reviewId);
      refreshPokemon();
    } catch (err) {
      console.error("Delete review failed:", err);
    }
  };

  // Delete Pokemon
  const handleDeletePokemon = async (id: string, url: string) => {
    try {
      const filePath = url.split("/storage/v1/object/public/pokemon/")[1];
      if (!filePath) throw new Error("Invalid file URL");
      await deletePokemon(filePath, id);
      refreshPokemon();
    } catch (err) {
      console.error("Delete Pokemon failed:", err);
    }
  };

  return (
    <div className="border p-3 rounded flex flex-col items-center">
      <div className="w-[150px] h-[150px] relative mb-2">
        <Image
          src={pokemon.image_url}
          alt={pokemon.name || "Pokemon"}
          fill
          className="object-cover rounded"
          unoptimized
        />
      </div>

      {/* Name + Buttons */}
      <div className="flex items-center justify-between w-full mb-3 max-w-[220px]">
        {/* Center: Name / Editable input */}
        <div className="flex-1 flex justify-center">
          {editingName ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={pokemonName}
                onChange={(e) => setPokemonName(e.target.value)}
                className="border p-1 rounded min-w-[100px]"
                disabled={savingName}
              />
              <button
                onClick={handleSaveName}
                className="bg-blue-500 text-white px-3 py-1 rounded"
                disabled={savingName}
              >
                Save
              </button>
              <button
                onClick={() => {
                  setEditingName(false);
                  setPokemonName(pokemon.name);
                }}
                className="bg-gray-300 px-3 py-1 rounded"
              >
                Cancel
              </button>
            </div>
          ) : (
            <p className="font-bold text-lg truncate">{pokemon.name}</p>
          )}
        </div>

        {/* Right: Edit + Delete buttons */}
        <div className="flex gap-2">
          {!editingName && (
            <button
              onClick={() => setEditingName(true)}
              className="bg-yellow-500 text-white p-2 rounded flex items-center justify-center"
            >
              <Edit size={16} />
            </button>
          )}
          <button
            onClick={() => handleDeletePokemon(pokemon.id, pokemon.image_url)}
            className="bg-red-500 text-white px-3 py-1 rounded flex items-center justify-center"
          >
            <Trash size={16} />
          </button>
        </div>
      </div>

      {/* Reviews */}
      <div className="w-full mt-2">
        <h4 className="font-semibold mb-1">Reviews</h4>
        {pokemon.pokemon_reviews?.length ? (
          pokemon.pokemon_reviews.map((r) => (
            <div
              key={r.id}
              className="border p-1 my-1 rounded flex justify-between items-center"
            >
              <div>
                <p>{r.comment}</p>
                <small>Rating: {r.rating}/5</small>
              </div>
              {r.user_id === currentUserId && (
                <button
                  onClick={() => handleDeleteReview(r.id)}
                  className="bg-red-500 text-white px-2 py-1 rounded flex items-center justify-center"
                >
                  <Trash size={13} />
                </button>
              )}
            </div>
          ))
        ) : (
          <p className="text-gray-500">No reviews yet</p>
        )}

        {/* Add Review */}
        <form
          onSubmit={handleAddReview}
          className="mt-2 flex flex-col space-y-2"
        >
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a review..."
            className="border p-2 rounded w-full"
            disabled={submitting}
          />
          <input
            type="number"
            min={1}
            max={5}
            value={newRating}
            onChange={(e) => setNewRating(Number(e.target.value))}
            className="border p-2 rounded w-full"
            disabled={submitting}
          />
          <button
            type="submit"
            className="bg-blue-500 text-white px-2 py-1 rounded"
            disabled={submitting}
          >
            Add Review
          </button>
        </form>
      </div>
    </div>
  );
}
