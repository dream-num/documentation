import { useId } from 'react'

export function ProjectSketch({ project }: { project: 'openworkspace' | 'officelab' | 'copilot' | 'cli' }) {
  const pattern = useId()
  const hatch = `url(#${pattern})`
  const paper = 'var(--paper)'
  const tint = 'var(--tint)'
  const accent = project === 'copilot' || project === 'openworkspace' ? 'var(--violet-ink)' : 'var(--green-ink)'

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 260 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none mx-auto h-auto w-full max-w-68 mask-[radial-gradient(ellipse_68%_68%,#000_65%,transparent)] text-(--drawing) [background:radial-gradient(circle,var(--dot)_0.7px,transparent_1px)_center/8px_8px] max-[760px]:absolute max-[760px]:top-1/2 max-[760px]:right-0 max-[760px]:max-h-24 max-[760px]:w-[38%] max-[760px]:-translate-y-1/2"
    >
      <defs>
        <pattern id={pattern} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" stroke="none" fill={tint} />
          <path d="M-1 1 1 -1M0 4 4 0M3 5 5 3" opacity=".6" strokeWidth=".7" />
        </pattern>
      </defs>
      <path d="M17 34h6m-3-3v6m17 57h6m-3-3v6M219 19h6m-3-3v6m12 61h6m-3-3v6" opacity=".55" />
      <g className="motion-safe:transition-transform motion-safe:duration-250 motion-safe:group-focus-within/project:-translate-y-1 motion-safe:group-hover/project:-translate-y-1">
        <rect x="54" y="21" width="158" height="84" rx="4" fill={hatch} />
        <rect x="50" y="17" width="158" height="84" rx="4" fill={paper} />
        <path d="M50 30h158" />
        <path d="M57 23.5h.1m4 0h.1m4 0h.1" strokeWidth="2.5" />
        {project === 'openworkspace' && (
          <>
            <path d="M51 31h19v69H54q-3 0-3-3Z" fill="var(--wash)" stroke="none" />
            <path d="M70 30v71" />
            <rect x="56" y="38" width="8" height="8" rx="1.5" fill={tint} />
            <rect x="56" y="51" width="8" height="8" rx="1.5" fill={paper} />
            <rect x="56" y="64" width="8" height="8" rx="1.5" fill={paper} />
            <rect x="56" y="77" width="8" height="8" rx="1.5" fill={paper} />
            <rect x="78" y="38" width="35" height="14" rx="2" fill={tint} />
            <path d="M83 43h14m-14 5h22" />
            <rect x="119" y="38" width="35" height="14" rx="2" fill={paper} />
            <path d="M124 43h16m-16 5h21" opacity=".75" />
            <rect x="160" y="38" width="39" height="14" rx="2" fill={paper} />
            <path d="M165 43h18m-18 5h25" opacity=".75" />
            <rect x="78" y="59" width="76" height="33" rx="2" fill={paper} />
            <path d="M78 68h76M78 76h76M78 84h76M103 59v33m26-33v33" opacity=".6" />
            <path d="M78 59h76v9H78z" fill={tint} />
            <g stroke={accent}>
              <rect x="160" y="59" width="39" height="33" rx="2" fill={accent} fillOpacity=".1" />
              <path d="M172 64q0 6 5 6-5 0-5 6 0-6-5-6 5 0 5-6Z" fill={accent} fillOpacity=".22" />
              <path d="M167 82h25m-25 5h16" strokeWidth="1.5" />
              <circle cx="190" cy="70" r="3" fill={paper} />
            </g>
          </>
        )}
        {project === 'officelab' && (
          <>
            <path d="M51 31h35v69H54q-3 0-3-3Z" fill="var(--wash)" stroke="none" />
            <path d="M86 30v71M58 40h18m-13 9h12m-12 9h16m-16 9h11m-11 9h15" />
            <path d="M58 49h.1m0 9h.1m0 9h.1m0 9h.1" strokeWidth="2.5" />
            <path d="M61 54h21v8H61Z" fill={tint} />
            <path d="M96 40h34" strokeWidth="2" />
            <path d="M96 49h46v42H96zM96 59h46m-46 10h46m-46 10h46M119 49v42" opacity=".65" />
            <path d="M96 49h46v10H96z" fill={tint} />
            <path d="M150 49h48v42h-48zM150 59h48m-48 10h48m-48 10h48M174 49v42" opacity=".65" />
            <path d="M150 49h48v10h-48z" fill={tint} />
            <g stroke={accent}>
              <rect x="136" y="36" width="31" height="8" rx="4" fill={accent} fillOpacity=".14" />
              <path d="m141 40 2 2 4-4m5 2h10" strokeWidth="1.4" />
              <rect x="150" y="69" width="24" height="10" fill={accent} fillOpacity=".18" strokeWidth="1.6" />
              <circle cx="184" cy="40" r="4" fill={paper} />
            </g>
            <circle cx="192" cy="40" r="4" fill={tint} />
          </>
        )}
        {project === 'copilot' && (
          <>
            <path d="M143 30v71M64 43h33" strokeWidth="1.8" />
            <path d="M64 50h63m-63 6h44M64 91h52" opacity=".7" />
            <rect x="64" y="73" width="10" height="10" fill={tint} />
            <rect x="81" y="66" width="10" height="17" fill={hatch} />
            <rect x="98" y="70" width="10" height="13" fill={tint} />
            <rect x="115" y="60" width="10" height="23" fill={hatch} />
            <path d="M162 39h36v12h-5v5l-5-5h-26Z" fill={tint} />
            <path d="M169 45h20m-25 18h27m-27 6h19" />
            <g stroke={accent}>
              <path d="M155 54q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9Z" fill={accent} fillOpacity=".15" />
              <path d="M184 86H138Q124 86 124 73" strokeDasharray="2 3" />
              <rect x="153" y="80" width="45" height="13" rx="3" fill={paper} />
              <path d="M158 84v5m32 0v-6m-3 3 3-3 3 3" />
            </g>
          </>
        )}
        {project === 'cli' && (
          <>
            <path d="m64 43 5 4-5 4m11 0h7" strokeWidth="1.8" />
            <text x="88" y="51" stroke="none" fill="currentColor" className="font-mono text-[10px] font-medium">
              univer doctor
            </text>
            <path d="M76 63h44m-44 9h32m-32 9h40" opacity=".75" />
            <g stroke={accent} strokeWidth="1.6">
              <path d="m64 62 2 2 4-4m-6 11 2 2 4-4m-6 11 2 2 4-4" />
              <path d="M136 72h29m-4-4 4 4-4 4" />
            </g>
            <path d="M176 49h18l9 9v28h-27Z" fill={tint} />
            <path d="M170 55h18l9 9v28h-27Z" fill={paper} />
            <path d="M188 55v9h9" fill={hatch} />
            <path d="M176 70h14m-14 6h14m-14 6h9" />
          </>
        )}
      </g>
    </svg>
  )
}
