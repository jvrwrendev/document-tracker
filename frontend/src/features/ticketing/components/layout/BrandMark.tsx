export function BrandMark({ size = 38 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      role="img"
      aria-label="ITSD emblem"
      className="brand-mark"
    >
      <rect width="44" height="44" rx="11" fill="#F2C230" />
      <path
        d="M12 13.5 22 30.5 32 13.5"
        stroke="#17243F"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 13.5H7M32 13.5h5" stroke="#17243F" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="6" cy="13.5" r="2" fill="#17243F" />
      <circle cx="38" cy="13.5" r="2" fill="#17243F" />
      <circle cx="22" cy="30.5" r="2.4" fill="#17243F" stroke="#F2C230" strokeWidth="1" />
    </svg>
  )
}
