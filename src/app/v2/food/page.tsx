"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabaseClient";
import { Food, getFoods, uploadFood } from "./service/foods-service";
import FoodsList from "./components/foodsList";

export default function FoodsPage() {
  const [user, setUser] = useState<import("@supabase/supabase-js").User | null>(
    null
  );
  const [foods, setFoods] = useState<Food[]>([]);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<"name" | "created_at">(
    "created_at"
  );
  const [sortAsc, setSortAsc] = useState(false);
  const [fileUploading, setFileUploading] = useState(false);
  const [newFoodName, setNewFoodName] = useState("");
  const router = useRouter();

  // Fetch user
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

  // Load Foods
  const loadFoods = useCallback(async () => {
    if (!user) return;
    try {
      const data = await getFoods(user.id);

      // Sort
      data.sort((a, b) => {
        const aVal = a[sortField] || "";
        const bVal = b[sortField] || "";
        if (aVal < bVal) return sortAsc ? -1 : 1;
        if (aVal > bVal) return sortAsc ? 1 : -1;
        return 0;
      });

      setFoods(data);
    } catch (err) {
      console.error("Failed to load foods:", err);
    }
  }, [user, sortField, sortAsc]);

  useEffect(() => {
    loadFoods();
  }, [loadFoods]);

  // Handle Upload
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length || !user || !newFoodName) return;

    setFileUploading(true);
    try {
      await uploadFood(e.target.files[0], newFoodName, user.id);
      setNewFoodName("");
      loadFoods();
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setFileUploading(false);
      e.target.value = "";
    }
  };

  if (!user) return <p>Loading...</p>;

  return (
    <div className="p-10 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">🍔 Food Review App</h1>

      {/* Upload Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <input
          type="text"
          value={newFoodName}
          onChange={(e) => setNewFoodName(e.target.value)}
          placeholder="Food name"
          className="border p-2 rounded"
        />
        <label className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded cursor-pointer">
          + Add Food
          <input
            type="file"
            onChange={handleUpload}
            className="hidden"
            disabled={fileUploading || !newFoodName}
          />
        </label>
        {fileUploading && <span>Uploading...</span>}

        {/* Search */}
        <input
          type="text"
          placeholder="Search Food..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded"
        />

        {/* Sort */}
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

      {/* Foods List */}
      <FoodsList
        foods={foods.filter((f) =>
          f.name.toLowerCase().includes(search.toLowerCase())
        )}
        currentUserId={user.id}
        refreshFoods={loadFoods}
      />
    </div>
  );
}
