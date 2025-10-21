import { supabase } from "../../../lib/supabaseClient";

export interface Photo {
  id: string;
  user_id: string;
  name: string;
  url: string;
  created_at?: string;
}

export async function getPhotos(userId: string) {
  const { data, error } = await supabase
    .from("photos")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Photo[];
}

export async function uploadPhoto(file: File, userId: string) {
  const filePath = `${userId}/${Date.now()}_${file.name}`;

  // Upload to Supabase Storage
  const { error: uploadError } = await supabase.storage
    .from("photos")
    .upload(filePath, file);

  if (uploadError) throw uploadError;

  const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/photos/${filePath}`;

  const { error: insertError } = await supabase.from("photos").insert([
    {
      user_id: userId,
      name: file.name,
      url: publicUrl,
    },
  ]);

  if (insertError) throw insertError;
}

export async function updatePhotoName(id: string, newName: string) {
  const { error } = await supabase
    .from("photos")
    .update({ name: newName })
    .eq("id", id);
  if (error) throw error;
}

export async function deletePhoto(storagePath: string, id: string) {
  // Delete from Storage
  const { error: storageError } = await supabase.storage
    .from("photos")
    .remove([storagePath]);
  if (storageError) throw storageError;

  // Delete from DB
  const { error: dbError } = await supabase
    .from("photos")
    .delete()
    .eq("id", id);
  if (dbError) throw dbError;
}
