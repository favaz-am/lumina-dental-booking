"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loadingMode, setLoadingMode] = useState<"idle" | "demo" | "form">(
    "idle"
  );
  const [error, setError] = useState("");

  async function handleDemoLogin() {
    setError("");
    setLoadingMode("demo");

    try {
      const res = await fetch("/api/auth/demo-login", {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Demo login failed.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoadingMode("idle");
    }
  }

  async function handleFormLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoadingMode("form");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoadingMode("idle");
    }
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
          Clinic Admin Portal
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage appointments, treatments, and Lumina Dental Care hours.
        </p>
      </div>

      {/* 1-Click Demo Admin Login */}
      <div className="mt-6 rounded-2xl border border-teal-200 bg-teal-50/70 p-4">
        <p className="text-xs font-semibold text-teal-800">
          Portfolio / Client Preview Mode
        </p>
        <p className="mt-0.5 text-xs text-teal-700">
          Skip typing credentials and explore the full dashboard in one click.
        </p>
        <button
          type="button"
          disabled={loadingMode !== "idle"}
          onClick={handleDemoLogin}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loadingMode === "demo" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing into Demo Dashboard...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>1-Click Demo Admin Login</span>
            </>
          )}
        </button>
      </div>

      {/* Divider */}
      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-medium text-slate-400">
          OR SIGN IN WITH EMAIL
        </span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Standard Email & Password Form */}
      <form onSubmit={handleFormLogin} className="space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="block text-sm font-medium text-slate-700"
          >
            Admin Email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@luminadental.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-sm font-medium text-slate-700"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loadingMode !== "idle"}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loadingMode === "form" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Verifying...</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-400">
        Demo credentials: admin@luminadental.com / Admin@1234
      </p>
    </div>
  );
}