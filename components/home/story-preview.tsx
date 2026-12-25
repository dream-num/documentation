import { CheckIcon, GitMergeIcon, MessageSquareIcon, MousePointer2Icon, PaperclipIcon } from 'lucide-react'
import { UniverIcon } from '@/components/univer-icon'
import { clsx } from '@/lib/clsx'

interface IStoryProps {
  story: 'progress' | 'quote' | 'team' | 'review'
  edited: boolean
}

function ProgressSheet({ edited }: { edited: boolean }) {
  const rows = [
    ['Work package', 'Plan hours', 'Planned', 'Accepted'],
    ['Guide', '20', '100%', '100%'],
    ['Audio', '60', '75%', edited ? '50%' : '25%'],
    ['Launch', '20', '50%', '0%'],
  ]
  return (
    <div data-product="sheets">
      <div className="flex h-8 items-center gap-2 border border-b-0 border-(--edge) px-3 text-[0.7rem] text-(--drawing) max-[850px]:h-7">
        <UniverIcon name="SheetsAppIcon" className="size-3.5 text-(--product-color)" />
        <span className="mr-auto font-medium">Sheets</span>
        <span className="border-r border-(--edge) pr-2">D6</span>
        <i>ƒx</i>
        <span>{rows[2][3]}</span>
      </div>
      <table className="w-full table-fixed border-collapse text-right text-[0.73rem] leading-none max-[1000px]:text-[0.68rem] max-[420px]:text-[0.65rem] [&_td]:h-7 [&_td]:border [&_td]:border-(--edge) [&_td]:px-2 max-[850px]:[&_td]:h-[1.375rem] max-[420px]:[&_td]:px-1">
        <colgroup>
          <col className="w-7 max-[420px]:w-5" />
          <col className="w-[29%] max-[500px]:w-[37%]" />
          <col className="w-[21%] max-[500px]:w-[27%]" />
          <col className="max-[500px]:hidden" />
          <col className="w-[22%] max-[500px]:w-auto" />
        </colgroup>
        <tbody>
          <tr className="bg-(--wash) text-center text-[0.64rem] text-(--secondary-ink) max-[850px]:hidden">
            <td />
            <td>A</td>
            <td>B</td>
            <td>C</td>
            <td className="text-(--product-color)">D</td>
          </tr>
          {rows.map((row, index) => (
            <tr key={row[0]} className={clsx(!index && 'font-[560] text-(--drawing)')}>
              <td
                className={clsx(
                  'bg-(--wash) text-center text-[0.64rem] text-(--secondary-ink)',
                  index === 2 && 'text-(--product-color)',
                )}
              >
                {index + 4}
              </td>
              {row.map((value, col) => {
                const selected = index === 2 && col === 3
                return (
                  <td
                    key={rows[0][col]}
                    className={clsx(
                      'relative',
                      col === 0 && 'text-left',
                      col === 2 && 'max-[500px]:hidden',
                      selected &&
                        'font-semibold text-(--product-color) outline-2 -outline-offset-1 outline-current after:absolute after:-right-0.75 after:-bottom-0.75 after:z-1 after:size-1.5 after:bg-current',
                      selected && edited && 'bg-[color-mix(in_srgb,var(--product-color)_10%,var(--paper))]',
                    )}
                  >
                    {value}
                    {selected && (
                      <MousePointer2Icon
                        className={clsx(
                          'absolute -right-3 -bottom-3 z-2 size-5 fill-(--ink) stroke-(--paper) drop-shadow-xs motion-safe:transition-transform motion-safe:duration-500',
                          !edited && 'translate-x-2 translate-y-1.5 max-[850px]:translate-x-0',
                        )}
                      />
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ReleaseBoard({ edited }: { edited: boolean }) {
  return (
    <div className="relative flex flex-1 items-center justify-center gap-[9%] text-[0.69rem] font-medium max-[420px]:text-[0.6rem]">
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
        stroke="var(--drawing)"
        strokeWidth="1.2"
        fill="none"
      >
        <path d="M18 50H82" vectorEffect="non-scaling-stroke" />
      </svg>
      {['Draft', 'Review', 'Publish'].map((name) => (
        <div
          key={name}
          className={clsx(
            'relative grid h-9 w-[24%] place-items-center border bg-(--paper) max-[850px]:h-7',
            name === 'Review'
              ? 'rounded-sm border-(--violet-ink) bg-[color-mix(in_srgb,var(--violet-ink)_12%,var(--paper))]'
              : 'rounded-full border-(--drawing)',
          )}
        >
          {name}
          {name !== 'Draft' && (
            <span className="absolute top-1/2 -left-1.5 size-2 -translate-y-1/2 rotate-45 border-t border-r border-(--drawing)" />
          )}
          {name === 'Review' && (
            <>
              <MessageSquareIcon
                className={clsx(
                  'absolute -top-2.5 -right-2 size-5 fill-(--violet-ink) stroke-(--paper) motion-safe:transition-transform motion-safe:duration-300',
                  !edited && 'scale-0',
                )}
              />
              <MousePointer2Icon
                className={clsx(
                  'absolute -top-0.5 -right-4 size-4 fill-(--green-ink) stroke-(--paper) motion-safe:transition-transform motion-safe:delay-300 motion-safe:duration-500',
                  !edited && 'translate-x-8 -translate-y-4',
                )}
              />
            </>
          )}
        </div>
      ))}
      <span
        className={clsx(
          'absolute top-[58%] left-[54%] text-(--violet-ink) motion-safe:transition-transform motion-safe:duration-500',
          !edited && 'translate-x-8',
        )}
      >
        <MousePointer2Icon className="size-4 fill-current stroke-(--paper)" />
        <span className="absolute top-3 left-3 rounded-sm bg-(--violet-ink) px-1 text-[0.62rem] text-(--paper)">
          Ava
        </span>
      </span>
    </div>
  )
}

export function StorySource({ story, edited }: IStoryProps) {
  const title =
    'flex items-center gap-2 border-b border-(--edge) bg-(--wash) px-4 py-2 text-[0.72rem] font-medium max-[850px]:px-3 max-[850px]:py-1.5 max-[850px]:text-[0.67rem]'
  return (
    <div className="w-[47%] shrink-0 bg-(--paper) text-xs tabular-nums shadow-[0_3px_9px_#00000006] max-[850px]:w-full">
      {story === 'progress' ? (
        <ProgressSheet edited={edited} />
      ) : (
        <div className="flex h-[calc(10.75rem+1px)] flex-col border border-(--edge) max-[850px]:h-[calc(7.25rem+1px)]">
          {story === 'quote' && (
            <>
              <div className={title}>
                <UniverIcon name="BasesAppIcon" className="size-3.5 text-(--product-color)" />
                Bases · Sales pipeline
              </div>
              <div className="flex flex-1 flex-col justify-center gap-3 px-5 max-[850px]:gap-1.5 max-[850px]:px-3">
                <div className="flex items-center justify-between font-semibold max-[420px]:text-[0.69rem]">
                  Northstar Robotics <span className="text-(--product-color)">In review</span>
                </div>
                <div className="text-[0.72rem] text-(--secondary-ink) max-[850px]:hidden">
                  Business plan · 48 seats · 12% discount
                </div>
                <div
                  className={clsx(
                    'relative flex items-center gap-2 rounded-sm border border-(--edge) px-2.5 py-1.5 text-[0.7rem] motion-safe:transition-colors',
                    edited && 'border-(--product-color) bg-[color-mix(in_srgb,var(--product-color)_6%,var(--paper))]',
                  )}
                >
                  <PaperclipIcon className="size-3.5" />
                  Quote-1048.pdf
                  <MousePointer2Icon
                    className={clsx(
                      'absolute right-4 -bottom-1.5 size-5 fill-(--ink) stroke-(--paper) motion-safe:transition-transform motion-safe:duration-500',
                      !edited && 'translate-x-3 translate-y-1.5',
                    )}
                  />
                </div>
              </div>
            </>
          )}
          {story === 'team' && (
            <>
              <div className={title}>
                <UniverIcon name="BoardsAppIcon" className="size-3.5 text-(--product-color)" />
                Boards · Release workflow
              </div>
              <ReleaseBoard edited={edited} />
            </>
          )}
          {story === 'review' && (
            <>
              <div className={title}>
                <UniverIcon name="DocsAppIcon" className="size-3.5 text-(--product-color)" />
                Docs · Launch brief
              </div>
              <div className="flex flex-1 flex-col justify-center gap-2 px-6 leading-relaxed max-[850px]:gap-1 max-[850px]:px-3 max-[850px]:text-[0.69rem]">
                <strong className="text-sm tracking-tight max-[850px]:text-xs">Release criteria</strong>
                <p>
                  Allow{' '}
                  <span className="bg-[color-mix(in_srgb,var(--product-color)_13%,transparent)] px-0.5 font-medium">
                    {edited ? 'three days' : 'two days'}
                  </span>{' '}
                  for QA before release.
                </p>
                <p className="text-(--secondary-ink) max-[850px]:hidden">
                  Publish after the final accessibility check.
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export function StoryOutcome({
  story,
  updated,
  edited,
  confirmed,
}: IStoryProps & { updated: boolean; confirmed: boolean }) {
  const title =
    'mb-3 flex items-center gap-2 border-b border-(--edge) pb-3 text-[0.85rem] font-semibold tracking-tight max-[850px]:mb-1.5 max-[850px]:border-none max-[850px]:pb-0 max-[850px]:text-[0.74rem] [&_svg]:size-4'
  return (
    <div className="flex h-[calc(10.75rem+1px)] w-[32%] shrink-0 flex-col justify-center border border-(--edge) bg-(--paper) px-5 text-xs tabular-nums shadow-[0_3px_9px_#00000006] max-[960px]:w-[35%] max-[960px]:px-3 max-[850px]:h-26 max-[850px]:w-full max-[850px]:text-[0.7rem]">
      {story === 'progress' && (
        <>
          <div className={title}>
            <UniverIcon name="SlidesAppIcon" className="text-(--product-color)" />
            Slides · Delivery progress
          </div>
          {[
            ['Planned', 75],
            ['Weighted', updated ? 50 : 35],
            ['Unweighted', updated ? 50 : 41.67],
          ].map(([label, percent]) => (
            <div
              key={label}
              className="grid grid-cols-[5rem_1fr_3rem] items-center gap-1 leading-7 max-[850px]:leading-5"
            >
              <span className="text-(--secondary-ink)">{label}</span>
              <span className="h-2 bg-(--tint)">
                <span
                  className={clsx(
                    'block h-full origin-left motion-safe:transition-transform motion-safe:duration-500',
                    label === 'Weighted' ? 'bg-(--product-color)' : 'bg-(--drawing)/60',
                  )}
                  style={{ transform: `scaleX(${Number(percent) / 100})` }}
                />
              </span>
              <strong className="text-right font-semibold">{percent}%</strong>
            </div>
          ))}
        </>
      )}
      {story === 'quote' && (
        <div data-product="pdfs">
          <div className={title}>
            <UniverIcon name="PdfAppIcon" className="text-(--product-color)" />
            Quote-1048.pdf
          </div>
          <p className="leading-6 max-[850px]:leading-5">Business plan · 48 seats</p>
          <p className="leading-6 max-[850px]:leading-5">
            Apply a{' '}
            <span className="relative isolate">
              <span
                className={clsx(
                  'absolute -inset-0.5 -z-1 origin-left bg-amber-300/45 motion-safe:transition-transform motion-safe:duration-500 dark:bg-amber-400/25',
                  !updated && 'scale-x-0',
                )}
              />
              12% discount
            </span>{' '}
            for one year.
          </p>
          <div className="mt-2 flex justify-between font-semibold max-[850px]:mt-1">
            Monthly total<span>$1,351.68</span>
          </div>
        </div>
      )}
      {story === 'team' && (
        <>
          <div className={title}>
            <MessageSquareIcon className="text-(--violet-ink)" />
            Review
          </div>
          <div className="flex items-center gap-2 leading-7 max-[850px]:leading-5">
            <b className="text-(--violet-ink)">Ava</b>Ready to publish?
          </div>
          <div className="flex items-center gap-2 leading-7 max-[850px]:leading-5">
            <b className="text-(--green-ink)">Leo</b>
            {updated ? 'Yes, approved.' : 'Checking…'}
          </div>
          <div className="flex items-center gap-1.5 leading-7 text-(--secondary-ink) max-[850px]:leading-5">
            {confirmed && <CheckIcon className="size-3.5 text-(--green-ink)" />}
            {confirmed ? 'Resolved' : 'Open thread'}
          </div>
        </>
      )}
      {story === 'review' && (
        <>
          <div className={title}>
            <GitMergeIcon className="text-(--product-color)" />
            Worktree · AI edits
          </div>
          <div className="flex items-center gap-2 leading-7 max-[850px]:leading-5">
            <span className={edited ? 'line-through' : ''}>two days</span>
            {edited && <span className="font-semibold text-(--green-ink)">→ three days</span>}
            <CheckIcon className={clsx('ml-auto size-4 text-(--green-ink)', !confirmed && 'invisible')} />
          </div>
          <div className="mt-2 flex items-center gap-2 border-t border-(--edge) pt-2 leading-6 max-[850px]:mt-1 max-[850px]:pt-1 max-[850px]:leading-5">
            <span className="size-3.5 home-emblem" />
            {confirmed ? 'Merged by Mia' : updated ? 'Awaiting review' : 'Agent editing…'}
          </div>
        </>
      )}
    </div>
  )
}
