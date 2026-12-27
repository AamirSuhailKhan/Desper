"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          textAlign: "center",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          backgroundColor: "#F4F5F6",
          color: "#17181A",
        }}
      >
        <div
          style={{
            maxWidth: "460px",
            width: "100%",
            borderRadius: "16px",
            border: "1px solid #DADCE0",
            backgroundColor: "#FFFFFF",
            padding: "40px 32px",
            boxShadow: "0 1px 3px rgba(23,24,26,0.06)",
          }}
        >
          <p
            style={{
              margin: "0 0 12px",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              color: "#17181A",
            }}
          >
            Desper
          </p>
          <h1
            style={{
              margin: "0 0 10px",
              fontSize: "26px",
              lineHeight: 1.2,
              fontWeight: 700,
              letterSpacing: "-0.03em",
            }}
          >
            Something went wrong.
          </h1>
          <p
            style={{
              margin: "0 0 28px",
              fontSize: "14px",
              lineHeight: 1.6,
              color: "#62666D",
            }}
          >
            Please try again in a moment. Your customer messages and saved workspace records remain safe.
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                height: "42px",
                padding: "0 22px",
                borderRadius: "9999px",
                border: "none",
                backgroundColor: "#FFD426",
                color: "#17181A",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                height: "42px",
                padding: "0 22px",
                borderRadius: "9999px",
                border: "1px solid #DADCE0",
                backgroundColor: "#E4E7EB",
                color: "#17181A",
                fontSize: "14px",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Go home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
