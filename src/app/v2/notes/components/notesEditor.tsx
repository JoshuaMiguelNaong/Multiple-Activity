"use client";

import { useState, useEffect, useRef } from "react";
import { Note } from "../service";
import ReactMarkdown from "react-markdown";

interface NoteEditorProps {
  note: Note;
  onUpdate: (id: string, content: Partial<Note>) => void;
}

export default function NoteEditor({ note, onUpdate }: NoteEditorProps) {
  const [mode, setMode] = useState<"raw" | "preview">("raw");
  const [localNote, setLocalNote] = useState(note);
  const saveTimeout = useRef<NodeJS.Timeout | null>(null);

  // Keep local state in sync when a new note is selected
  useEffect(() => {
    setLocalNote(note);
  }, [note]);

  // Auto-save with debounce, non-blocking
  const handleChange = (field: "title" | "content", value: string) => {
    setLocalNote((prev) => ({ ...prev, [field]: value }));

    if (saveTimeout.current) clearTimeout(saveTimeout.current);

    saveTimeout.current = setTimeout(async () => {
      try {
        await onUpdate(localNote.id, {
          title: localNote.title,
          content: localNote.content,
        });
      } catch (err) {
        console.error("Failed to save note:", err);
      }
    }, 1000);
  };

  return (
    <div className="w-3/4 p-4">
      <input
        type="text"
        value={localNote.title}
        onChange={(e) => handleChange("title", e.target.value)}
        placeholder="Note title"
        className="border w-full p-2 mb-4 rounded"
      />

      <div className="mb-2">
        <button
          className={`px-4 py-2 rounded mr-2 ${
            mode === "raw" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
          onClick={() => setMode("raw")}
        >
          Raw
        </button>
        <button
          className={`px-4 py-2 rounded ${
            mode === "preview" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
          onClick={() => setMode("preview")}
        >
          Preview
        </button>
      </div>

      {mode === "raw" ? (
        <textarea
          value={localNote.content}
          onChange={(e) => handleChange("content", e.target.value)}
          className="border w-full h-64 p-2 rounded"
        />
      ) : (
        <div className="border w-full h-64 p-2 rounded overflow-auto bg-gray-50">
          <ReactMarkdown>{localNote.content}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}
