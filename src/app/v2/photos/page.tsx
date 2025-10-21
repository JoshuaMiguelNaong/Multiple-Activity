"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabaseClient";
import {
  Photo,
  getPhotos,
  uploadPhoto,
  updatePhotoName,
  deletePhoto,
} from "./service";
import PhotosList from "./components/photoList";

export default function PhotosPage() {
  const [user, setUser] = useState<import("@supabase/supabase-js").User | null>(
    null
  );
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<"name" | "created_at">(
    "created_at"
  );
  const [sortAsc, setSortAsc] = useState(false);
  const [fileUploading, setFileUploading] = useState(false);
  const router = useRouter();

  // ✅ Fetch user on mount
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

  // ✅ Load photos
  const loadPhotos = useCallback(async () => {
    if (!user) return;
    try {
      const data = await getPhotos(user.id);

      data.sort((a, b) => {
        const aValue = a[sortField] ?? "";
        const bValue = b[sortField] ?? "";
        if (aValue < bValue) return sortAsc ? -1 : 1;
        if (aValue > bValue) return sortAsc ? 1 : -1;
        return 0;
      });

      setPhotos(data);
    } catch (err) {
      console.error("Failed to load photos:", err);
    }
  }, [user, sortField, sortAsc]);

  useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  // ✅ Handle upload
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length || !user) return;
    setFileUploading(true);
    try {
      await uploadPhoto(e.target.files[0], user.id);
      await loadPhotos();
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setFileUploading(false);
      e.target.value = "";
    }
  };

  // ✅ Handle rename
  const handleRename = async (id: string, newName: string) => {
    try {
      await updatePhotoName(id, newName);
      loadPhotos();
    } catch (err) {
      console.error("Rename failed:", err);
    }
  };

  // ✅ Handle delete
  const handleDelete = async (id: string, fileName: string) => {
    try {
      await deletePhoto(`${user?.id}/${fileName}`, id);
      await loadPhotos();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  if (!user) return <p>Loading...</p>;

  return (
    <div className="p-10 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">📸 Google Drive Lite</h1>

      {/* Upload Controls */}
      <div className="flex flex-wrap items-center mb-6 gap-3">
        <label className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded cursor-pointer">
          + Add Photos
          <input
            type="file"
            onChange={handleUpload}
            className="hidden"
            disabled={fileUploading}
          />
        </label>
        {fileUploading && <span>Uploading...</span>}

        <input
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded"
        />

        <select
          value={sortField}
          onChange={(e) =>
            setSortField(e.target.value as "name" | "created_at")
          }
          className="border p-2 rounded"
        >
          <option value="name">Sort by Name</option>
          <option value="created_at">Sort by Upload Date</option>
        </select>

        <button
          onClick={() => setSortAsc(!sortAsc)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          {sortAsc ? "Asc" : "Desc"}
        </button>
      </div>

      {/* Photos List */}
      <PhotosList
        photos={photos.filter((p) =>
          p.name.toLowerCase().includes(search.toLowerCase())
        )}
        onDelete={handleDelete}
        onRename={handleRename}
      />
    </div>
  );
}
