import Link from "next/link";
import { CalendarCheck, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <span className="rounded-full bg-teal-50 px-3.5 py-1 text-xs font-bold text-teal-700">
        404 — Page Not Found
      </span>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        The treatment or appointment link you opened may have moved or is no
        longer active.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
        >
          <Home className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
        <Link
          href="/book"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          <CalendarCheck className="h-4 w-4" />
          <span>Book Appointment</span>
        </Link>
      </div>
    </div>
  );
}