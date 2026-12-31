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
          backgroundColor: "#F5F6F8",
          color: "#141518",
        }}
      >
        <div
          style={{
            maxWidth: "460px",
            width: "100%",
            borderRadius: "24px",
            border: "1px solid #DCE0E8",
            backgroundColor: "#FFFFFF",
            padding: "40px 32px",
            boxShadow: "0 20px 50px -24px rgba(20,21,24,0.14)",
          }}
        >
          <p
            style={{
              margin: "0 0 12px",
              fontSize: "20px",
              fontWeight: 600,
              letterSpacing: "-0.03em",
              color: "#141518",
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
              color: "#52555E",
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
                backgroundColor: "#FACC15",
                color: "#141518",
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
                border: "1px solid #D4DAE4",
                backgroundColor: "#E8ECF2",
                color: "#141518",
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
