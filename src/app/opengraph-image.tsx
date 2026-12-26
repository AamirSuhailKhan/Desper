import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";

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
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "#F4F5F6",
          color: "#17181A",
          fontFamily: "sans-serif",
          borderTop: "8px solid #FFD426",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 52,
                height: 52,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="52" height="52" viewBox="0 0 64 64" fill="none">
                <polygon points="33,1 61,16 51.5,32 42,16" fill="#17181A" />
                <polygon points="2,16 18,16 27,32 11,32" fill="#17181A" />
                <polygon points="18.23,48 41.94,48 33,63 10,63" fill="#17181A" />
                <polygon points="10,1 33,1 42,16 2,16" fill="#FFD426" />
                <polygon points="11,32 27,32 10,63 2,48" fill="#FFD426" />
                <polygon points="51.5,32 61,16 61,48 33,63" fill="#FFD426" />
              </svg>
            </div>
            <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.04em" }}>
              {BRAND.name}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "#17181A",
              borderRadius: 9999,
              padding: "10px 20px",
              fontSize: 19,
              fontWeight: 600,
              color: "#FFD426",
            }}
          >
            <span>WhatsApp workspace for sales teams</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 960 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 70,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: "-0.04em",
              color: "#17181A",
            }}
          >
            <span>More customers.</span>
            <span>Less busywork.</span>
          </div>
          <div style={{ fontSize: 26, lineHeight: 1.4, color: "#62666D" }}>
            Manage WhatsApp messages, organize customers, track sales, and follow up automatically
            — all from one simple workspace.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #DADCE0",
            paddingTop: 26,
            fontSize: 21,
            color: "#62666D",
          }}
        >
          <span>Messages · Customers · Sales · Follow-ups</span>
          <span
            style={{
              background: "#FFF5CC",
              border: "1px solid #F2C313",
              color: "#17181A",
              padding: "8px 18px",
              borderRadius: 9999,
              fontWeight: 700,
            }}
          >
            Plans from ₹499/mo · No Desper markup
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
