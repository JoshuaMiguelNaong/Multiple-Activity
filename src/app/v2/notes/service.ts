// app/notes/service.ts
import { supabase } from "@/lib/supabaseClient";

export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string;
  created_at: string;
}

// Fetch all notes
export async function getNotes(userId: string): Promise<Note[]> {
  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message); // ✅ fixed
  return (data as Note[]) || [];
}

// Add a new note
export async function addNote(
  userId: string,
  title = "New Note"
): Promise<Note> {
  const { data, error } = await supabase
    .from("notes")
    .insert({ user_id: userId, title, content: "" })
    .select()
    .single();

  if (error) throw new Error(error.message); // ✅ fixed
  return data as Note;
}

// Update a note
export async function updateNote(
  id: string,
  content: Partial<Pick<Note, "title" | "content">>
): Promise<void> {
  const { error } = await supabase.from("notes").update(content).eq("id", id);

  if (error) throw new Error(error.message); // ✅ fixed
}

// Delete a note
export async function deleteNote(id: string): Promise<void> {
  const { error } = await supabase.from("notes").delete().eq("id", id);

  if (error) throw new Error(error.message); // ✅ fixed
}
