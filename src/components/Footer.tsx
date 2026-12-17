import Link from "next/link";
import { MapPin, Phone, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Lumina Dental Care
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Modern preventive, restorative, and cosmetic dentistry with instant
            zero-login online appointment booking.
          </p>
        </div>

        <div className="space-y-2 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">Visit Our Clinic</p>
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <span>2nd Floor, Mavoor Road, Near Focus Mall, Kozhikode, Kerala</span>
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-teal-600" />
            <span>+91 98765 43210</span>
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-semibold text-slate-900">Quick Links</p>
          <ul className="space-y-1.5 text-slate-600">
            <li>
              <Link href="/book" className="hover:text-teal-700">
                Book an Appointment
              </Link>
            </li>
            <li>
              <Link href="/#treatments" className="hover:text-teal-700">
                Dental Treatments
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 hover:text-teal-700"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
                <span>Clinic Admin Dashboard</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Lumina Dental Care. All rights reserved.
      </div>
    </footer>
  );
}