import { z } from "zod";

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
const optionalTimeSchema = z.union([z.literal(""), z.string().regex(timeRegex, "Use HH:mm format")]);
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export const updateBookingSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]).optional(),
  notes: z.string().trim().max(300, "Notes cannot exceed 300 characters").optional(),
});

export const adminServiceSchema = z.object({
  name: z.string().trim().min(2, "Treatment name is required").max(100),
  slug: z.string().trim().max(120).optional().default(""),
  category: z.string().trim().min(2, "Category is required").max(60),
  description: z.string().trim().max(500).optional().default(""),
  seoDescription: z.string().trim().max(160, "Keep SEO description under 160 characters").optional().default(""),
  duration: z.coerce.number().int().min(15, "Minimum 15 minutes").max(240, "Maximum 240 minutes"),
  price: z.coerce.number().min(0, "Price cannot be negative").max(500000),
  isActive: z.boolean().optional().default(true),
});

export const dayScheduleSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  isOpen: z.boolean(),
  openTime: z.string().regex(timeRegex, "Invalid open time"),
  closeTime: z.string().regex(timeRegex, "Invalid close time"),
  breakStart: optionalTimeSchema.optional().default(""),
  breakEnd: optionalTimeSchema.optional().default(""),
});

export const blockedDateSchema = z.object({
  date: z.string().regex(dateRegex, "Date must be YYYY-MM-DD"),
  reason: z.string().trim().max(120).optional().default("Clinic Holiday"),
});

export const adminHoursSchema = z.object({
  clinicName: z.string().trim().min(2, "Clinic name is required").max(100),
  tagline: z.string().trim().max(160).optional().default(""),
  address: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().max(100).optional().default(""),
  phone: z.string().trim().min(7, "Phone is required").max(30),
  whatsappNumber: z
    .string()
    .trim()
    .refine((val) => {
      const digits = val.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15;
    }, "Enter a valid WhatsApp number with country code (e.g., 919876543210)"),
  slotInterval: z.coerce.number().int().min(15).max(120),
  weeklySchedule: z.array(dayScheduleSchema).length(7, "Must provide all 7 days"),
  blockedDates: z.array(blockedDateSchema).default([]),
});