"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[global-error]", { digest: error.digest });
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          fontFamily: "system-ui, sans-serif",
          padding: "1.5rem",
          textAlign: "center",
          backgroundColor: "#f4f6f9",
          color: "#0b1623",
        }}
      >
        <main>
          <h1 style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>
            Something went wrong
          </h1>
          <p style={{ marginBottom: "1.25rem", color: "#4e5d70" }}>
            Please try again. If the problem continues, contact us.
          </p>
          {error.digest ? (
            <p
              style={{
                fontSize: "0.8rem",
                opacity: 0.7,
                marginBottom: "1.25rem",
              }}
            >
              Reference: {error.digest}
            </p>
          ) : null}
          <button
            type="button"
            onClick={reset}
            style={{
              padding: "0.75rem 1.5rem",
              minHeight: 44,
              cursor: "pointer",
              backgroundColor: "#06182a",
              color: "#ffffff",
              border: "none",
              fontWeight: 600,
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
