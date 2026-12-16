import type { SVGProps } from "react";

type PictogramProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  figure: "walking" | "standing";
};

/**
 * Pedestrian figures drawn for this site, in the spirit of standard signal
 * pictograms. They fill with `currentColor` and are decorative by default.
 */
export function Pictogram({ figure, ...props }: PictogramProps) {
  return (
    <svg
      viewBox="0 0 24 32"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {figure === "standing" ? (
        <>
          <circle cx="12" cy="4.6" r="3.1" fill="currentColor" stroke="none" />
          <path d="M12 10.4v8.8" strokeWidth="5.2" />
          <path d="M8 11.2l-.6 7.6M16 11.2l.6 7.6" strokeWidth="2.6" />
          <path d="M10.4 19.6v9.6M13.6 19.6v9.6" strokeWidth="3.2" />
        </>
      ) : (
        <>
          <circle
            cx="13.6"
            cy="4.6"
            r="3.1"
            fill="currentColor"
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
        </>
      )}
    </svg>
  );
}
