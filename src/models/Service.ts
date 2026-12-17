import mongoose, { Schema, Document, Model } from "mongoose";

export interface IService extends Document {
  name: string;
  slug: string; 
  category: string;
  description: string;
  seoDescription: string;
  duration: number;
  price: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    name: {
      type: String,
      required: [true, "Treatment name is required"],
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: [true, "SEO slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      default: "General Dentistry",
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
    seoDescription: {
      type: String,
      trim: true,
      default: "",
      maxlength: 160,
    },
    duration: {
      type: Number,
      required: [true, "Duration is required"],
      min: [15, "Minimum duration is 15 minutes"],
      max: [240, "Maximum duration is 4 hours"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Service: Model<IService> =
  mongoose.models.Service || mongoose.model<IService>("Service", ServiceSchema);