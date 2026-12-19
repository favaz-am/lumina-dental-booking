export type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

export interface AdminBooking {
  _id: string;
  bookingId: string;
  serviceSnapshot: {
    name: string;
    slug: string;
    duration: number;
    price: number;
  };
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  isNewPatient: boolean;
  date: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  notes?: string;
  createdAt: string;
}

export interface AdminService {
  _id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  seoDescription: string;
  duration: number;
  price: number;
  isActive: boolean;
}

export interface AdminDaySchedule {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  breakStart: string;
  breakEnd: string;
}

export interface AdminBlockedDate {
  date: string;
  reason: string;
}

export interface AdminClinicHours {
  clinicName: string;
  tagline: string;
  address: string;
  city: string;
  phone: string;
  whatsappNumber: string;
  slotInterval: number;
  weeklySchedule: AdminDaySchedule[];
  blockedDates: AdminBlockedDate[];
}