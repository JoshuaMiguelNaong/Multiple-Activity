import { supabase } from "@/lib/supabaseClient";
import { PokemonReview } from "./pokemon-reviews";

export interface Pokemon {
  id: string;
  user_id: string;
  name: string;
  image_url: string;
  created_at: string;
  pokemon_reviews: PokemonReview[];
}

const BUCKET_NAME = "pokemon";

// Get all Pokemon for a user
export const getPokemon = async (userId: string): Promise<Pokemon[]> => {
  const { data, error } = await supabase
    .from("pokemon")
    .select("*, pokemon_reviews(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map((poke: Pokemon) => ({
    ...poke,
    reviews: poke.pokemon_reviews || [], // ✅ use 'reviews'
  }));
};

// Upload a new Pokemon image
export const uploadPokemon = async (
  file: File,
  name: string,
  userId: string
) => {
  const filePath = `${userId}/${Date.now()}_${file.name}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file);

  if (uploadError) throw uploadError;

  const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET_NAME}/${filePath}`;

  const { error: insertError } = await supabase.from("pokemon").insert([
    {
      user_id: userId,
      name,
      image_url: publicUrl,
    },
  ]);

  if (insertError) throw insertError;
};

// Rename Pokemon
export const updatePokemonName = async (id: string, name: string) => {
  const { error } = await supabase
    .from("pokemon")
    .update({ name })
    .eq("id", id);
  if (error) throw error;
};

// Delete Pokemon
export const deletePokemon = async (id: string, storagePath: string) => {
  if (storagePath) {
    const { error: storageError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([storagePath]);
    if (storageError) throw storageError;
  }

  const { error: dbError } = await supabase
    .from("pokemon")
    .delete()
    .eq("id", id);
  if (dbError) throw dbError;
};
