import { markSvg, wordmarkBox, wordmarkSvg } from "../../lib/brand";

const primaryColor = "oklch(71.33% 0.112 194.94)";
const dataUri = (svg: string) =>
  `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
const mark = dataUri(markSvg());
const wordmark = dataUri(wordmarkSvg());
const wordmarkWidth = 270;

// The picture shown when a page is shared, 1200 × 630.
export default function OG({ title, label }: { title: string; label: string }) {
  const fontSize = title.length > 34 ? 46 : title.length > 20 ? 54 : 64;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        width: "100%",
        height: "100%",
        padding: "0 72px",
        backgroundColor: "black",
      }}
    >
      <img src={mark} width={340} height={340} style={{ flexShrink: 0 }} />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: 656,
          marginLeft: 60,
        }}
      >
        <p
          style={{
            margin: 0,
            color: "white",
            fontFamily: "LXGWWenKai",
            fontSize,
            lineHeight: 1.4,
            wordBreak: "break-word",
          }}
        >
          {title}
        </p>
        <div style={{ display: "flex", alignItems: "center", marginTop: 40 }}>
          <img
            src={wordmark}
            width={wordmarkWidth}
            height={(wordmarkWidth * wordmarkBox.height) / wordmarkBox.width}
          />
          <span
            style={{
              marginLeft: 32,
              color: primaryColor,
              fontFamily: "LXGWWenKai",
              fontSize: 34,
            }}
          >
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}
