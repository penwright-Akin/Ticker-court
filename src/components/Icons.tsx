/* One SVG icon family: 24px grid, 1.8 stroke, round caps.
   Filled variant used for the active tab. No emoji/glyph icons anywhere. */

type IconProps = { size?: number; filled?: boolean };

function base({ size = 24, filled = false }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: filled ? "currentColor" : "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
}

export function GavelIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m13.5 4.5 6 6M11 7l6-2.5L19.5 7 13.5 13zM8.5 9.5l6 6M4 20h9" />
      <path d="m12 12-7.5 7.5a1.8 1.8 0 0 1-2.5-2.5L9.5 9.5" fill="none" />
    </svg>
  );
}

export function ImageIcon(props: IconProps) {
  return (
    <svg {...base({ ...props, filled: false })} strokeWidth={props.filled ? 2.3 : 1.8}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <circle cx="9" cy="10" r="1.8" fill={props.filled ? "currentColor" : "none"} />
      <path d="m4.5 18 5-5 3 3 3.5-3.5 3.5 3.5" fill="none" />
    </svg>
  );
}

export function ScaleIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 4v13M7 20h10M12 7H5m7 0h7" fill="none" />
      <path d="M5 7 2.8 13a3.4 3.4 0 0 0 4.4 0L5 7ZM19 7l-2.2 6a3.4 3.4 0 0 0 4.4 0L19 7Z" />
      <circle cx="12" cy="4" r="1.4" />
    </svg>
  );
}

export function FolderIcon(props: IconProps) {
  return (
    <svg {...base({ ...props, filled: false })} strokeWidth={props.filled ? 2.3 : 1.8}>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8A2 2 0 0 1 21 9.5v8A2 2 0 0 1 19 19.5H5A2 2 0 0 1 3 17.5v-10Z" />
    </svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8L12 3.5Z" />
    </svg>
  );
}

export function FlameIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 3c.6 3.2-.8 4.8-2.2 6.4C8.5 10.9 7.5 12.2 7.5 14a4.5 4.5 0 0 0 9 0c0-1.5-.7-2.7-1.5-3.9-.3 1-.9 1.7-1.8 2.1.4-3-.2-6.4-1.2-9.2Z" />
    </svg>
  );
}

export function CheckIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m4.5 12.5 5 5 10-11" />
    </svg>
  );
}

export function ArrowUpIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 19V5m-6 6 6-6 6 6" />
    </svg>
  );
}
