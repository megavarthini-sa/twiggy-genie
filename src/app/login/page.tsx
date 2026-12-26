
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isSignup) {
        const signup = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            password,
            diet: "veg",
            allergens: [],
            city: "Chennai",
            address: "",
            budget: 500,
          }),
        });

        const data = await signup.json();
        if (!signup.ok) throw new Error(data.error || "Signup failed");
      }

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Login failed");

      sessionStorage.setItem("twiggyToken", data.token);
      sessionStorage.setItem("twiggyUser", JSON.stringify(data.user));

      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fbf1e9] flex items-center justify-center p-5">
      <div className="w-full max-w-md bg-[#fffaf5]/95 border border-white rounded-[30px] shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#315b5b]">
            🌿 Twiggy Genie ✨
          </h1>
          <p className="text-[#806d68] mt-3">
            A little South Indian soul, a lot of magic ♡
          </p>
        </div>

        <h2 className="text-2xl font-bold text-[#292638]">
          {isSignup ? "Create your account" : "Welcome back!"}
        </h2>

        <p className="text-sm text-[#806d68] mt-2 mb-6">
          {isSignup ? "Join our magical food journey." : "Sign in to explore delicious food."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-[#dfcfc4] bg-white p-4 outline-none focus:border-[#c6532d]"
            />
          )}

          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full rounded-xl border border-[#dfcfc4] bg-white p-4 outline-none focus:border-[#c6532d]"
          />

          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-xl border border-[#dfcfc4] bg-white p-4 outline-none focus:border-[#c6532d]"
          />

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <button
            disabled={loading}
            className="w-full rounded-xl bg-[#c6532d] text-white py-4 font-semibold hover:bg-[#a94324] disabled:opacity-60"
          >
            {loading ? "Please wait..." : isSignup ? "Create account" : "Sign in"}
          </button>
        </form>

        <p className="text-center text-sm mt-6 text-[#806d68]">
          {isSignup ? "Already have an account?" : "New to Twiggy Genie?"}
          <button
            onClick={() => {
              setIsSignup(!isSignup);
              setError("");
            }}
            className="ml-2 font-semibold text-[#c6532d]"
          >
            {isSignup ? "Sign in" : "Sign up"}
          </button>
        </p>
      </div>
    </main>
  );
}
