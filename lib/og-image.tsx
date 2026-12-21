import { ImageResponse } from "next/og";
import { SITE_NAME } from "./site";

export const ogAlt = "BestCrimeReads.com — curated 4.5+ star crime, mystery, and noir fiction";
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

export function createOgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(145deg, #1E1B18 0%, #3B2417 58%, #2A180F 100%)",
          color: "#FAF8F5",
          padding: "64px 72px",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 12,
              background: "#3B2417",
              border: "2px solid #C88A2E",
              color: "#C88A2E",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 44,
              fontWeight: 700,
            }}
          >
            B
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 28, color: "#C88A2E", letterSpacing: 1 }}>{SITE_NAME}</div>
            <div style={{ fontSize: 20, color: "#F1ECE4", marginTop: 4 }}>All Books 4.5 Stars Or Better</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 64, lineHeight: 1.1, fontWeight: 700, maxWidth: 980 }}>
            Curated 4.5+ Star Crime, Mystery & Noir
          </div>
          <div style={{ fontSize: 28, color: "#F1ECE4", maxWidth: 900, lineHeight: 1.35 }}>
            Highest-rated detective and noir novels for readers who refuse to waste a night on a 3-star thriller.
          </div>
        </div>
        <div style={{ display: "flex", color: "#C88A2E", fontSize: 22, letterSpacing: 2 }}>
          MYSTERY · CRIME · DETECTIVE · NOIR
        </div>
      </div>
    ),
    { ...ogSize }
  );
}
