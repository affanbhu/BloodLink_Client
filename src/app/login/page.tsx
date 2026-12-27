"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

type ProfileResponse = {
  success: boolean;
  data: {
    role?: string;
  };
};

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        setMessage(error.message || "Invalid email or password.");
        return;
      }

      const profileResult =
        await apiRequest<ProfileResponse>("/api/users/me");

      const role = profileResult.data?.role?.toLowerCase();

      if (role === "admin") {
        router.replace("/admin/dashboard");
      } else if (role === "volunteer") {
        router.replace("/volunteer/dashboard");
      } else if (role === "donor") {
        router.replace("/dashboard");
      } else {
        setMessage(
          "Your account role could not be identified. Please contact the administrator."
        );
        return;
      }

      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong during login."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="text-sm font-semibold text-[#991b1b] hover:text-[#7f1d1d]"
        >
          ← Back to BloodLink
        </Link>

        <div className="mt-7 rounded-2xl border border-gray-200 bg-white p-7 shadow-sm sm:p-9">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-3xl">
              🩸
            </div>

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#991b1b]">
              Welcome back
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
              Sign in to BloodLink
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Sign in to continue helping save lives.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                style={{
                  color: "#000000",
                  backgroundColor: "#ffffff",
                  WebkitTextFillColor: "#000000",
                }}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-black caret-black placeholder:text-gray-400 outline-none transition focus:border-red-700 focus:ring-2 focus:ring-red-100"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  style={{
                    color: "#000000",
                    backgroundColor: "#ffffff",
                    WebkitTextFillColor: "#000000",
                    opacity: 1,
                    colorScheme: "light",
                  }}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 pr-20 text-sm text-black caret-black placeholder:text-gray-400 outline-none transition focus:border-red-700 focus:ring-2 focus:ring-red-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#991b1b] hover:underline"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {message && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#991b1b] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#7f1d1d] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-4 focus:ring-red-100"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-7 border-t border-gray-100 pt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-[#991b1b] hover:underline"
              >
                Create account
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          BloodLink — Connecting donors. Saving lives.
        </p>
      </div>
    </main>
  );
}
