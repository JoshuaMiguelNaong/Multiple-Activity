import { supabase } from "../../../lib/supabaseClient";

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  created_at: string;
}

// Fetch todos for current user
export const getTodos = async (userId: string): Promise<Todo[]> => {
  const { data, error } = await supabase
    .from("todos")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
};

// Add new todo
export const addTodo = async (userId: string, title: string) => {
  const { data, error } = await supabase
    .from("todos")
    .insert({ title, user_id: userId });
  if (error) throw error;
  return data?.[0];
};

// Toggle complete
export const toggleTodo = async (id: string, completed: boolean) => {
  const { data, error } = await supabase
    .from("todos")
    .update({ completed: !completed })
    .eq("id", id);
  if (error) throw error;
  return data?.[0];
};

// Delete todo
export const deleteTodo = async (id: string) => {
  const { error } = await supabase.from("todos").delete().eq("id", id);
  if (error) throw error;
};
