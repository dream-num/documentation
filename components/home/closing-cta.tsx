'use client'

import type { ReactNode } from 'react'
import { useInView } from 'motion/react'
import { useRef } from 'react'

interface IClosingCTAProps {
  className: string
  title: string
  description: string
  children: ReactNode
}

export function ClosingCTA({ className, title, description, children }: IClosingCTAProps) {
  const ref = useRef<HTMLElement>(null)
  const isInView = useInView(ref, { amount: 0.15 })
  const signals = [
    {
      product: 'sheets',
      delay: '[--laser-delay:-1s]',
      paths: ['M-80 120H80C260 120 280 160 480 160H600', 'M1280 124H1144C968 124 940 160 720 160H600'],
    },
    {
      product: 'docs',
      delay: '[--laser-delay:-4s]',
      paths: ['M-80 20H32C208 20 216 160 480 160H600', 'M1280 20H1168C992 20 984 160 720 160H600'],
    },
    {
      product: 'slides',
      delay: '[--laser-delay:-2s]',
      paths: ['M-80 256H56C232 256 248 160 480 160H600', 'M1280 260H1144C968 260 952 160 720 160H600'],
    },
    {
      product: 'bases',
      delay: '[--laser-delay:-5s]',
      paths: ['M-80 72H72C248 72 248 160 480 160H600', 'M1280 76H1128C952 76 952 160 720 160H600'],
    },
    {
      product: 'boards',
      delay: '[--laser-delay:-3s]',
      paths: ['M-80 208H88C264 208 280 160 480 160H600', 'M1280 212H1112C936 212 920 160 720 160H600'],
    },
    {
      product: 'pdfs',
      delay: '[--laser-delay:0s]',
      paths: ['M-80 308H32C208 308 224 160 480 160H600', 'M1280 308H1168C992 308 976 160 720 160H600'],
    },
  ]

  return (
    <section ref={ref} id="get-started" aria-labelledby="get-started-title" className={className}>
      <h2
        id="get-started-title"
        className="mx-auto mb-4 max-w-3xl px-[1.2rem] text-[clamp(1.4rem,2.3vw,2rem)] leading-[1.25] font-[530] tracking-[-0.04em] text-balance wrap-anywhere whitespace-pre-line"
      >
        {title.split('\n').map((line) => (
          <span key={line} className="block last:mt-1 last:text-[1.24em] last:font-semibold">
            {line}
          </span>
        ))}
      </h2>
      <p className="mx-auto mb-[1.55rem] max-w-[46rem] px-5 text-[0.9rem] leading-[1.8] text-balance whitespace-pre-line text-(--secondary-ink) max-[600px]:mb-[1.35rem] max-[600px]:text-[0.82rem] [&:lang(zh)]:wrap-anywhere [&:lang(zh)]:break-keep max-[600px]:[&:lang(zh)]:whitespace-normal">
        {description}
      </p>
      <div className="relative isolate">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-22 -translate-y-1/2 overflow-hidden sm:h-40 lg:h-52"
        >
          <svg
            data-paused={!isInView}
            viewBox="0 0 1200 320"
            preserveAspectRatio="none"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            className="size-full data-[paused=true]:**:paused [&_path]:[vector-effect:non-scaling-stroke]"
          >
            {signals.map(({ product, paths, delay }) => (
              <g
                key={product}
                data-product={product}
                className={delay}
                color="color-mix(in srgb, var(--product-color) 58%, var(--drawing))"
              >
                {paths.map((path) => (
                  <g key={path}>
                    <path d={path} className="opacity-25 dark:opacity-45" />
                    <path
                      d={path}
                      pathLength="1000"
                      strokeWidth="1.5"
                      strokeDasharray="145 855"
                      className="animate-circuit-flow opacity-80 drop-shadow-[0_0_3px_currentColor] motion-reduce:hidden"
                    />
                  </g>
                ))}
              </g>
            ))}
          </svg>
        </div>
        {children}
      </div>
    </section>
  )
}
