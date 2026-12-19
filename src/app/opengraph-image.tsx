import { ImageResponse } from "next/og";

export const alt = "Lumina Dental Care — Online Dental Appointment Booking";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0f172a",
          backgroundImage:
            "radial-gradient(circle at 85% 20%, rgba(20, 184, 166, 0.35), transparent 45%)",
          padding: "64px",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "14px",
              backgroundColor: "#0d9488",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 800,
            }}
          >
            L
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "26px", fontWeight: 700 }}>
              Lumina Dental Care
            </span>
            <span style={{ fontSize: "16px", color: "#5eead4" }}>
              Online Appointment Booking Platform
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.1,
              maxWidth: "920px",
            }}
          >
            Book Your Dental Visit in Under 60 Seconds
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#cbd5e1",
              maxWidth: "820px",
            }}
          >
            Real-time slot availability • Zero double bookings • Instant
            WhatsApp confirmation
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "16px",
            fontSize: "18px",
            fontWeight: 600,
          }}
        >
          <span
            style={{
              backgroundColor: "#14b8a6",
              color: "#042f2e",
              padding: "10px 22px",
              borderRadius: "999px",
            }}
          >
            No Login Required
          </span>
          <span
            style={{
              backgroundColor: "rgba(255,255,255,0.1)",
              color: "#e2e8f0",
              padding: "10px 22px",
              borderRadius: "999px",
            }}
          >
            Clinic Admin Dashboard Included
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}