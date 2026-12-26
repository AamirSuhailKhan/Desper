import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#17181A",
          borderRadius: 8,
        }}
      >
        <svg width="22" height="22" viewBox="0 0 64 64" fill="none">
          <polygon points="33,1 61,16 51.5,32 42,16" fill="#FFFFFF" />
          <polygon points="2,16 18,16 27,32 11,32" fill="#FFFFFF" />
          <polygon points="18.23,48 41.94,48 33,63 10,63" fill="#FFFFFF" />
          <polygon points="10,1 33,1 42,16 2,16" fill="#FFD426" />
          <polygon points="11,32 27,32 10,63 2,48" fill="#FFD426" />
          <polygon points="51.5,32 61,16 61,48 33,63" fill="#FFD426" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
