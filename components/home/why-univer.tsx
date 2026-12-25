import { ArrowUpRightIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import { Link } from '@/i18n/navigation'

const capabilities = [
  { id: 'engine', href: '/blog/rendering' },
  { id: 'plugins', href: '/overview/features/shared/customization' },
  { id: 'runtime', href: '/overview/features/shared/server-calculation' },
  { id: 'compatibility', href: '/overview/features/shared/file-conversion' },
  { id: 'hosting', href: '/server/deployment' },
] as const

function ArchitectureNode({ id }: { id: (typeof capabilities)[number]['id'] }) {
  const patternId = useId()
  const shade = `url(#${patternId})`
  const green = 'var(--green-ink)'
  const violet = 'var(--violet-ink)'
  const paper = 'var(--paper)'
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 104"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
      strokeLinecap="round"
      className="pointer-events-none relative w-full max-w-44 text-(--drawing) [&_g]:transition-transform [&_g]:duration-(--node-duration) [&_g]:ease-out"
    >
      <defs>
        <pattern id={patternId} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" stroke="none" fill="var(--tint)" />
          <path d="M-1 1 1 -1M0 4 4 0M3 5 5 3" strokeWidth=".65" opacity=".55" />
        </pattern>
      </defs>
      {id === 'engine' && (
        <>
          <path
            d="M51 24H71C84 24 78 52 91 52H101M51 80H71C84 80 78 52 91 52H101"
            stroke="var(--secondary-ink)"
            strokeWidth="1"
          />
          {[14, 42, 70].map((y) => (
            <rect key={y} x="24" y={y} width="36" height="20" fill={paper} rx="2" />
          ))}
          <path d="M30 20H54M30 24H54M30 28H54M38 20V28M46 20V28" stroke={green} />
          <path d="M30 49H38M34 49V56M42 49H54M42 53H52M42 57H49" />
          <path d="M31 85V79H35V85ZM40 85V74H44V85ZM49 85V77H53V85Z" fill={shade} />
          <circle cx="117" cy="55" r="28" fill={shade} />
          <circle cx="114" cy="52" r="28" fill={paper} />
          <path d="M96 62a21 21 0 1 1 36 0" />
          <path d="M125 34a21 21 0 0 1 10 18" stroke={green} strokeWidth="3" />
          <path d="M97 52h3m2-12 2 2m10-7v3m12 2-2 2m7 10h-3M108 65h12" />
          <g className="origin-[114px_52px] rotate-[calc(86deg*var(--node-step))]">
            <path d="M114 52L108 39" stroke={green} strokeWidth="2" />
            <circle cx="114" cy="52" r="2.5" fill={green} stroke="none" />
          </g>
        </>
      )}
      {id === 'plugins' && (
        <>
          <rect x="41" y="23" width="68" height="64" fill={shade} rx="3" />
          <path d="M38 19H72V31a6 6 0 1 0 0 8V51H84a6 6 0 1 1 9 0H105V83H38Z" fill={paper} />
          <path d="M38 51H50a6 6 0 1 1 9 0H72V65a6 6 0 1 0 0 8V83" />
          <path d="M72 19H105V51H93a6 6 0 1 0-9 0H72V39a6 6 0 1 1 0-8Z" fill="var(--wash)" strokeDasharray="2 3" />
          <g className="-translate-x-[calc(18px*var(--node-step))] translate-y-[calc(8px*var(--node-step))]">
            <path
              d="M90 11H123V43H111a6 6 0 1 0-9 0H90V31a6 6 0 1 1 0-8Z"
              stroke={violet}
              fill="color-mix(in srgb,var(--violet-ink) 15%,var(--paper))"
            />
            <path d="M102 23h9m-4.5-4.5v9" stroke={violet} />
          </g>
        </>
      )}
      {id === 'runtime' && (
        <>
          <path d="M39 44V28H59M100 76H123V60" stroke={green} strokeDasharray="2 3" />
          <g className="-translate-x-[calc(10px*var(--node-step))]">
            <rect x="20" y="37" width="49" height="34" rx="3" fill={shade} />
            <rect x="17" y="34" width="49" height="34" rx="3" fill={paper} />
            <path d="M17 43H66M23 38.5H24M28 38.5H29M33 38.5H34M25 50H44V61H25ZM25 55H44M34 50V61" />
          </g>
          <g className="translate-x-[calc(9px*var(--node-step))]">
            <rect x="101" y="38" width="44" height="34" rx="3" fill={shade} />
            <rect x="98" y="35" width="44" height="34" rx="3" fill={paper} />
            <path d="M113 47L119 52L113 57M122 57H130" strokeWidth="2" stroke={green} />
          </g>
          <path
            d="M54 35H46M54 47H46M54 59H46M54 71H46M106 35H114M106 47H114M106 59H114M106 71H114M62 27V19M74 27V19M86 27V19M98 27V19M62 79V87M74 79V87M86 79V87M98 79V87"
            opacity=".65"
          />
          <rect x="54" y="27" width="52" height="52" rx="7" fill={paper} />
          <rect x="59" y="32" width="42" height="42" rx="5" fill="var(--wash)" stroke="var(--edge)" />
          <image x="66" y="39" width="28" height="28" href="/icon.svg" className="dark:invert" />
        </>
      )}
      {id === 'compatibility' && (
        <>
          <g className="-translate-x-[calc(10px*var(--node-step))]">
            <path d="M26 24H56L68 36V75H26Z" fill={paper} />
            <path d="M56 24V36H68" fill={shade} />
            <path d="M34 42H57V61H34ZM34 48H57M34 54H57M42 42V61" stroke={green} />
          </g>
          <g className="translate-x-[calc(10px*var(--node-step))]">
            <path d="M92 24H122L134 36V75H92Z" fill={paper} />
            <path d="M122 24V36H134" fill={shade} />
            <path d="M114 41a11 11 0 1 0 11 11h-11Z" fill={shade} />
            <path d="M117 38V49H128a11 11 0 0 0-11-11Z" stroke={violet} fill="var(--wash)" />
          </g>
          <g className="-translate-y-[calc(5px*var(--node-step))]">
            <path d="M62 18H92L104 30V69H62Z" fill={shade} />
            <path d="M59 15H89L101 27V66H59Z" fill={paper} />
            <path d="M89 15V27H101" fill={shade} />
            <path d="M67 27H80M67 36H93M67 42H93M67 48H93M67 54H82" />
          </g>
          <path d="M61 81H98L93 76M98 88H61L66 93" stroke={violet} strokeWidth="1.7" />
        </>
      )}
      {id === 'hosting' && (
        <>
          {[19, 42, 65].map((y) => (
            <g key={y} transform={`translate(39 ${y})`}>
              <rect x="4" y="3" width="74" height="18" rx="2" fill={shade} />
              <rect width="74" height="18" rx="2" fill={paper} />
              <path d="M8 6V12M12 6V12M16 6V12M20 6V12M24 6V12" />
              <circle cx="64" cy="9" r="2" stroke={green} fill={green} />
            </g>
          ))}
          <g className="-translate-x-[calc(6px*var(--node-step))] -translate-y-[calc(10px*var(--node-step))]">
            <path d="M111 43Q119 50 130 51V63Q130 78 111 86Q92 78 92 63V51Q103 50 111 43Z" fill={paper} />
            <path d="M102 63L109 70L121 57" stroke={green} strokeWidth="2" />
          </g>
        </>
      )}
    </svg>
  )
}

export function WhyUniver() {
  const t = useTranslations('home.why')
  return (
    <ul className="grid grid-cols-5 py-6 max-[900px]:grid-cols-1 max-[900px]:py-2">
      {capabilities.map(({ id, href }) => (
        <li key={id} className="relative min-w-0">
          <Link
            href={href}
            className="group/node grid h-full content-start px-5 [--node-duration:120ms] [--node-step:0] motion-safe:hover:[--node-duration:300ms] motion-safe:hover:[--node-step:1] motion-safe:focus-visible:[--node-duration:300ms] motion-safe:focus-visible:[--node-step:1] max-[1050px]:px-4 max-[900px]:grid-cols-[7rem_minmax(0,1fr)] max-[900px]:items-center max-[900px]:gap-x-5 max-[900px]:py-4 max-[500px]:grid-cols-[5.25rem_minmax(0,1fr)] max-[500px]:gap-x-3 max-[500px]:px-3"
          >
            <div className="relative isolate flex h-28 items-center justify-center before:absolute before:-inset-x-3 before:inset-y-0 before:-z-1 before:mask-[radial-gradient(ellipse_closest-side,black_58%,transparent)] before:[background:radial-gradient(circle,var(--dot)_0.8px,transparent_1.1px)_center/8px_8px] max-[900px]:h-auto">
              <ArchitectureNode id={id} />
            </div>
            <div className="mt-3 max-[900px]:col-start-2 max-[900px]:mt-0">
              <h3 className="text-[0.89rem] leading-snug font-semibold tracking-tight text-balance group-hover/node:underline group-hover/node:underline-offset-4">
                {t(id)}
                <ArrowUpRightIcon
                  className="ml-1 inline size-3.5 text-(--secondary-ink) motion-safe:transition-transform motion-safe:group-hover/node:translate-x-0.5 motion-safe:group-hover/node:-translate-y-0.5"
                  aria-hidden="true"
                />
              </h3>
              <p className="mt-1.5 text-[0.8rem] leading-[1.65] text-pretty text-(--secondary-ink) max-[500px]:text-xs max-[500px]:leading-relaxed">
                {t(`${id}Body`)}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
