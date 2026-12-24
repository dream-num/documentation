import { useId } from 'react'

interface ISdkSketchProps {
  sdk: 'server' | 'ai'
  className: string
}

export function SdkSketch({ sdk, className }: ISdkSketchProps) {
  const pattern = useId()
  const hatch = `url(#${pattern})`
  const paper = 'var(--paper)'
  const tint = 'var(--tint)'
  const green = 'var(--green-ink)'
  const violet = 'var(--violet-ink)'
  const wires =
    sdk === 'server'
      ? 'M84 58h20c15 0 12-13 26-13h18M84 82h20c15 0 12 13 26 13h18M210 58h19c14 0 11-17 26-17h23M210 82h19c14 0 11 17 26 17h23'
      : 'M90 67h22c13 0 13 20 26 20h13c14 0 14-17 28-17h18c15 0 12-18 28-18h43M90 77h22c13 0 13-24 26-24h13c14 0 14 17 28 17h18c15 0 12 18 28 18h43'

  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 360 140"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern id={pattern} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill={tint} stroke="none" />
          <path d="M-1 1 1 -1M0 4 4 0M3 5 5 3" strokeWidth=".7" opacity=".66" />
        </pattern>
      </defs>
      <path
        d="M16 86h6m-3-3v6m89-67h6m-3-3v6m-21 87h6m-3-3v6m143-92h6m-3-3v6m82 84h6m-3-3v6m13-74h6m-3-3v6"
        opacity=".5"
      />
      <path d={wires} strokeWidth="1.2" opacity=".48" />
      <path
        d={wires}
        stroke={sdk === 'server' ? green : violet}
        strokeDasharray="6 44"
        strokeDashoffset="13"
        strokeWidth="2"
      />
      {sdk === 'server' ? (
        <>
          {/* Two cursors in a shared spreadsheet. */}
          <rect x="32" y="47" width="61" height="48" rx="3" fill={hatch} />
          <rect x="28" y="43" width="61" height="48" rx="3" fill={paper} />
          <path d="M28 53h61M28 66h61M28 78h61M47 53v38M70 53v38" opacity=".65" />
          <path d="M34 48h.1m4 0h.1m4 0h.1" strokeWidth="2.5" />
          <path d="M47 53h23v13H47z" fill={tint} />
          <path d="m66 63 5 14 3-6 6-2Z" fill={paper} strokeWidth="1.8" />
          <path d="M28 66h19v12H28z" stroke={green} fill="var(--green-wash)" />
          <path d="m42 75 5 14 3-6 6-2Z" stroke={green} fill={paper} strokeWidth="1.8" />

          {/* Server rack. */}
          {[37, 61, 85].map((y) => (
            <g key={y} transform={`translate(143 ${y})`}>
              <rect x="4" y="4" width="70" height="18" rx="2" fill={hatch} />
              <rect width="70" height="18" rx="2" fill={paper} />
              <path d="M8 6v6m4-6v6m4-6v6m4-6v6m4-6v6" />
              <circle cx="52" cy="9" r="2" fill={tint} />
              <circle cx="60" cy="9" r="2" stroke={green} fill="var(--green-wash)" />
            </g>
          ))}
          <g fill={paper}>
            <circle cx="116" cy="51" r="2.5" />
            <circle cx="243" cy="91" r="2.5" />
            <path d="M272 23h21l9 9v28h-30Z" />
            <path d="M265 28h21l9 9v28h-30Z" />
          </g>
          <path d="M286 28v9h9" fill={tint} />
          <path d="M271 41h8m-8 6h18m-18 6h15m-15 6h10" />
          <path d="M264 84v24c0 10 40 10 40 0V84" fill={paper} />
          <path d="M264 96c0 10 40 10 40 0m-40-6c0 10 40 10 40 0" opacity=".72" />
          <ellipse cx="284" cy="84" rx="20" ry="7" fill={hatch} />
          <path d="M270 104h.1m4 1h.1" strokeWidth="2.5" stroke={green} />
        </>
      ) : (
        <>
          {/* CLI, agent and a reviewed change. */}
          <rect x="32" y="46" width="76" height="56" rx="3" fill={hatch} />
          <rect x="28" y="42" width="76" height="56" rx="3" fill={paper} />
          <path d="M28 54h76" />
          <path d="M35 48h.1m5 0h.1m5 0h.1" strokeWidth="2.5" />
          <path d="m39 65 6 5-6 5m11 0h10" stroke={violet} strokeWidth="2.2" />
          <path d="M39 85h15m6 0h25" opacity=".55" />
          <g stroke={violet}>
            <circle cx="179" cy="70" r="35" strokeDasharray="2 5" opacity=".54" />
            <path
              d="M179 42c2 18 8 26 27 28-19 2-25 10-27 28-2-18-8-26-27-28 19-2 25-10 27-28Z"
              fill="var(--violet-wash)"
              strokeWidth="1.7"
            />
            <path d="M179 53c2 10 6 15 16 17-10 2-14 7-16 17-2-10-6-15-16-17 10-2 14-7 16-17Z" fill={paper} />
            <path d="M204 34q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10Z" fill={paper} />
          </g>
          <path d="M265 34h45v70h-45Z" fill={hatch} />
          <path d="M254 40h50v70h-50Z" fill={tint} />
          <path d="M247 30h40l10 10v63h-50Z" fill={paper} />
          <path d="M287 30v10h10" fill={tint} />
          <path d="M255 41h16m-16 7h26m-26 36h30m-30 7h14" />
          <path d="M252 54h40v10h-40z" stroke="none" fill="var(--violet-wash)" />
          <path d="M256 59h4m5 0h18" stroke={violet} />
          <g stroke={green}>
            <path d="M252 67h40v10h-40z" stroke="none" fill="var(--green-wash)" />
            <path d="M256 72h4m-2-2v4m7-2h22" />
            <circle cx="299" cy="96" r="12" fill={paper} />
            <path d="m293 96 4 4 8-9" strokeWidth="2" />
          </g>
        </>
      )}
    </svg>
  )
}
