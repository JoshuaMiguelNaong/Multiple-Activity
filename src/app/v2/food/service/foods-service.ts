import { supabase } from "@/lib/supabaseClient";
import { Review } from "./reviews-service";

export interface Food {
  id: string;
  user_id: string;
  name: string;
  url: string;
  created_at: string;
  reviews: Review[];
}

export const getFoods = async (userId: string): Promise<Food[]> => {
  const { data, error } = await supabase
    .from("foods")
    .select(`*, reviews(*)`)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  // Ensure reviews is always an array
  return (data || []).map((food: Food) => ({
    ...food,
    reviews: food.reviews || [],
  }));
};

// Upload a new food photo
export const uploadFood = async (file: File, name: string, userId: string) => {
  const filePath = `${userId}/${Date.now()}_${file.name}`;

  const { error: uploadError } = await supabase.storage
    .from("foods")
    .upload(filePath, file);

  if (uploadError) throw uploadError;

  const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/foods/${filePath}`;

  const { error: insertError } = await supabase.from("foods").insert([
    {
      user_id: userId,
      name,
      url: publicUrl,
    },
  ]);

  if (insertError) throw insertError;
};

// Rename food
export const updateFoodName = async (id: string, name: string) => {
  const { error } = await supabase.from("foods").update({ name }).eq("id", id);
  if (error) throw error;
};

// Delete food
export const deleteFood = async (storagePath: string, id: string) => {
  const { error: storageError } = await supabase.storage
    .from("foods")
    .remove([storagePath]);
  if (storageError) throw storageError;

  const { error: dbError } = await supabase.from("foods").delete().eq("id", id);
  if (dbError) throw dbError;
};
