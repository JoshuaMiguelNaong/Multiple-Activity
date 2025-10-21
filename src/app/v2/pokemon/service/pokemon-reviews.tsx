import { supabase } from "@/lib/supabaseClient";

export interface PokemonReview {
  id: string;
  pokemon_id: string;
  user_id: string;
  comment: string;
  rating: number;
  created_at: string;
}

// Add a review for a Pokemon
export const addPokemonReview = async (
  pokemon_id: string,
  comment: string,
  rating: number,
  user_id: string
): Promise<PokemonReview> => {
  const { data, error } = await supabase
    .from("pokemon_reviews")
    .insert([{ pokemon_id, comment, rating, user_id }])
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Delete a Pokemon review
export const deletePokemonReview = async (reviewId: string) => {
  const { error } = await supabase
    .from("pokemon_reviews")
    .delete()
    .eq("id", reviewId);

  if (error) throw error;
};
