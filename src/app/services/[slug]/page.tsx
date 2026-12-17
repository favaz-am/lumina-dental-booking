import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Clock,
  IndianRupee,
} from "lucide-react";
import {
  getActiveServices,
  getClinicProfile,
  getServiceBySlug,
} from "@/lib/public-data";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);

  if (!service) {
    return { title: "Treatment Not Found" };
  }

  const description = service.seoDescription || service.description;

  return {
    title: `${service.name} in Kozhikode`,
    description,
    alternates: {
      canonical: `/services/${service.slug}`,
    },
    openGraph: {
      title: `${service.name} | Lumina Dental Care`,
      description,
      url: `/services/${service.slug}`,
      type: "article",
    },
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [service, allServices, clinic] = await Promise.all([
    getServiceBySlug(slug),
    getActiveServices(),
    getClinicProfile(),
  ]);

  if (!service) {
    notFound();
  }

  const otherServices = allServices
    .filter((s) => s.slug !== service.slug)
    .slice(0, 3);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalProcedure",
        name: service.name,
        description: service.description,
        procedureType: service.category,
        provider: {
          "@type": "Dentist",
          name: clinic.clinicName,
          address: `${clinic.address}, ${clinic.city}`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: service.name,
            item: `${siteUrl}/services/${service.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm text-slate-500">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-medium text-teal-700 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Home</span>
          </Link>
          <span>/</span>
          <Link href="/#treatments" className="hover:text-slate-700">
            Treatments
          </Link>
          <span>/</span>
          <span className="truncate text-slate-800">{service.name}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Treatment Info */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-2">
            <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
              {service.category}
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
              {service.name}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {service.description}
            </p>

            <div className="mt-8 border-t border-slate-100 pt-6">
              <h2 className="text-base font-bold text-slate-900">
                What to Expect at {clinic.clinicName}
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                {[
                  "Dedicated time slot reserved exclusively for you — zero double bookings.",
                  "Sterilized modern dental equipment and gentle pain-minimized protocols.",
                  "Instant Booking ID and WhatsApp confirmation immediately after booking.",
                  "No advance login or registration required to secure your appointment.",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sticky Booking CTA Card */}
          <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              Appointment Summary
            </p>

            <div className="mt-4 space-y-3 rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <IndianRupee className="h-4 w-4 text-teal-600" />
                  Estimated Fee
                </span>
                <span className="text-lg font-extrabold text-slate-900">
                  ₹{service.price.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <Clock className="h-4 w-4 text-teal-600" />
                  Duration
                </span>
                <span className="font-semibold text-slate-900">
                  {service.duration} minutes
                </span>
              </div>
            </div>

            <Link
              href={`/book?service=${service._id}`}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
            >
              <CalendarCheck className="h-4 w-4" />
              <span>Book This Treatment</span>
            </Link>

            <p className="mt-3 text-center text-xs text-slate-500">
              {clinic.address}, {clinic.city}
            </p>
          </aside>
        </div>

        {/* Internal SEO Links to Other Treatments */}
        {otherServices.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-bold text-slate-900">
              Other Dental Treatments
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {otherServices.map((item) => (
                <Link
                  key={item._id}
                  href={`/services/${item.slug}`}
                  className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-teal-300"
                >
                  <p className="text-xs font-semibold text-teal-700">
                    {item.category}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {item.name}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {item.duration} min • ₹{item.price.toLocaleString("en-IN")}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}