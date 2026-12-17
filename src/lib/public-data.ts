import { connectDB } from "@/lib/db";
import { Service } from "@/models/Service";
import { BusinessHours } from "@/models/BusinessHours";

export interface PublicService {
  _id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  seoDescription: string;
  duration: number;
  price: number;
}

export interface PublicDaySchedule {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  breakStart?: string;
  breakEnd?: string;
}

export interface PublicClinic {
  clinicName: string;
  tagline: string;
  address: string;
  city: string;
  phone: string;
  whatsappNumber: string;
  slotInterval: number;
  weeklySchedule: PublicDaySchedule[];
  blockedDates: { date: string; reason?: string }[];
}

export async function getActiveServices(): Promise<PublicService[]> {
  await connectDB();
  const docs = await Service.find({ isActive: true })
    .sort({ category: 1, price: 1 })
    .lean();

  return docs.map((s) => ({
    _id: String(s._id),
    name: s.name,
    slug: s.slug,
    category: s.category,
    description: s.description || "",
    seoDescription: s.seoDescription || "",
    duration: s.duration,
    price: s.price,
  }));
}

export async function getServiceBySlug(
  slug: string
): Promise<PublicService | null> {
  await connectDB();
  const doc = await Service.findOne({ slug, isActive: true }).lean();
  if (!doc) return null;

  return {
    _id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    category: doc.category,
    description: doc.description || "",
    seoDescription: doc.seoDescription || "",
    duration: doc.duration,
    price: doc.price,
  };
}

export async function getClinicProfile(): Promise<PublicClinic> {
  await connectDB();
  const doc = await BusinessHours.findOne().lean();

  if (!doc) {
    return {
      clinicName: "Lumina Dental Care",
      tagline: "Modern Preventive & Cosmetic Dentistry",
      address: "2nd Floor, Mavoor Road, Near Focus Mall",
      city: "Kozhikode, Kerala",
      phone: "+91 98765 43210",
      whatsappNumber: "919876543210",
      slotInterval: 30,
      weeklySchedule: [],
      blockedDates: [],
    };
  }

  return {
    clinicName: doc.clinicName,
    tagline: doc.tagline || "",
    address: doc.address || "",
    city: doc.city || "",
    phone: doc.phone || "",
    whatsappNumber: doc.whatsappNumber,
    slotInterval: doc.slotInterval,
    weeklySchedule: doc.weeklySchedule.map((d) => ({
      dayOfWeek: d.dayOfWeek,
      isOpen: d.isOpen,
      openTime: d.openTime,
      closeTime: d.closeTime,
      breakStart: d.breakStart || "",
      breakEnd: d.breakEnd || "",
    })),
    blockedDates: doc.blockedDates.map((b) => ({
      date: b.date,
      reason: b.reason || "",
    })),
  };
}