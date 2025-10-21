"use client";

import { useState } from "react";
import Image from "next/image";
import { Photo } from "../service";

interface PhotoItemProps {
  photo: Photo;
  onDelete: (id: string, fileName: string) => void;
  onRename: (id: string, newName: string) => void;
}

export default function PhotoItem({
  photo,
  onDelete,
  onRename,
}: PhotoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(photo.name || "");

  // ✅ Ensure the image URL is valid
  let imageSrc = "/placeholder.png";

  if (photo?.url) {
    // If it's already a full Supabase URL or http/https link
    if (photo.url.startsWith("http://") || photo.url.startsWith("https://")) {
      imageSrc = photo.url;
    }
    // If it's a relative filename like "babyama.jpeg"
    else if (!photo.url.startsWith("/")) {
      // Construct a valid public Supabase URL (make sure NEXT_PUBLIC_SUPABASE_URL is set)
      const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      imageSrc = `${baseUrl}/storage/v1/object/public/photos/${photo.user_id}/${photo.url}`;
    } else {
      // Handles case where it starts with "/"
      imageSrc = photo.url;
    }
  }

  return (
    <div className="border p-2 rounded flex flex-col items-center">
      <div className="w-[150px] h-[150px] relative mb-2">
        <Image
          src={imageSrc}
          alt={photo.name || "Photo"}
          fill
          className="object-cover rounded"
          unoptimized
        />
      </div>

      {isEditing ? (
        <div className="flex space-x-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="border p-1 rounded"
            placeholder="Enter name"
          />
          <button
            onClick={() => {
              onRename(photo.id, newName);
              setIsEditing(false);
            }}
            className="bg-green-500 text-white px-2 rounded"
          >
            Save
          </button>
          <button
            onClick={() => {
              setNewName(photo.name || "");
              setIsEditing(false);
            }}
            className="bg-gray-400 text-white px-2 rounded"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <p className="text-sm font-medium text-center break-words">
            {photo.name || "Unnamed photo"}
          </p>
          <div className="flex space-x-2 mt-1">
            <button
              onClick={() => setIsEditing(true)}
              className="bg-yellow-500 text-white px-2 rounded"
            >
              Rename
            </button>
            <button
              onClick={() => onDelete(photo.id, photo.name || "")}
              className="bg-red-500 text-white px-2 rounded"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
