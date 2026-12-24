import type { ReactNode } from 'react'
import { clsx } from '@/lib/clsx'
import type { Product, sdkSections } from './office-links'

type Sdk = (typeof sdkSections)[number]
export type NavigationScene = Product | Sdk['id'] | Sdk['items'][number]['label']

const paper = 'var(--paper)'
const tint = 'var(--tint)'
const accent = 'var(--scene-color)'
const wash = 'color-mix(in srgb, var(--scene-color) 15%, var(--paper))'

// These are cropped views of the editor surface. Keep the title area at the top left quiet.
const scenes: Record<NavigationScene, ReactNode> = {
  sheets: (
    <>
      <rect x="44" y="22" width="207" height="130" rx="6" fill={paper} />
      <path d="M44 44V28q0-6 6-6h193v22H68v92H44Z" fill={tint} />
      <path d="M44 66h198M44 88h198M44 110h198M110 22v106m42-106v106m42-106v106" opacity=".7" />
      <path d="M85 33h8m34 0h8m34 0h8M54 55h4m-4 22h4m-4 22h4" strokeWidth="2" />
      <path d="M110 66h84v22h-84Z" fill={accent} fillOpacity=".16" stroke={accent} strokeWidth="1.8" />
      <path d="M190 84h8v8h-8Z" fill={accent} stroke={paper} />
      <path d="m167 80 10 27 4-13 13-4Z" fill={paper} strokeWidth="1.9" />
    </>
  ),
  docs: (
    <>
      <rect x="83" y="8" width="122" height="143" rx="6" fill={tint} />
      <rect x="69" y="21" width="123" height="136" rx="5" fill={paper} />
      <path d="M88 51V40h30v11m-15-11v26m-7 0h14" strokeWidth="3" />
      <path d="M133 49h36m-36 13h25M88 80h81m-81 12h66m-66 12h48" />
      <path d="M131 73h39v14h-39Z" stroke="none" fill={accent} fillOpacity=".26" />
      <g stroke={accent} strokeWidth="1.7">
        <path d="m151 105 5-19 53-53q3-3 6 0l8 8q3 3 0 6l-53 53Z" fill={wash} />
        <path d="m156 86 14 14m29-57 14 14" />
        <path d="m151 105 2-8 6 6Z" fill={accent} />
      </g>
    </>
  ),
  slides: (
    <>
      <rect x="41" y="20" width="193" height="99" rx="4" fill={paper} />
      <path d="M42 21h184v14H42Z" fill={tint} />
      <path d="M55 28h.1m7 0h.1m7 0h.1" strokeWidth="3" />
      <path d="M66 60h43" strokeWidth="3" />
      <path d="M66 74h60m-60 10h48m-48 10h34" />
      <path d="M170 48a33 33 0 1 0 33 33h-33Z" fill={tint} />
      <path d="m170 81-23 23" />
      <path d="M177 41a33 33 0 0 1 33 33h-33Z" fill={wash} stroke={accent} strokeWidth="1.7" />
    </>
  ),
  bases: (
    <>
      <rect x="97" y="22" width="151" height="100" rx="6" fill={paper} />
      <rect x="77" y="39" width="151" height="100" rx="6" fill={tint} />
      <rect x="57" y="56" width="151" height="100" rx="6" fill={paper} />
      <path d="M113 30h21M93 48h29M73 66h19m17 0h32m24 0h20" strokeWidth="2" />
      <path d="M57 76h151M57 98h151M94 56v69m60-69v69M106 87h34m-34 22h21" opacity=".72" />
      <path d="m70 86 4 4 7-8m-11 30 4 4 7-8" />
      <g fill={wash} stroke={accent} strokeWidth="1.6">
        <rect x="165" y="82" width="32" height="10" rx="5" />
        <rect x="165" y="104" width="22" height="10" rx="5" />
      </g>
    </>
  ),
  boards: (
    <>
      <path d="M21 99h52q11 0 11-11V63h45m27 5h26q12 0 12 12v5m-5-5 5 5 5-5" strokeWidth="1.7" />
      <path d="M109 37h57v57h-57Z" strokeDasharray="4 4" />
      <path d="M105 33h8v8h-8Zm57 0h8v8h-8ZM105 90h8v8h-8Z" fill={paper} />
      <circle cx="137.5" cy="65.5" r="21" fill={wash} stroke={accent} strokeWidth="1.7" />
      <path d="m162 110 32-20 32 20-32 20Z" fill={tint} />
      <path d="m144 74 11 30 4-14 14-4Z" fill={paper} strokeWidth="1.8" />
    </>
  ),
  pdfs: (
    <>
      <path d="M77 130V24q0-5 5-5h89l30 30v81Z" fill={paper} />
      <path d="M171 19v30h30Z" fill={tint} />
      <path d="M95 43h42" strokeWidth="3" />
      <path d="M95 59h84m-84 12h65m-65 12h29m-29 12h19" />
      <g stroke={accent}>
        <rect x="134" y="75" width="73" height="32" rx="4" fill={wash} strokeWidth="1.6" />
        <path d="M147 99V83h7a5 5 0 0 1 0 10h-7m19-10v16h4a8 8 0 0 0 0-16Zm20 16V83h10m-10 8h8" strokeWidth="2.7" />
      </g>
    </>
  ),
  server: (
    <>
      <path d="M-4 138h46q10 0 18-9l14-15q8-8 17-8h21M-3 179h47q11 0 18-8l12-12q5-5 19-5h44" />
      <circle cx="42" cy="138" r="4" fill={paper} stroke={accent} />
      <circle cx="62" cy="171" r="4" fill={paper} />
      {[92, 130, 168].map((y) => (
        <g key={y} transform={`translate(92 ${y})`}>
          <rect width="127" height="30" rx="6" fill={paper} />
          <path d="M14 10v10m7-10v10m7-10v10m7-10v10m7-10v10" strokeWidth="2" />
          <circle cx="77" cy="15" r="4" fill={tint} />
          <circle cx="94" cy="15" r="4" stroke={accent} fill={wash} strokeWidth="2" />
        </g>
      ))}
    </>
  ),
  ai: (
    <>
      <path d="M-6 180h43q18 0 28-10l16-16q10-10 24-10h112M-4 117h31q11 0 19 8l23 23q12 12 39 12h110" />
      <circle cx="36" cy="180" r="4" fill={paper} stroke={accent} />
      <circle cx="141" cy="150" r="69" strokeDasharray="3 6" />
      <g fill={wash} stroke={accent} strokeWidth="1.8">
        <path d="M141 91Q146 145 200 150Q146 155 141 209Q136 155 82 150Q136 145 141 91Z" />
        <path d="M181 91q1 17 18 18-17 1-18 18-1-17-18-18 17-1 18-18Z" fill={paper} />
      </g>
    </>
  ),
  'home.collaboration': (
    <>
      <path d="M32 43h198M32 70h198M32 97h198M71 26v99m45-99v99m45-99v99m45-99v99" />
      <path d="M71 43h45v27H71Z" fill={tint} />
      <path d="m103 60 10 28 5-13 12-4Z" fill={paper} strokeWidth="2" />
      <g stroke={accent} strokeWidth="2">
        <path d="M161 70h45v27h-45Z" fill={wash} />
        <path d="m175 80 10 28 5-13 12-4Z" fill={paper} />
      </g>
    </>
  ),
  'home.exchange': (
    <>
      <path d="M58 116V43h35l14 14v59Zm35-73v14h14M70 68h20M70 80h13" fill={paper} />
      <path d="M168 126V36h36l17 17v73Z" fill={paper} />
      <path d="M204 36v17h17M178 70h28m-28 11h28m-28 11h28m-14-22v22" />
      <path d="M116 67h39m-9-9 9 9-9 9m10 12h-39m9-9-9 9 9 9" stroke={accent} strokeWidth="2.6" />
    </>
  ),
  'home.history': (
    <>
      <path d="M-4 91h85q13 0 19-8t20-8h12" />
      <circle cx="75" cy="91" r="5" fill={paper} />
      <circle cx="164" cy="80" r="54" strokeDasharray="3 6" />
      <path d="M127 68a39 39 0 1 1 2 29m-5-46 3 17 17-3" fill={paper} strokeWidth="2" />
      <path d="M164 56v24l18 12" stroke={accent} strokeWidth="2.6" />
      <circle cx="164" cy="80" r="3.5" fill={accent} stroke={accent} />
    </>
  ),
  'home.deployment': (
    <>
      <path d="M81 96H36m65 8H69m32-49H49" strokeDasharray="5 6" />
      <path d="M135 94h-18a22 22 0 0 1 0-44 37 37 0 0 1 72 6 19 19 0 0 1 0 38h-16" fill={paper} strokeWidth="2" />
      <path d="M154 112V62m-16 16 16-16 16 16" stroke={accent} strokeWidth="2.7" />
    </>
  ),
  'home.operations': (
    <>
      <rect x="65" y="21" width="126" height="105" rx="5" fill={paper} />
      <path d="M81 42h34" strokeWidth="3" />
      <path d="M81 56h96m-96 13h67M81 82h85M81 95h61" />
      <path d="M109 74h57v16h-57Z" stroke="none" fill={accent} fillOpacity=".3" />
      <path d="M166 67v30m-6-30h12m-12 30h12" stroke={accent} strokeWidth="2.5" />
    </>
  ),
  'home.review': (
    <>
      <path d="M39 95h192" strokeWidth="2" />
      <path d="M78 95c28 0 22-34 48-34h25c29 0 22 34 51 34" stroke={accent} strokeWidth="2.2" />
      <circle cx="78" cy="95" r="7" fill={paper} />
      <circle cx="202" cy="95" r="7" fill={paper} />
      <circle cx="140" cy="61" r="21" fill={wash} stroke={accent} />
      <path d="m131 61 6 6 12-13" stroke={accent} strokeWidth="2.7" />
    </>
  ),
  'home.inspection': (
    <>
      <rect x="68" y="22" width="132" height="117" rx="6" fill={paper} />
      <path d="M84 39h54M84 53h97M84 68h64M84 82h89M84 96h56" />
      <circle cx="162" cy="69" r="30" fill={wash} stroke={accent} strokeWidth="2" />
      <path d="m184 91 27 27" strokeWidth="5" />
      <path d="M142 69q20-23 40 0-20 23-40 0Z" fill={paper} stroke={accent} strokeWidth="1.8" />
      <circle cx="162" cy="69" r="5" fill={accent} stroke="none" />
    </>
  ),
  'home.examples': (
    <>
      <rect x="60" y="28" width="165" height="115" rx="7" fill={paper} />
      <path d="M60 49h167" />
      <path d="M74 39h.1m7 0h.1m7 0h.1" strokeWidth="4" />
      <path d="m130 65-21 17 21 17m40-34 21 17-21 17" strokeWidth="2.5" />
      <path d="m157 60-14 44" stroke={accent} strokeWidth="3" />
    </>
  ),
}

export function NavigationSketch({ scene }: { scene: NavigationScene }) {
  const overview = scene === 'server' || scene === 'ai'

  return (
    <svg
      aria-hidden="true"
      viewBox={overview ? '0 0 208 196' : '0 0 216 112'}
      preserveAspectRatio={overview ? 'xMaxYMax meet' : 'xMaxYMax slice'}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={clsx(
        'pointer-events-none absolute inset-0 -z-20 size-full text-(--drawing) opacity-60 [background:radial-gradient(circle,var(--dot)_0.75px,transparent_1px)_center/10px_10px] group-hover/tile:opacity-85 group-focus-visible/tile:opacity-85 motion-safe:transition-opacity motion-safe:duration-200',
        overview
          ? 'mask-[linear-gradient(165deg,transparent_31%,#0001_53%,#000_85%)] @max-md:mask-[linear-gradient(115deg,transparent_50%,#0008)]'
          : scene.startsWith('home.')
            ? 'mask-[linear-gradient(158deg,transparent_13%,#0002_39%,#000_83%)]'
            : 'mask-[linear-gradient(147deg,transparent_24%,#0001_50%,#000_84%)]',
      )}
    >
      {scenes[scene]}
    </svg>
  )
}
