/**
 * Pip, the app's NYC pigeon. Shows up only on the welcome screen and while
 * the AI is picking places; the rest of the app uses plain place icons.
 */
export function Pigeon({ size = 120, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <g stroke="#151515" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M52 98v10M48 108h8M68 98v10M64 108h8" fill="none" stroke="#E8874A" strokeWidth="3" />
        <path d="M88 76l22 4-20 12Z" fill="#9AA3B2" />
        <ellipse cx="62" cy="76" rx="34" ry="26" fill="#C3CAD6" />
        <path d="M50 70q20-10 36 6q-16 14-36 4Z" fill="#A3ACBB" />
        <circle cx="46" cy="42" r="21" fill="#B3BBC8" />
        <path d="M31 55q15 11 31 2l3 9q-18 9-35-1Z" fill="#9FD6B5" />
        <path d="M27 40l-12 5 12 5Z" fill="#F5B98A" />
        <path d="M36 38q4-5 8 0" fill="none" />
      </g>
      <ellipse cx="38" cy="47" rx="4.5" ry="2.6" fill="#FF9DBB" opacity="0.9" />
      <path d="M52 30q3-6 9-6" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
    </svg>
  );
}
