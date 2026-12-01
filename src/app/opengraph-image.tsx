import { ImageResponse } from "next/og";

export const alt = "SaltTerra Global — Connecting Quality Salt from India to the World.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function Mark({ s = 96 }: { s?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 64 64">
      <path d="M32 6 56 19 32 32 8 19Z" fill="#B89B63" />
      <path d="M8 19 32 32v26L8 45Z" fill="#ffffff" />
      <path d="M56 19 32 32v26l24-13Z" fill="#4A7AA0" />
    </svg>
  );
}

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#102C46",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Mark />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: 2 }}>SALTTERRA</div>
            <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: 12, color: "#D8C49B" }}>GLOBAL</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ width: 80, height: 4, background: "#B89B63", marginBottom: 28 }} />
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.08, maxWidth: 940 }}>
            Connecting Quality Salt from India to the World.
          </div>
          <div style={{ marginTop: 24, fontSize: 28, color: "rgba(255,255,255,0.72)" }}>
            Edible · Industrial · Tablet Salt — Kutch, Gujarat, India
          </div>
        </div>
      </div>
    ),
    size,
  );
}
