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
          backgroundColor: "#F4F4F5",
          color: "#131417",
        }}
      >
        <div
          style={{
            maxWidth: "460px",
            width: "100%",
            borderRadius: "24px",
            border: "1px solid #D7D8DC",
            backgroundColor: "#FFFFFF",
            padding: "40px 32px",
            boxShadow: "0 20px 50px -24px rgba(19,20,23,0.14)",
          }}
        >
          <p
            style={{
              margin: "0 0 12px",
              fontSize: "20px",
              fontWeight: 600,
              letterSpacing: "-0.03em",
              color: "#131417",
            }}
          >
            Desper
          </p>
          <h1
            style={{
              margin: "0 0 10px",
              fontSize: "26px",
              lineHeight: 1.15,
              fontWeight: 500,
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
              color: "#46494F",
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
                backgroundColor: "#F5B700",
                color: "#131417",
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
                border: "1px solid #C8CAD0",
                backgroundColor: "#E9EAEC",
                color: "#131417",
                fontSize: "14px",
                fontWeight: 500,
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
