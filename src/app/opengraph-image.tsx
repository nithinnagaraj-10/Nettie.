import { ImageResponse } from "next/og";

export const alt = "NETTIE. — free, private online tools for PDFs, images and more";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#F4F0E6",
          color: "#141517",
        }}
      >
        <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 4, color: "#9E8A63" }}>NETTIE.</div>
        <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.05, marginTop: 24, maxWidth: 950 }}>
          Simple tools for everyday digital work.
        </div>
        <div style={{ fontSize: 32, marginTop: 32, color: "#64676E" }}>
          PDF · Images · QR · Text · Calculators · Developer — free, private, in your browser.
        </div>
      </div>
    ),
    size
  );
}
