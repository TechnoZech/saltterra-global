import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#102C46" }}>
        <svg width={116} height={116} viewBox="0 0 64 64">
          <path d="M32 6 56 19 32 32 8 19Z" fill="#B89B63" />
          <path d="M8 19 32 32v26L8 45Z" fill="#ffffff" />
          <path d="M56 19 32 32v26l24-13Z" fill="#4A7AA0" />
        </svg>
      </div>
    ),
    size,
  );
}
