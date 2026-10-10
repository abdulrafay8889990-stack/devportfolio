import { ImageResponse } from "next/og";

export const alt = "Abdul Rafay — Full-Stack Web Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "radial-gradient(circle at 72% 42%, #562868 0%, #2a1139 38%, #0c0910 75%)",
          color: "#fff",
          fontFamily: "sans-serif",
          padding: 80,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 6, color: "#ad8fc1" }}>
            <div style={{ width: 12, height: 12, borderRadius: 12, background: "#91539c" }} />
            PORTFOLIO
          </div>
          <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: -5, lineHeight: 1, marginTop: 28 }}>Abdul Rafay</div>
          <div style={{ fontSize: 40, color: "rgba(255,255,255,0.7)", marginTop: 18 }}>Full-Stack Web Developer</div>
        </div>
        <div
          style={{
            position: "absolute",
            right: 90,
            top: 90,
            width: 220,
            height: 220,
            borderRadius: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #2a1139 0%, #3f2b60 25%, #562868 50%, #91539c 75%, #ad8fc1 100%)",
            boxShadow: "0 40px 120px rgba(145,83,156,0.6)",
            border: "2px solid rgba(255,255,255,0.18)",
          }}
        >
          <svg width="130" height="104" viewBox="0 0 40 32" fill="none">
            <g stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 29 L13 3 L23 29" />
              <path d="M7.6 19.5 H18.4" />
              <path d="M23 29 V3 H30 a6.5 6.5 0 0 1 0 13 H23" />
              <path d="M28.5 16 L36.5 29" />
            </g>
          </svg>
        </div>
      </div>
    ),
    size,
  );
}
