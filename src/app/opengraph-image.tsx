import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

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
          padding: "64px",
          background: "#14213D",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              background: "#FCA311",
              color: "#14213D",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "30px",
              fontWeight: 800,
            }}
          >
            B
          </div>
          <span style={{ fontSize: "32px", fontWeight: 700 }}>
            Bechedaw.com
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              width: "fit-content",
              padding: "8px 18px",
              borderRadius: "999px",
              background: "rgba(252, 163, 17, 0.18)",
              color: "#FCA311",
              fontSize: "20px",
              fontWeight: 600,
            }}
          >
            Verified Pre-Owned Community Marketplace
          </div>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.15,
              maxWidth: "960px",
            }}
          >
            Buy &amp; Sell Pre-Owned Goods with Real Trust.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "32px",
            fontSize: "22px",
            color: "#CBD5E1",
          }}
        >
          <span>Approved Sellers</span>
          <span>&bull;</span>
          <span>Moderated Listings</span>
          <span>&bull;</span>
          <span>Stripe Checkout</span>
          <span>&bull;</span>
          <span>AI Discovery</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
