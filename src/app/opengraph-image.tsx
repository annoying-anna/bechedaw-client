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
          background: "#14110F",
          color: "#FFF8E7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "12px",
              background: "#FFB703",
              border: "3px solid #FFF8E7",
              color: "#14110F",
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
            Bechedaw<span style={{ color: "#E63946" }}>.com</span>
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              alignSelf: "flex-start",
              padding: "8px 18px",
              borderRadius: "12px",
              border: "2px solid #FFB703",
              background: "#1F1A17",
              color: "#FFB703",
              fontSize: "20px",
              fontWeight: 700,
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
