"use client";

import { Note } from "../service";

interface NotesListProps {
  notes: Note[];
  selectedNoteId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onDelete: (id: string) => void;
}

export default function NotesList({
  notes,
  selectedNoteId,
  onSelect,
  onAdd,
  onDelete,
}: NotesListProps) {
  return (
    <div className="w-1/4 border-r p-4 bg-gray-50">
      <button
        onClick={onAdd}
        className="bg-green-500 text-white px-4 py-2 rounded mb-4 w-full hover:bg-green-600"
      >
        + Add Note
      </button>

      <ul>
        {notes.map((note) => (
          <li
            key={note.id}
            className={`p-2 mb-2 rounded cursor-pointer flex justify-between items-center ${
              note.id === selectedNoteId
                ? "bg-blue-200"
                : "bg-white hover:bg-gray-100"
            }`}
          >
            <span onClick={() => onSelect(note.id)}>
              {note.title || "Untitled"}
            </span>
            <button
              onClick={() => onDelete(note.id)}
              className="text-red-500 text-sm ml-2 hover:underline"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
