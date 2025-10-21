import { supabase } from "@/lib/supabaseClient";

export interface Review {
  id: string;
  food_id: string;
  user_id: string;
  comment: string;
  rating: number;
  created_at: string;
}

// Add a review
export const addReview = async (
  food_id: string,
  comment: string,
  rating: number,
  user_id: string
): Promise<Review> => {
  const { data, error } = await supabase
    .from("reviews")
    .insert([{ food_id, comment, rating, user_id }])
    .select()
    .single(); // return single inserted row

  if (error) throw error;
  return data;
};

// Delete a review
export const deleteReview = async (reviewId: string) => {
  const { error } = await supabase.from("reviews").delete().eq("id", reviewId);
  if (error) throw error;
};
