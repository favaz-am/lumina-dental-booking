import Link from "next/link";
import { CalendarCheck, Sparkles } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="text-base font-bold leading-tight text-slate-900">
              Lumina Dental Care
            </p>
            <p className="text-xs text-slate-500">Kozhikode, Kerala</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <Link href="/#treatments" className="transition hover:text-teal-700">
            Treatments
          </Link>
          <Link href="/#hours" className="transition hover:text-teal-700">
            Clinic Hours
          </Link>
          <Link href="/admin" className="transition hover:text-teal-700">
            Admin Portal
          </Link>
        </nav>

        <Link
          href="/book"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
        >
          <CalendarCheck className="h-4 w-4" />
          <span>Book Now</span>
        </Link>
      </div>
    </header>
  );
}