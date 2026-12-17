import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { Service } from "@/models/Service";
import { BusinessHours } from "@/models/BusinessHours";
import { AdminUser } from "@/models/AdminUser";
import { Booking } from "@/models/Booking";

function formatDateYYYYMMDD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getNextOpenDate(daysAhead = 1): string {
  const target = new Date();
  target.setDate(target.getDate() + daysAhead);
  // Skip Sunday (0) since clinic is closed on Sundays
  if (target.getDay() === 0) {
    target.setDate(target.getDate() + 1);
  }
  return formatDateYYYYMMDD(target);
}

const DENTAL_SERVICES = [
  {
    name: "Dental Consultation & Digital X-Ray",
    slug: "dental-consultation-digital-xray",
    category: "General Dentistry",
    description:
      "Comprehensive oral examination, gum health check, and low-radiation digital X-ray with a personalized treatment plan.",
    seoDescription:
      "Book a comprehensive dental consultation and digital X-ray at Lumina Dental Care, Kozhikode. Instant online appointment booking.",
    duration: 30,
    price: 500,
    isActive: true,
  },
  {
    name: "Ultrasonic Scaling & Polishing",
    slug: "ultrasonic-scaling-polishing",
    category: "Preventive Care",
    description:
      "Gentle ultrasonic plaque and tartar removal followed by enamel polishing for fresher breath and healthier gums.",
    seoDescription:
      "Professional teeth cleaning, ultrasonic scaling, and polishing in Kozhikode. Painless preventive dental care at Lumina Dental Care.",
    duration: 45,
    price: 1200,
    isActive: true,
  },
  {
    name: "Tooth-Colored Composite Filling",
    slug: "tooth-colored-composite-filling",
    category: "Restorative Dentistry",
    description:
      "Natural-looking, mercury-free composite resin restoration to repair cavities and chipped teeth seamlessly.",
    seoDescription:
      "Natural tooth-colored cavity fillings at Lumina Dental Care. Durable, pain-free composite restorations booked online in seconds.",
    duration: 45,
    price: 1500,
    isActive: true,
  },
  {
    name: "Root Canal Treatment (Single Sitting)",
    slug: "root-canal-treatment",
    category: "Endodontics",
    description:
      "Painless rotary endodontic root canal therapy under local anesthesia to save infected teeth and relieve toothache.",
    seoDescription:
      "Painless single-sitting root canal treatment in Kozhikode by experienced dentists at Lumina Dental Care. Book your slot online.",
    duration: 60,
    price: 4500,
    isActive: true,
  },
  {
    name: "In-Clinic Teeth Whitening",
    slug: "in-clinic-teeth-whitening",
    category: "Cosmetic Dentistry",
    description:
      "Safe, enamel-friendly LED teeth whitening session that brightens your smile by up to 4 shades in a single visit.",
    seoDescription:
      "Get a brighter smile with professional LED teeth whitening at Lumina Dental Care, Kozhikode. Safe, fast cosmetic dentistry.",
    duration: 60,
    price: 5500,
    isActive: true,
  },
  {
    name: "Clear Aligners & Braces Consultation",
    slug: "clear-aligners-braces-consultation",
    category: "Orthodontics",
    description:
      "3D bite assessment and customized orthodontic roadmap comparing invisible aligners and ceramic braces.",
    seoDescription:
      "Book an invisible aligners and braces consultation in Kozhikode. Personalized orthodontic planning at Lumina Dental Care.",
    duration: 30,
    price: 600,
    isActive: true,
  },
];

async function seed() {
  try {
    console.log("Connecting to MongoDB...");
    await connectDB();

    // 1. Seed Dental Treatments (upsert by slug)
    for (const item of DENTAL_SERVICES) {
      await Service.findOneAndUpdate(
        { slug: item.slug },
        { $set: item },
        { upsert: true, returnDocument: "after" }
      );
    }
    console.log(`Seeded ${DENTAL_SERVICES.length} dental treatments.`);

    // 2. Seed Clinic Business Hours (only create if missing so admin edits persist)
    const existingHours = await BusinessHours.findOne();
    const sampleHolidayDate = getNextOpenDate(10);

    if (!existingHours) {
      const weeklySchedule = [
        { dayOfWeek: 0, isOpen: false, openTime: "09:00", closeTime: "19:00", breakStart: "", breakEnd: "" }, // Sunday
        { dayOfWeek: 1, isOpen: true, openTime: "09:00", closeTime: "19:00", breakStart: "13:00", breakEnd: "14:00" }, // Monday
        { dayOfWeek: 2, isOpen: true, openTime: "09:00", closeTime: "19:00", breakStart: "13:00", breakEnd: "14:00" }, // Tuesday
        { dayOfWeek: 3, isOpen: true, openTime: "09:00", closeTime: "19:00", breakStart: "13:00", breakEnd: "14:00" }, // Wednesday
        { dayOfWeek: 4, isOpen: true, openTime: "09:00", closeTime: "19:00", breakStart: "13:00", breakEnd: "14:00" }, // Thursday
        { dayOfWeek: 5, isOpen: true, openTime: "09:00", closeTime: "19:00", breakStart: "13:00", breakEnd: "14:00" }, // Friday
        { dayOfWeek: 6, isOpen: true, openTime: "09:30", closeTime: "17:00", breakStart: "13:00", breakEnd: "14:00" }, // Saturday
      ];

      await BusinessHours.create({
        clinicName: "Lumina Dental Care",
        tagline: "Modern Preventive & Cosmetic Dentistry",
        address: "2nd Floor, Mavoor Road, Near Focus Mall",
        city: "Kozhikode, Kerala",
        phone: "+91 98765 43210",
        whatsappNumber: "919876543210",
        slotInterval: 30,
        weeklySchedule,
        blockedDates: [
          {
            date: sampleHolidayDate,
            reason: "Clinic Equipment Sterilization & Maintenance",
          },
        ],
      });
      console.log(`Seeded Clinic BusinessHours (blocked date: ${sampleHolidayDate}).`);
    } else {
      console.log("BusinessHours already exists — skipping.");
    }

    // 3. Seed Demo Admin User
    const demoEmail = "admin@luminadental.com";
    const existingAdmin = await AdminUser.findOne({ email: demoEmail });

    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash("Admin@1234", 10);
      await AdminUser.create({
        name: "Dr. Ananya Menon (Demo Admin)",
        email: demoEmail,
        passwordHash,
        role: "ADMIN",
      });
      console.log("Seeded Demo Admin (admin@luminadental.com / Admin@1234).");
    } else {
      console.log("Demo Admin already exists — skipping.");
    }

    // 4. Seed 2 Sample Bookings for testing slot availability
    const sampleDate = getNextOpenDate(1);
    const scalingService = await Service.findOne({ slug: "ultrasonic-scaling-polishing" });
    const consultService = await Service.findOne({ slug: "dental-consultation-digital-xray" });

    if (scalingService && consultService) {
      await Booking.findOneAndUpdate(
        { bookingId: "LUM-10001" },
        {
          $setOnInsert: {
            bookingId: "LUM-10001",
            serviceId: scalingService._id,
            serviceSnapshot: {
              name: scalingService.name,
              slug: scalingService.slug,
              duration: scalingService.duration,
              price: scalingService.price,
            },
            patientName: "Rahul Nair",
            patientPhone: "9847012345",
            patientEmail: "rahul.nair@example.com",
            isNewPatient: true,
            date: sampleDate,
            startTime: "10:00",
            endTime: "10:45",
            status: "CONFIRMED",
            notes: "Mild gum sensitivity on lower right side.",
          },
        },
        { upsert: true }
      );

      await Booking.findOneAndUpdate(
        { bookingId: "LUM-10002" },
        {
          $setOnInsert: {
            bookingId: "LUM-10002",
            serviceId: consultService._id,
            serviceSnapshot: {
              name: consultService.name,
              slug: consultService.slug,
              duration: consultService.duration,
              price: consultService.price,
            },
            patientName: "Fathima Zuhra",
            patientPhone: "9895098765",
            isNewPatient: false,
            date: sampleDate,
            startTime: "11:30",
            endTime: "12:00",
            status: "CANCELLED",
            notes: "Rescheduling for next week.",
          },
        },
        { upsert: true }
      );

      console.log(`Seeded 2 sample bookings on ${sampleDate} (10:00 CONFIRMED, 11:30 CANCELLED).`);
    }

    console.log("Seed completed successfully!");
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();