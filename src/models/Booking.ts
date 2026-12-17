import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

export interface IBooking extends Document {
  bookingId: string;
  serviceId: Types.ObjectId;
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
  date: string; // "YYYY-MM-DD"
  startTime: string; // "HH:mm" (24h, e.g., "10:30")
  endTime: string; // "HH:mm" (24h, e.g., "11:15")
  status: BookingStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    serviceId: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    serviceSnapshot: {
      name: { type: String, required: true },
      slug: { type: String, required: true },
      duration: { type: Number, required: true },
      price: { type: Number, required: true },
    },
    patientName: {
      type: String,
      required: [true, "Patient name is required"],
      trim: true,
    },
    patientPhone: {
      type: String,
      required: [true, "Patient phone is required"],
      trim: true,
    },
    patientEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    isNewPatient: {
      type: Boolean,
      default: true,
    },
    date: {
      type: String,
      required: true, // YYYY-MM-DD
    },
    startTime: {
      type: String,
      required: true, // HH:mm
    },
    endTime: {
      type: String,
      required: true, // HH:mm
    },
    status: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"],
      default: "PENDING",
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 300,
    },
  },
  { timestamps: true }
);

// Fast slot-availability queries by date and status
BookingSchema.index({ date: 1, status: 1 });

export const Booking: Model<IBooking> =
  mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema);