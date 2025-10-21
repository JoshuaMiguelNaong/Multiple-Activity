"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Todo, getTodos, addTodo, toggleTodo, deleteTodo } from "./service";
import TodoList from "./components/todoList";
import { supabase } from "../../../lib/supabaseClient";

export default function TodoPage() {
  const [user, setUser] = useState<import("@supabase/supabase-js").User | null>(
    null
  );
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState("");
  const router = useRouter();

  // Fetch user session
  useEffect(() => {
    const fetchUser = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) console.error("Auth error:", error);
      if (!data.session?.user) router.push("/login");
      else setUser(data.session.user);
    };
    fetchUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session?.user) router.push("/login");
        else setUser(session.user);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, [router]);

  // Fetch todos
  const loadTodos = async () => {
    if (!user) return;
    try {
      const todos = await getTodos(user.id);
      setTodos(todos);
    } catch (err) {
      console.error("Error loading todos:", err);
    }
  };

  useEffect(() => {
    if (user) loadTodos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleAdd = async () => {
    if (!newTodo || !user) return;
    try {
      await addTodo(user.id, newTodo);
      setNewTodo("");
      loadTodos();
    } catch (err) {
      if (err instanceof Error) {
        console.error("Error adding todo:", err.message);
      } else {
        console.error("Error adding todo:", err);
      }
    }
  };

  const handleToggle = async (id: string, completed: boolean) => {
    try {
      await toggleTodo(id, completed);
      loadTodos();
    } catch (err) {
      console.error("Error toggling todo:", err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTodo(id);
      loadTodos();
    } catch (err) {
      console.error("Error deleting todo:", err);
    }
  };

  if (!user) return <p>Loading...</p>;

  return (
    <div className="p-10 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">My To-Do List</h1>

      <div className="flex mb-4">
        <input
          type="text"
          placeholder="New todo"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          className="border p-2 flex-grow rounded-l"
        />
        <button
          onClick={handleAdd}
          className="bg-green-500 text-white px-4 rounded-r hover:bg-green-600"
        >
          Add
        </button>
      </div>

      <TodoList todos={todos} onToggle={handleToggle} onDelete={handleDelete} />
    </div>
  );
}
