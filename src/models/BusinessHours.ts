import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDaySchedule {
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  isOpen: boolean;
  openTime: string; // "09:00"
  closeTime: string; // "19:00"
  breakStart?: string; // e.g., "13:00"
  breakEnd?: string; // e.g., "14:00"
}

export interface IBlockedDate {
  date: string; // "YYYY-MM-DD"
  reason?: string;
}

export interface IBusinessHours extends Document {
  clinicName: string;
  tagline: string;
  address: string;
  city: string;
  phone: string;
  whatsappNumber: string; // Country code + number without '+', e.g., "919876543210"
  slotInterval: number; // Minutes between slot start times (e.g., 30)
  weeklySchedule: IDaySchedule[];
  blockedDates: IBlockedDate[];
  updatedAt: Date;
}

const DayScheduleSchema = new Schema<IDaySchedule>(
  {
    dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
    isOpen: { type: Boolean, default: true },
    openTime: { type: String, required: true, default: "09:00" },
    closeTime: { type: String, required: true, default: "19:00" },
    breakStart: { type: String, default: "13:00" },
    breakEnd: { type: String, default: "14:00" },
  },
  { _id: false }
);

const BlockedDateSchema = new Schema<IBlockedDate>(
  {
    date: { type: String, required: true }, // YYYY-MM-DD
    reason: { type: String, trim: true, default: "Clinic Holiday" },
  },
  { _id: false }
);

const BusinessHoursSchema = new Schema<IBusinessHours>(
  {
    clinicName: {
      type: String,
      required: true,
      default: "Lumina Dental Care",
    },
    tagline: {
      type: String,
      default: "Modern Preventive & Cosmetic Dentistry",
    },
    address: {
      type: String,
      default: "2nd Floor, Mavoor Road, Near Focus Mall",
    },
    city: {
      type: String,
      default: "Kozhikode, Kerala",
    },
    phone: {
      type: String,
      default: "+91 98765 43210",
    },
    whatsappNumber: {
      type: String,
      required: true,
      default: "919876543210",
    },
    slotInterval: {
      type: Number,
      default: 30,
      min: 15,
      max: 120,
    },
    weeklySchedule: {
      type: [DayScheduleSchema],
      required: true,
    },
    blockedDates: {
      type: [BlockedDateSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export const BusinessHours: Model<IBusinessHours> =
  mongoose.models.BusinessHours ||
  mongoose.model<IBusinessHours>("BusinessHours", BusinessHoursSchema);