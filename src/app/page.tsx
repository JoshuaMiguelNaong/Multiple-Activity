"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function Home() {
  const router = useRouter();

  // Redirect logged-in users to the dashboard
  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        router.push("/v2/dashboard");
      }
    };
    checkUser();
  }, [router]);

  const handleLogin = () => router.push("/login");
  const handleRegister = () => router.push("/register");

  return (
    <main className="flex flex-col items-center justify-center min-h-screen space-y-4">
      <h1 className="text-3xl font-bold">Welcome to Multi-Activity App 🎯</h1>
      <p>Please login or register to access all activities:</p>
      <div className="space-x-4">
        <button
          onClick={handleLogin}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
        >
          Login
        </button>
        <button
          onClick={handleRegister}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition"
        >
          Register
        </button>
      </div>
    </main>
  );
}
