"use client";

import { useState } from "react";
import Image from "next/image";
import { Food, deleteFood, updateFoodName } from "../service/foods-service";
import { addReview, deleteReview, Review } from "../service/reviews-service";
import { Edit } from "lucide-react";
import { Trash } from "lucide-react";

interface FoodsItemProps {
  food: Food;
  currentUserId: string;
  refreshFoods: () => void;
}

export default function FoodsItem({
  food,
  currentUserId,
  refreshFoods,
}: FoodsItemProps) {
  const [newComment, setNewComment] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  // Edit name states
  const [editingName, setEditingName] = useState(false);
  const [foodName, setFoodName] = useState(food.name);
  const [savingName, setSavingName] = useState(false);

  const handleSaveName = async () => {
    if (!foodName.trim()) return;
    setSavingName(true);
    try {
      await updateFoodName(food.id, foodName);
      setEditingName(false);
      refreshFoods();
    } catch (err) {
      console.error("Rename food failed:", err);
    } finally {
      setSavingName(false);
    }
  };

  // Add review
  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment) return;
    setSubmitting(true);
    try {
      await addReview(food.id, newComment, newRating, currentUserId);
      setNewComment("");
      setNewRating(5);
      refreshFoods();
    } catch (err) {
      console.error("Add review failed:", err);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete review
  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteReview(reviewId);
      refreshFoods();
    } catch (err) {
      console.error("Delete review failed:", err);
    }
  };

  // Delete food
  const handleDeleteFood = async (id: string, url: string) => {
    try {
      const filePath = url.split("/storage/v1/object/public/foods/")[1];
      if (!filePath) throw new Error("Invalid file URL");
      await deleteFood(filePath, id);
      refreshFoods();
    } catch (err) {
      console.error("Delete food failed:", err);
    }
  };

  return (
    <div className="border p-3 rounded flex flex-col items-center">
      <div className="w-[150px] h-[150px] relative mb-2">
        <Image
          src={food.url}
          alt={food.name || "Food"}
          fill
          className="object-cover rounded"
          unoptimized
        />
      </div>

      {/* Name + Buttons */}
      <div className="flex items-center justify-between w-full mb-3 max-w-[220px]">
        {/* Center: Name / Editable input */}
        <div className="flex-1 flex justify-center">
          <div className="flex gap-2 w-full max-w-[140px] items-center">
            {editingName ? (
              <>
                <input
                  type="text"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  className="border p-1 rounded flex-1 min-w-0"
                  disabled={savingName}
                />
                <button
                  onClick={handleSaveName}
                  className="bg-blue-500 text-white px-3 py-1 rounded"
                  disabled={savingName}
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setEditingName(false);
                    setFoodName(food.name);
                  }}
                  className="bg-gray-300 px-3 py-1 rounded"
                >
                  Cancel
                </button>
              </>
            ) : (
              <p className="font-bold text-lg truncate text-center w-full">
                {food.name}
              </p>
            )}
          </div>
        </div>

        {/* Right: Edit + Delete buttons */}
        <div className="flex gap-2 ml-2">
          {!editingName && (
            <button
              onClick={() => setEditingName(true)}
              className="bg-yellow-500 text-white p-2 rounded flex items-center justify-center"
            >
              <Edit size={16} />
            </button>
          )}
          <button
            onClick={() => handleDeleteFood(food.id, food.url)}
            className="bg-red-500 text-white px-3 py-1 rounded flex items-center justify-center"
          >
            <Trash size={16} />
          </button>
        </div>
      </div>

      {/* Reviews */}
      <div className="w-full mt-2">
        <h4 className="font-semibold mb-1">Reviews</h4>
        {food.reviews?.length ? (
          food.reviews.map((r: Review) => (
            <div
              key={r.id}
              className="border p-1 my-1 rounded flex justify-between items-center"
            >
              <div>
                <p>{r.comment}</p>
                <small>Rating: {r.rating}/5</small>
              </div>
              {r.user_id === currentUserId && (
                <button
                  onClick={() => handleDeleteReview(r.id)}
                  className="bg-red-500 text-white px-2 py-1 rounded flex items-center justify-center"
                >
                  <Trash size={13} />
                </button>
              )}
            </div>
          ))
        ) : (
          <p className="text-gray-500">No reviews yet</p>
        )}

        {/* Add Review */}
        <form
          onSubmit={handleAddReview}
          className="mt-2 flex flex-col space-y-2"
        >
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a review..."
            className="border p-2 rounded w-full"
            disabled={submitting}
          />
          <input
            type="number"
            min={1}
            max={5}
            value={newRating}
            onChange={(e) => setNewRating(Number(e.target.value))}
            className="border p-2 rounded w-full"
            disabled={submitting}
          />
          <button
            type="submit"
            className="bg-blue-500 text-white px-2 py-1 rounded"
            disabled={submitting}
          >
            Add Review
          </button>
        </form>
      </div>
    </div>
  );
}
