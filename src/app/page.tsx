import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { getActiveServices, getClinicProfile } from "@/lib/public-data";
import { formatTo12Hour } from "@/lib/slots";

export const dynamic = "force-dynamic";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default async function HomePage() {
  const [services, clinic] = await Promise.all([
    getActiveServices(),
    getClinicProfile(),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const dentistJsonLd = {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: clinic.clinicName,
    description: clinic.tagline,
    url: siteUrl,
    telephone: clinic.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: clinic.address,
      addressLocality: "Kozhikode",
      addressRegion: "Kerala",
      addressCountry: "IN",
    },
    openingHoursSpecification: clinic.weeklySchedule
      .filter((d) => d.isOpen)
      .map((d) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: DAY_NAMES[d.dayOfWeek],
        opens: d.openTime,
        closes: d.closeTime,
      })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dentistJsonLd) }}
      />

      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-teal-50/70 to-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1 text-xs font-semibold text-teal-700 shadow-xs">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Instant Online Booking • No Account Needed
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Gentle, Modern Dental Care in{" "}
              <span className="text-teal-600">Kozhikode</span>
            </h1>

            <p className="mt-4 text-lg leading-relaxed text-slate-600">
              {clinic.tagline}. Pick your dental treatment, choose a real-time
              open slot, and get an instant WhatsApp confirmation in under 60
              seconds.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
              >
                <CalendarCheck className="h-4 w-4" />
                <span>Book an Appointment</span>
              </Link>
              <Link
                href="#treatments"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
              >
                <span>View Treatments</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Value Pillars */}
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Clock,
                title: "Live Slot Availability",
                desc: "Smart scheduling prevents overlapping appointments and wait-room delays.",
              },
              {
                icon: MessageCircle,
                title: "WhatsApp Confirmation",
                desc: "Receive a unique Booking ID with a 1-tap WhatsApp confirmation link.",
              },
              {
                icon: ShieldCheck,
                title: "Transparent Pricing",
                desc: "Clear treatment durations and upfront fees before you step into the clinic.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <item.icon className="h-5 w-5 text-teal-600" />
                <h2 className="mt-3 text-sm font-bold text-slate-900">
                  {item.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dental Treatments Catalog */}
      <section id="treatments" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-wider text-teal-600 uppercase">
              Dental Services
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Treatments & Transparent Pricing
            </h2>
          </div>
          <p className="text-sm text-slate-600">
            Select any treatment to view details or book your preferred slot.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article
              key={service._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-teal-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                    {service.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    {service.duration} min
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  <Link
                    href={`/services/${service.slug}`}
                    className="transition hover:text-teal-700"
                  >
                    {service.name}
                  </Link>
                </h3>

                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                  {service.description}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-500">Consultation / Fee</span>
                  <span className="text-xl font-extrabold text-slate-900">
                    ₹{service.price.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2.5">
                  <Link
                    href={`/book?service=${service._id}`}
                    className="flex-1 rounded-xl bg-teal-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-teal-700"
                  >
                    Book Slot
                  </Link>
                  <Link
                    href={`/services/${service.slug}`}
                    className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
                  >
                    Details
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Clinic Hours & Location */}
      <section id="hours" className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <div className="grid gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold tracking-wider text-teal-600 uppercase">
              Clinic Schedule
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">
              Weekly Operating Hours
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Lunch & sterilization break: 1:00 PM – 2:00 PM on open days.
            </p>

            <div className="mt-6 divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/70 px-4">
              {clinic.weeklySchedule.map((day) => (
                <div
                  key={day.dayOfWeek}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="font-medium text-slate-800">
                    {DAY_NAMES[day.dayOfWeek]}
                  </span>
                  {day.isOpen ? (
                    <span className="font-semibold text-slate-700">
                      {formatTo12Hour(day.openTime)} –{" "}
                      {formatTo12Hour(day.closeTime)}
                    </span>
                  ) : (
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600">
                      Closed
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
            <div>
              <span className="inline-block rounded-full bg-teal-500/20 px-3 py-1 text-xs font-semibold text-teal-300">
                Ready for a healthier smile?
              </span>
              <h3 className="mt-4 text-2xl font-bold">
                Visit {clinic.clinicName}
              </h3>
              <div className="mt-5 space-y-3 text-sm text-slate-300">
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                  <span>
                    {clinic.address}, {clinic.city}
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-teal-400" />
                  <span>{clinic.phone}</span>
                </p>
              </div>
            </div>

            <div className="mt-8">
              <Link
                href="/book"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
              >
                <CalendarCheck className="h-4 w-4" />
                <span>Reserve Your Slot Online</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}