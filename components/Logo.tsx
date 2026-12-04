export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#15171C" />
      <circle cx="9.5" cy="10.5" r="2.2" fill="#3FC495" />
      <circle cx="9.5" cy="16" r="2.2" fill="#3FC495" />
      <circle cx="9.5" cy="21.5" r="2.2" fill="#5C6068" />
      <path d="M14.5 10.5h9M14.5 16h9M14.5 21.5h6" stroke="#F5F4EF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-[17px] font-bold tracking-tight">LeadMapper</span>
    </span>
  )
}
