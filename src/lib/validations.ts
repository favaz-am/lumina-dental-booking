import { z } from "zod";

const objectIdRegex = /^[a-fA-F0-9]{24}$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const slotsQuerySchema = z.object({
  date: z
    .string()
    .regex(dateRegex, "Date must be in YYYY-MM-DD format"),
  serviceId: z
    .string()
    .regex(objectIdRegex, "Invalid treatment ID"),
});

export const createBookingSchema = z.object({
  serviceId: z
    .string()
    .regex(objectIdRegex, "Please select a valid treatment"),
  date: z
    .string()
    .regex(dateRegex, "Please select a valid date (YYYY-MM-DD)"),
  startTime: z
    .string()
    .regex(timeRegex, "Please select a valid time slot (HH:mm)"),
  patientName: z
    .string()
    .trim()
    .min(2, "Patient name must be at least 2 characters")
    .max(80, "Patient name is too long"),
  patientPhone: z
    .string()
    .trim()
    .refine((val) => {
      const digits = val.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15;
    }, "Enter a valid phone number (10-15 digits)"),
  patientEmail: z
    .union([
      z.literal(""),
      z.string().trim().email("Enter a valid email address"),
    ])
    .optional(),
  isNewPatient: z.boolean().default(true),
  notes: z
    .string()
    .trim()
    .max(300, "Notes cannot exceed 300 characters")
    .optional()
    .default(""),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

/** Turn Zod issues into a clean { fieldName: "Error message" } map */
export function formatZodErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path.join(".") || "form";
    if (!fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return fieldErrors;
}