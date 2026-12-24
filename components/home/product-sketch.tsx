import { useId } from 'react'
import { clsx } from '@/lib/clsx'

export function ProductSketch({ product, compact = false }: { product: string; compact?: boolean }) {
  const pattern = useId()
  const hatch = `url(#${pattern})`
  const paper = 'var(--paper)'
  const tint = 'var(--tint)'
  const detail = 'var(--detail)'
  const highlight = 'var(--highlight)'

  return (
    <svg
      className={clsx(
        'pointer-events-none h-auto mask-[radial-gradient(ellipse_62%_64%,#000_66%,transparent)] text-(--drawing) [--detail:color-mix(in_srgb,var(--product-color)_86%,var(--drawing))] [--highlight:color-mix(in_srgb,var(--detail)_15%,var(--paper))] [background:radial-gradient(circle,color-mix(in_srgb,currentColor_28%,transparent)_0.65px,transparent_0.9px)_center/7px_7px]',
        compact
          ? 'w-full shrink-0'
          : 'absolute top-1/2 right-[0.8rem] w-[36%] -translate-y-1/2 max-[1000px]:top-[42%] max-[1000px]:right-[0.4rem] max-[1000px]:w-[34%] compact-product:relative compact-product:top-auto compact-product:right-auto compact-product:-mt-[0.45rem] compact-product:mr-auto compact-product:-ml-2 compact-product:w-18 compact-product:translate-none',
      )}
      aria-hidden="true"
      viewBox="0 0 128 108"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern id={pattern} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" stroke="none" fill={tint} />
          <path d="M-1 1 1 -1M0 4 4 0M3 5 5 3" strokeWidth=".65" opacity=".65" />
        </pattern>
      </defs>
      <g opacity=".42" strokeWidth="1">
        <path d="M12 35h6m-3-3v6m87 39h6m-3-3v6M82 13h5m-2.5-2.5v5M27 92h5m-2.5-2.5v5" />
      </g>
      <g className="motion-safe:transition-transform motion-safe:duration-280 motion-safe:group-focus-within/product:-translate-y-1 motion-safe:group-hover/product:-translate-y-1">
        {product === 'sheets' && (
          <>
            <path fill={hatch} d="M27 25h70l5 5v55H32l-5-5Z" />
            <rect x="27" y="25" width="70" height="55" rx="1" fill={paper} />
            <path fill={tint} d="M27 25h70v11H38v44H27Z" />
            <path d="M27 36h70M38 25v55M58 25v55m19-55v55M27 47h70M27 58h70M27 69h70" opacity=".72" />
            <path d="M42 30.5h5m16 0h5m14 0h5M31 41h3m-3 11h3m-3 11h3m-3 11h3" />
            <path d="M38 47h39v11H38Z" fill={highlight} stroke={detail} strokeWidth="1.7" />
            <path d="M75 56h4v4h-4z" fill={detail} stroke={detail} />
            <path d="m84 63 6 17 3-7 7-3Z" fill={paper} strokeWidth="1.6" />
          </>
        )}
        {product === 'docs' && (
          <>
            <path d="M46 22h47v69H46Z" fill={hatch} />
            <path d="M39 17h48v69H39Z" fill={tint} />
            <path d="M32 12h39l10 10v59H32Z" fill={paper} />
            <path d="M71 12v10h10" fill={tint} />
            <path d="M40 24h14m-7 0v13m-3 0h6m-10-10v-3m14 3v-3" strokeWidth="1.9" />
            <path d="M59 31h13M59 36h9M40 45h33M40 51h28m-28 6h33m-33 6h25m-25 6h19" />
            <path d="m66 71 5-10 24-21 6 7-24 21Z" fill={highlight} stroke={detail} />
            <path d="m71 61 6 7m12-23 6 7m-2-10 6 7m-32 20 3-1" />
          </>
        )}
        {product === 'slides' && (
          <>
            <path d="m61 72-18 17m18-17 18 17M61 72v15" strokeWidth="2" />
            <path d="M24 26h74v47H24Z" fill={paper} />
            <path d="M21 21h80v6H21zm0 50h80v5H21Z" fill={hatch} />
            <path d="M27 24h68M34 39h17m-17 7h20m-20 6h13m-13 6h18" />
            <path d="M74 36a13 13 0 1 0 13 13H74Z" fill={tint} />
            <path d="M78 45V32a13 13 0 0 1 13 13Z" fill={highlight} stroke={detail} />
            <path d="m74 49-9 9" />
          </>
        )}
        {product === 'bases' && (
          <>
            <g fill={paper}>
              <rect x="45" y="21" width="58" height="41" rx="2" />
              <path d="M45 31h58M45 41h58M45 51h58M92 31v31" />
              <rect x="36" y="31" width="57" height="41" rx="2" fill={tint} />
              <path d="M36 41h57M36 51h57M36 61h57M82 41v31" />
              <rect x="25" y="41" width="58" height="41" rx="2" />
            </g>
            <path d="M25 41h58v10H25Z" fill={hatch} />
            <path d="M30 46h8m12-20h8M41 36h8M25 61h58M25 71h58M37 51v31m23-31v31M29 56l1 1 3-3m-4 12 1 1 3-3m-4 12 1 1 3-3M43 56h10M43 66h7M43 76h12" />
            <g fill={highlight} stroke={detail}>
              <rect x="65" y="54" width="13" height="4" rx="2" />
              <rect x="65" y="64" width="9" height="4" rx="2" />
              <rect x="65" y="74" width="13" height="4" rx="2" />
            </g>
          </>
        )}
        {product === 'boards' && (
          <>
            <path d="M27 24h65v55H27Z" strokeDasharray="3 3" />
            <path d="M52 39h20a9 9 0 0 1 9 9v11M77 55l4 5 4-5M44 52v11q0 8 8 8h9" strokeWidth="1.7" />
            <circle cx="44" cy="39" r="13" fill={highlight} stroke={detail} />
            <path fill={tint} d="m58 72 22-15 22 15-22 15Z" />
            <path fill={paper} d="M24 21h6v6h-6ZM89 21h6v6h-6ZM24 76h6v6h-6Z" />
            <path d="m43 64 8 21 3-9 9-3Z" fill={paper} strokeWidth="1.7" />
          </>
        )}
        {product === 'pdfs' && (
          <>
            <path d="M40 20h37l16 16v55H40Z" fill={hatch} />
            <path d="M34 14h36l16 16v55H34Z" fill={paper} />
            <path d="M70 14v16h16Z" fill={tint} />
            <path d="M43 27h14M43 34h23M43 41h34M43 48h25M43 55h29" />
            <path d="M43 39h31v5H43Z" stroke="none" fill="currentColor" opacity=".23" />
            <path d="M55 60h44v20H55Z" fill={highlight} stroke={detail} />
            <path
              stroke={detail}
              d="M63 75V65h4a3 3 0 0 1 0 6h-4m11-6v10h2a5 5 0 0 0 0-10Zm12 10V65h6m-6 5h5"
              strokeWidth="1.9"
            />
          </>
        )}
      </g>
    </svg>
  )
}
