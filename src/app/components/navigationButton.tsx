"use client";

import { useRouter } from "next/navigation";

export default function ActivityNavigation() {
  const router = useRouter();

  const activities = [
    {
      label: "Activity 1: To-Do List",
      description:
        "Create a simple to-do list application using Supabase. CRUD operations and user-specific todos.",
      path: "/v2/todo",
    },
    {
      label: "Activity 2: Google Drive Lite",
      description: "CRUD photos, search by name, sort by name or upload date.",
      path: "/v2/photos",
    },
    {
      label: "Activity 3: Food Review App",
      description:
        "Add photos of food and CRUD reviews. Sort by photo name or upload date.",
      path: "/v2/food",
    },
    {
      label: "Activity 4: Pokemon Review App",
      description:
        "Search for Pokemon and CRUD reviews. Sort by name or upload date.",
      path: "/v2/pokemon",
    },
    {
      label: "Activity 5: Markdown Notes App",
      description: "CRUD notes with Markdown. View raw or preview.",
      path: "/v2/notes",
    },
  ];

  return (
    <nav className="space-y-4">
      {activities.map((activity) => (
        <button
          key={activity.path}
          onClick={() => router.push(activity.path)}
          className="block w-full text-left bg-blue-500 text-white p-4 rounded-lg hover:bg-blue-600 transition"
        >
          <h3 className="font-semibold">{activity.label}</h3>
          <p className="text-sm mt-1">{activity.description}</p>
        </button>
      ))}
    </nav>
  );
}
