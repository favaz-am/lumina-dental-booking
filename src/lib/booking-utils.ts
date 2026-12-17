import crypto from "crypto";
import { Booking } from "@/models/Booking";
import { formatTo12Hour } from "@/lib/slots";

/** Generate a unique human-friendly Booking ID like "LUM-48291" */
export async function generateUniqueBookingId(): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const randomNum = crypto.randomInt(10000, 99999);
    const bookingId = `LUM-${randomNum}`;
    const exists = await Booking.exists({ bookingId });
    if (!exists) {
      return bookingId;
    }
  }

  // Fallback with timestamp suffix if 5 collisions occur
  const fallback = Date.now().toString().slice(-6);
  return `LUM-${fallback}`;
}

interface WhatsAppParams {
  whatsappNumber: string;
  clinicName: string;
  bookingId: string;
  serviceName: string;
  date: string;
  startTime: string;
  patientName: string;
  price: number;
}

/** Build a pre-filled WhatsApp confirmation link (wa.me) */
export function buildWhatsAppBookingUrl(params: WhatsAppParams): string {
  const cleanNumber = params.whatsappNumber.replace(/\D/g, "");
  const formattedTime = formatTo12Hour(params.startTime);

  const message = [
    `Hello ${params.clinicName},`,
    `I just booked an appointment online. Here are my details:`,
    ``,
    `• Booking ID: ${params.bookingId}`,
    `• Patient: ${params.patientName}`,
    `• Treatment: ${params.serviceName}`,
    `• Date: ${params.date}`,
    `• Time: ${formattedTime}`,
    `• Fee: ₹${params.price}`,
    ``,
    `Please confirm my appointment slot. Thank you!`,
  ].join("\n");

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}