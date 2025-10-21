"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Note, getNotes, addNote, updateNote, deleteNote } from "./service";
import NotesList from "./components/notesList";
import NoteEditor from "./components/notesEditor";

export default function NotesPage() {
  const [user, setUser] = useState<import("@supabase/supabase-js").User | null>(
    null
  );
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const router = useRouter();

  // Fetch logged-in user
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

  const loadNotes = useCallback(async () => {
    if (!user) return;
    const data = await getNotes(user.id);
    setNotes(data);
    if (!selectedNoteId && data.length) setSelectedNoteId(data[0].id);
  }, [user, selectedNoteId]);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const handleAdd = async () => {
    if (!user) return;
    const newNote = await addNote(user.id);
    await loadNotes();
    setSelectedNoteId(newNote.id);
  };

  const handleUpdate = async (
    id: string,
    content: Partial<Pick<Note, "title" | "content">>
  ) => {
    await updateNote(id, content);
    await loadNotes();
  };

  const handleDelete = async (id: string) => {
    await deleteNote(id);
    await loadNotes();
    if (selectedNoteId === id) setSelectedNoteId(notes[0]?.id || null);
  };

  const selectedNote = notes.find((n) => n.id === selectedNoteId);

  if (!user) return <p>Loading...</p>;

  return (
    <div className="flex h-screen">
      <NotesList
        notes={notes}
        selectedNoteId={selectedNoteId}
        onSelect={setSelectedNoteId}
        onAdd={handleAdd}
        onDelete={handleDelete}
      />
      {selectedNote ? (
        <NoteEditor note={selectedNote} onUpdate={handleUpdate} />
      ) : (
        <div className="w-3/4 p-4 flex items-center justify-center text-gray-500">
          No note selected
        </div>
      )}
    </div>
  );
}
