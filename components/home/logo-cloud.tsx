'use client'

import { useInView } from 'motion/react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useRef } from 'react'
import { customerList } from '@/components/customer/data'

export function LogoCloud() {
  const locale = useLocale()
  const t = useTranslations('home')
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)

  return (
    <section
      id="customers"
      ref={ref}
      className="group/cloud mx-auto mt-14 w-(--home-width) max-[600px]:mt-10 demo-moving:[view-transition-name:match-element]"
      aria-labelledby="customers-title"
      data-paused={!inView || undefined}
    >
      <h2
        id="customers-title"
        className="mb-4 flex items-center justify-center gap-[1.15rem] text-center text-[0.825rem] font-medium text-balance text-(--secondary-ink) before:h-px before:flex-1 before:bg-(--edge) after:h-px after:flex-1 after:bg-(--edge) max-[650px]:gap-[0.7rem] max-[600px]:mb-3 [&:lang(zh,ko)]:wrap-anywhere [&:lang(zh,ko)]:break-keep"
      >
        {t('customers')}
      </h2>
      <div className="relative border border-(--edge) py-3.5 before:home-junction before:-top-[5px] before:-left-[5px] after:home-junction after:-top-[5px] after:-right-[5px] max-[600px]:py-2.5">
        <div className="relative after:pointer-events-none after:absolute after:inset-x-0 after:-inset-y-2 after:mask-[linear-gradient(to_right,black,transparent_17%_83%,black)] after:opacity-65 after:[background:radial-gradient(circle,var(--dot)_0.65px,transparent_1px)_center/12px_12px]">
          <div
            className="@container flex overflow-x-clip mask-[linear-gradient(to_right,transparent,black_7%_93%,transparent)] [--columns:6] focus-visible:outline focus-visible:-outline-offset-1 focus-visible:outline-(--secondary-ink) motion-reduce:scrollbar-none motion-reduce:overflow-x-auto motion-reduce:mask-none max-[1000px]:[--columns:5] max-[800px]:[--columns:4] max-[650px]:[--columns:3]"
            tabIndex={0}
            role="group"
            aria-labelledby="customers-title"
          >
            <div
              className="flex flex-none group-data-paused/cloud:paused motion-safe:animate-home-drift"
              style={{ animationDuration: `${customerList.length * 5.5}s` }}
            >
              {[false, true].map((copy) => (
                <ul
                  className="flex flex-none motion-reduce:aria-hidden:hidden"
                  key={String(copy)}
                  aria-hidden={copy || undefined}
                >
                  {customerList.map((customer) => {
                    const name = locale === 'zh-CN' && customer.zh ? customer.zh : customer.en
                    const ratio = customer.img.width / customer.img.height
                    const height = Math.min(2.2, Math.max(0.8, Math.sqrt((6.8 * (customer.s ?? 1)) / ratio)))
                    return (
                      <li
                        key={customer.en}
                        className="group/customer flex h-[2.6rem] w-[calc(100cqi/var(--columns))] flex-none items-center justify-center px-[1.4rem] [--theme:invert(0)] [--treatment:brightness(0)] data-surface:isolate data-surface:bg-(--paper) data-[surface=dark]:[--treatment:grayscale(1)_invert(1)_contrast(1.5)] data-[surface=light]:[--treatment:grayscale(1)_brightness(0.8)_contrast(2.2)] max-[650px]:px-[0.8rem] dark:[--theme:invert(1)]"
                        data-surface={customer.surface}
                        title={name}
                      >
                        <Image
                          className="block max-w-full object-contain opacity-62 filter-[var(--treatment)_var(--theme)] transition-opacity duration-200 ease-out select-none group-hover/customer:opacity-95 group-data-surface/customer:mix-blend-multiply dark:group-data-surface/customer:mix-blend-screen"
                          src={customer.img}
                          alt={copy ? '' : name}
                          style={{ height: `${height}rem`, width: `${height * ratio}rem` }}
                          sizes={`${Math.ceil(height * ratio * 16)}px`}
                          draggable={false}
                        />
                      </li>
                    )
                  })}
                </ul>
              ))}
            </div>
          </div>
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 before:home-junction before:-bottom-[5px] before:-left-[5px] after:home-junction after:-right-[5px] after:-bottom-[5px]"
        />
      </div>
    </section>
  )
}
