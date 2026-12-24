import { ArrowUpRightIcon } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import type { Locale } from '@/i18n/routing'

const collections = [
  {
    filter: 'embed',
    samples: [
      ['baseInDoc', 'embed/bases-in-docs-block'],
      ['boardInSheet', 'embed/boards-in-sheets-tab'],
      ['docInBoard', 'embed/docs-in-boards-float'],
    ],
  },
  {
    filter: 'charts',
    samples: [
      ['pie', 'sheets/chart-family-pies-and-donuts'],
      ['dateAxis', 'sheets/chart-date-axis'],
      ['trend', 'sheets/chart-trend-models'],
    ],
  },
  {
    filter: 'mobile',
    samples: [
      ['budget', 'mobile/sheets-budget-versus-actual'],
      ['notes', 'mobile/docs-modern-meeting-notes'],
      ['inventory', 'mobile/sheets-inventory-replenishment'],
    ],
  },
  {
    filter: 'customization-integration',
    samples: [
      ['menu', 'sheets/custom-menu'],
      ['formula', 'sheets/custom-formula'],
      ['instances', 'embed/multiple-isolated-instances'],
    ],
  },
] as const

function Preview({ filter }: { filter: (typeof collections)[number]['filter'] }) {
  const paper = 'var(--paper)'
  const tint = 'var(--tint)'
  const green = 'var(--green-ink)'
  const violet = 'var(--violet-ink)'

  return (
    <svg
      viewBox="0 0 180 82"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
      strokeLinecap="round"
      className="mb-3 h-auto w-full max-w-45 self-center text-(--drawing) motion-safe:transition-transform motion-safe:group-hover/collection:-translate-y-0.5"
    >
      {filter === 'embed' && (
        <>
          <rect x="46" y="6" width="73" height="70" rx="3" fill={paper} />
          <path d="M56 17h26" strokeWidth="3" />
          <path d="M56 25h53M56 31h41M56 59h20M56 66h35" opacity=".6" />
          <rect x="31" y="38" width="35" height="14" rx="2" fill={tint} />
          <path d="M42 42l-4 3 4 3m13-6 4 3-4 3m-5-6-3 6" />
          <path d="M66 45h23m-4-4 4 4-4 4" stroke={green} strokeDasharray="3 3" />
          <rect x="94" y="27" width="54" height="36" rx="2" fill={paper} />
          <path d="M95 28h52v7H95z" fill={tint} stroke="none" />
          <path d="M94 36h54m-54 9h54m-54 9h54M113 27v36m14-36v36" opacity=".65" />
          <path d="M101 40.5h5m-5 9h5m-5 9h5" />
          <path d="M132 40.5h10m-10 9h6m-6 9h8" stroke={green} strokeWidth="3" />
        </>
      )}
      {filter === 'charts' && (
        <>
          <path d="M27 18h125M27 34h125M27 50h125" strokeDasharray="2 4" opacity=".35" />
          <path d="M27 10v56h128" />
          <path d="M37 66V48h10v18m9 0V37h10v29m9 0V43h10v23m9 0V30h10v36m9 0V35h10v31m9 0V20h10v46" fill={tint} />
          <path d="m42 39 19-11 19 6 19-13 19 5 19-15" stroke={green} strokeWidth="1.65" />
          {[
            [42, 39],
            [61, 28],
            [80, 34],
            [99, 21],
            [118, 26],
            [137, 11],
          ].map(([cx, cy]) => (
            <circle key={cx} cx={cx} cy={cy} r="2.3" stroke={green} fill={paper} />
          ))}
          <path d="M37 72h10m9 0h10m9 0h10m9 0h10m9 0h10m9 0h10" opacity=".55" />
        </>
      )}
      {filter === 'mobile' && (
        <>
          <rect x="34" y="14" width="94" height="55" rx="3" fill={paper} />
          <path d="M34 24h94M57 24v45" />
          <path d="M40 19h.1m4 0h.1m4 0h.1" strokeWidth="2" />
          <path d="M41 32h9m-9 7h9m-9 7h6" opacity=".65" />
          <rect x="65" y="32" width="34" height="11" rx="1" fill={tint} />
          <path d="M65 50h29m-29 5h34m-34 5h21" />
          <rect x="106" y="6" width="39" height="70" rx="6" fill={paper} />
          <path d="M121 11h9m-9 60h9" strokeWidth="2" />
          <rect x="112" y="18" width="27" height="16" rx="1" stroke={violet} fill={violet} fillOpacity=".14" />
          <path d="M114 31l6-6 6 5 5-4 6 5" stroke={violet} />
          <path d="M112 41h18m-18 6h26m-26 6h24m-24 6h14" />
        </>
      )}
      {filter === 'customization-integration' && (
        <>
          <rect x="32" y="11" width="107" height="58" rx="3" fill={paper} />
          <path d="M32 22h107M32 38h107M32 53h107M54 22v47m23-47v47m23-47v47" opacity=".45" />
          <path d="M39 16.5h.1m4 0h.1m4 0h.1" strokeWidth="2" />
          <path d="M54 38h23v15H54z" fill={violet} stroke={violet} fillOpacity=".14" />
          <rect x="88" y="20" width="60" height="44" rx="3" fill={paper} />
          <rect x="92" y="36" width="52" height="12" rx="1" fill={tint} stroke="none" />
          <path d="M97 30h4m-2-2v4m9-2h21M97 54h4m7 0h16" />
          <path d="M97 42l2 2 4-5m5 3h26" stroke={violet} strokeWidth="1.6" />
          <path d="M131 45l16 7-7 2-2 7z" fill={paper} strokeWidth="1.6" />
        </>
      )}
    </svg>
  )
}

export async function Showcase({ lang, href }: { lang: Locale; href: string }) {
  const t = await getTranslations({ locale: lang, namespace: 'home.showcase' })

  return (
    <ul className="grid grid-cols-4 gap-px border-t border-(--edge) bg-(--edge) max-[800px]:grid-cols-2 max-[360px]:grid-cols-1 demo-moving:[view-transition-name:match-element]">
      {collections.map(({ filter, samples }) => (
        <li key={filter} className="min-w-0 bg-(--paper) px-(--cell-pad) pt-5 pb-4 max-[600px]:py-3">
          <h3 className="mb-1.5 text-[0.91rem] font-semibold tracking-tight max-[600px]:text-[0.83rem]">
            <a
              className="group/collection flex flex-col underline-offset-4 hover:underline"
              href={`${href}?filter=${filter}`}
              target="_blank"
              rel="noreferrer"
            >
              <Preview filter={filter} />
              <span className="flex items-center justify-between gap-2">
                {t(filter)}
                <ArrowUpRightIcon
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-(--secondary-ink) group-hover/collection:text-(--ink)"
                />
              </span>
            </a>
          </h3>
          <ul>
            {samples.map(([id, path]) => (
              <li key={id}>
                <a
                  href={`${href}/showcase/${path}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-7 items-center py-1 text-[0.79rem] leading-normal text-pretty text-(--secondary-ink) underline-offset-4 hover:text-(--ink) hover:underline max-[800px]:min-h-9 max-[600px]:text-xs"
                >
                  {t(id)}
                </a>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}
