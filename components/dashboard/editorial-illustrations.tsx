import type { SVGProps } from "react";

export function EditorialHomeIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      {/* Soft warm sun halo */}
      <circle
        cx="132"
        cy="34"
        r="20"
        className="fill-amber-700/12 dark:fill-amber-300/12"
      />
      {/* Horizon line */}
      <path
        d="M14 96H166"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.35"
      />
      {/* Architectural pitched roof */}
      <path
        d="M36 58L82 24L128 58"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* House body */}
      <path
        d="M48 50V96H116V50"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Arch doorway */}
      <path
        d="M74 96V74C74 69.58 77.58 66 82 66C86.42 66 90 69.58 90 74V96"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Minimal window */}
      <circle
        cx="82"
        cy="47"
        r="6"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      {/* Botanical stem */}
      <path
        d="M142 96C142 82 146 72 152 64"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d="M144 82C138 80 135 75 136 70C141 71 144 75 144 82Z"
        stroke="currentColor"
        strokeWidth="1.1"
        opacity="0.6"
      />
      <path
        d="M148 73C154 71 157 66 156 61C151 62 148 66 148 73Z"
        stroke="currentColor"
        strokeWidth="1.1"
        opacity="0.6"
      />
    </svg>
  );
}
