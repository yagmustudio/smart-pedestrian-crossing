import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = `${site.name}: ${site.team.name}, ${site.course.name}, ${site.course.university}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Hex copies of the design tokens (globals.css); the image renderer cannot read CSS variables.
const ASPHALT = "#202326";
const ASPHALT_DEEP = "#16181A";
const PAINT = "#EDECE6";
const PAINT_WORN = "#A3A6A8";
const LIGHT_WALK = "#3FE0A5";

/** Zebra plane in perspective: bars converge on a vanishing point above the image centre. */
const VANISH = { x: 600, y: 250 };
const FAR_Y = 440;
const NEAR_Y = 630;
const BAR_W = 110;
const GAP_W = 90;
const scale = (FAR_Y - VANISH.y) / (NEAR_Y - VANISH.y);
const farX = (x: number) => VANISH.x + (x - VANISH.x) * scale;

const bars = Array.from({ length: 11 }, (_, i) => {
  const x0 = -455 + i * (BAR_W + GAP_W);
  const x1 = x0 + BAR_W;
  return `${farX(x0)},${FAR_Y} ${farX(x1)},${FAR_Y} ${x1},${NEAR_Y} ${x0},${NEAR_Y}`;
});

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: ASPHALT,
        color: PAINT,
      }}
    >
      <svg
        width={size.width}
        height={size.height}
        viewBox={`0 0 ${size.width} ${size.height}`}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        {bars.map((points) => (
          <polygon
            key={points}
            points={points}
            fill={PAINT}
            fillOpacity={0.88}
          />
        ))}
      </svg>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          padding: "72px 80px",
          gap: 28,
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 12,
            background: ASPHALT_DEEP,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Walking figure from Pictogram.tsx, lit like a walk lamp. */}
          <svg
            width={36}
            height={48}
            viewBox="0 0 24 32"
            fill="none"
            stroke={LIGHT_WALK}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle
              cx="13.6"
              cy="4.6"
              r="3.1"
              fill={LIGHT_WALK}
              stroke="none"
            />
            <path d="M13 10.6l-1.6 8.2" strokeWidth="4.8" />
            <path
              d="M13.2 11.4l3.6 3.8 2.6 2.4M12.4 11.6l-3.4 3.4-2.6 2.8"
              strokeWidth="2.5"
            />
            <path
              d="M11.6 19.2l3.6 4.8 1.8 5.6M11.2 19.4l-2.4 5-4 4.2"
              strokeWidth="3"
            />
          </svg>
        </div>
        <div
          style={{
            fontSize: 80,
            fontWeight: 800,
            letterSpacing: "-0.02em",
            lineHeight: 1,
          }}
        >
          {site.name}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 30,
            lineHeight: 1.35,
            color: PAINT_WORN,
          }}
        >
          <div>{site.team.name}</div>
          <div>{site.course.name}</div>
          <div>{site.course.university}</div>
        </div>
      </div>
    </div>,
    size,
  );
}
