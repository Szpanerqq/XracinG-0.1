export function QuattroLogo({ size = 44 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-label="Audi Sport Quattro S1"
      className="shrink-0"
    >
      <rect width="64" height="64" rx="10" fill="#141820" />
      <path d="M10 18 L54 18 L51 24 L13 24 Z" fill="#f5c400" />
      <path
        d="M17 22 L47 22 L51 33 L13 33 Z"
        fill="#232830"
        stroke="#ffffff"
        strokeWidth="2"
      />
      <path d="M8 33 L56 33 L58 46 L6 46 Z" fill="#ffffff" />
      <path d="M6 40 L20 33 L26 33 L12 46 Z" fill="#f5c400" />
      <path d="M14 46 L28 33 L33 33 L19 46 Z" fill="#777b82" />
      <path d="M21 46 L35 33 L39 33 L25 46 Z" fill="#111317" />
      <rect x="21" y="36" width="22" height="8" rx="1" fill="#111317" />
      <circle cx="27.5" cy="40" r="2.1" fill="none" stroke="#e5e7eb" strokeWidth="1.1" />
      <circle cx="30.5" cy="40" r="2.1" fill="none" stroke="#e5e7eb" strokeWidth="1.1" />
      <circle cx="33.5" cy="40" r="2.1" fill="none" stroke="#e5e7eb" strokeWidth="1.1" />
      <circle cx="36.5" cy="40" r="2.1" fill="none" stroke="#e5e7eb" strokeWidth="1.1" />
      <rect x="9" y="35" width="10" height="5" rx="1" fill="#fef08a" />
      <rect x="45" y="35" width="10" height="5" rx="1" fill="#fef08a" />
      <circle cx="23" cy="46" r="3" fill="#fde047" stroke="#111" strokeWidth="1" />
      <circle cx="29" cy="46" r="3" fill="#fde047" stroke="#111" strokeWidth="1" />
      <circle cx="35" cy="46" r="3" fill="#fde047" stroke="#111" strokeWidth="1" />
      <circle cx="41" cy="46" r="3" fill="#fde047" stroke="#111" strokeWidth="1" />
      <rect x="8" y="46" width="9" height="8" rx="2" fill="#090a0c" />
      <rect x="47" y="46" width="9" height="8" rx="2" fill="#090a0c" />
    </svg>
  );
}
