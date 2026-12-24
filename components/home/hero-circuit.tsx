'use client'

import type { CSSProperties } from 'react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { UniverIconName } from '@/lib/univer-icons'
import { UniverIcon } from '@/components/univer-icon'
import { clsx } from '@/lib/clsx'

interface IPoint {
  x: number
  y: number
}

interface IProductDef {
  id: 'sheets' | 'docs' | 'slides' | 'bases' | 'boards' | 'pdf'
  label: string
  icon: UniverIconName
  color: string
  side: 'left' | 'right'
  slot: 'top' | 'mid' | 'bot'
  phase: number
}

interface IBuiltChannel extends IProductDef {
  cx: number
  cy: number
  d: string
  samples: IPoint[]
  cumLen: number[]
  totalLen: number
  chipDist: number
}

interface IBoardLayout {
  width: number
  height: number
  channels: IBuiltChannel[]
  auxPaths: string[]
  vias: IPoint[]
  bridgeY: number
  busLeftX: number
  busRightX: number
}

interface IPulse {
  channelIndex: number
  progress: number
  speed: number
  tailLen: number
  boost: number
}

const PRODUCTS: readonly IProductDef[] = [
  { id: 'sheets', label: 'Sheets', icon: 'SheetsAppIcon', color: '#35BD4B', side: 'left', slot: 'top', phase: 0.0 },
  { id: 'docs', label: 'Docs', icon: 'DocsAppIcon', color: '#4B7DFF', side: 'left', slot: 'mid', phase: 0.34 },
  { id: 'slides', label: 'Slides', icon: 'SlidesAppIcon', color: '#FF6B4B', side: 'left', slot: 'bot', phase: 0.68 },
  { id: 'bases', label: 'Bases', icon: 'BasesAppIcon', color: '#14B8A6', side: 'right', slot: 'top', phase: 0.17 },
  { id: 'boards', label: 'Boards', icon: 'BoardsAppIcon', color: '#8B5CF6', side: 'right', slot: 'mid', phase: 0.51 },
  { id: 'pdf', label: 'PDF', icon: 'PdfAppIcon', color: '#E5484D', side: 'right', slot: 'bot', phase: 0.84 },
]

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function hexToRgba(hex: string, alpha: number) {
  const clean = hex.replace('#', '')
  const r = Number.parseInt(clean.slice(0, 2), 16)
  const g = Number.parseInt(clean.slice(2, 4), 16)
  const b = Number.parseInt(clean.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function buildFilletedRoute(vertices: IPoint[], radius = 10) {
  const samples: IPoint[] = []
  let d = ''

  if (vertices.length < 2) {
    return { d: '', samples, cumLen: [0], totalLen: 0 }
  }

  d = `M${vertices[0].x.toFixed(1)} ${vertices[0].y.toFixed(1)}`
  samples.push(vertices[0])

  for (let i = 1; i < vertices.length - 1; i += 1) {
    const prev = vertices[i - 1]
    const curr = vertices[i]
    const next = vertices[i + 1]

    const v1x = curr.x - prev.x
    const v1y = curr.y - prev.y
    const v2x = next.x - curr.x
    const v2y = next.y - curr.y
    const len1 = Math.hypot(v1x, v1y)
    const len2 = Math.hypot(v2x, v2y)

    if (len1 < 1 || len2 < 1) continue

    const r = Math.min(radius, len1 * 0.42, len2 * 0.42)
    const p1 = { x: curr.x - (v1x / len1) * r, y: curr.y - (v1y / len1) * r }
    const p2 = { x: curr.x + (v2x / len2) * r, y: curr.y + (v2y / len2) * r }

    d += ` L${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`

    const last = samples[samples.length - 1]
    const segLen = Math.hypot(p1.x - last.x, p1.y - last.y)
    const segSteps = Math.max(1, Math.ceil(segLen / 8))
    for (let s = 1; s <= segSteps; s += 1) {
      const t = s / segSteps
      samples.push({ x: lerp(last.x, p1.x, t), y: lerp(last.y, p1.y, t) })
    }

    const curveSteps = 6
    for (let s = 1; s <= curveSteps; s += 1) {
      const t = s / curveSteps
      const omt = 1 - t
      samples.push({
        x: omt * omt * p1.x + 2 * omt * t * curr.x + t * t * p2.x,
        y: omt * omt * p1.y + 2 * omt * t * curr.y + t * t * p2.y,
      })
    }
  }

  const end = vertices[vertices.length - 1]
  d += ` L${end.x.toFixed(1)} ${end.y.toFixed(1)}`
  const last = samples[samples.length - 1]
  const endLen = Math.hypot(end.x - last.x, end.y - last.y)
  const endSteps = Math.max(1, Math.ceil(endLen / 8))
  for (let s = 1; s <= endSteps; s += 1) {
    const t = s / endSteps
    samples.push({ x: lerp(last.x, end.x, t), y: lerp(last.y, end.y, t) })
  }

  const cumLen = [0]
  for (let i = 1; i < samples.length; i += 1) {
    cumLen.push(cumLen[i - 1] + Math.hypot(samples[i].x - samples[i - 1].x, samples[i].y - samples[i - 1].y))
  }

  return { d, samples, cumLen, totalLen: cumLen[cumLen.length - 1] }
}

function findNearestArcDist(samples: IPoint[], cumLen: number[], target: IPoint) {
  let bestIdx = 0
  let bestDistSq = Number.POSITIVE_INFINITY
  for (let i = 0; i < samples.length; i += 1) {
    const dx = samples[i].x - target.x
    const dy = samples[i].y - target.y
    const dSq = dx * dx + dy * dy
    if (dSq < bestDistSq) {
      bestDistSq = dSq
      bestIdx = i
    }
  }
  return cumLen[bestIdx]
}

function samplePointAtDist(samples: IPoint[], cumLen: number[], dist: number): IPoint {
  if (dist <= 0) return samples[0]
  const lastIdx = samples.length - 1
  if (dist >= cumLen[lastIdx]) return samples[lastIdx]

  let lo = 0
  let hi = lastIdx
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1
    if (cumLen[mid] <= dist) lo = mid
    else hi = mid
  }
  const seg = cumLen[hi] - cumLen[lo]
  const t = seg > 0.0001 ? (dist - cumLen[lo]) / seg : 0
  return {
    x: lerp(samples[lo].x, samples[hi].x, t),
    y: lerp(samples[lo].y, samples[hi].y, t),
  }
}

function computeBoardLayout(width: number, height: number): IBoardLayout {
  const cx = width * 0.5
  const safeHalf = Math.min(450, width * 0.3)
  const leftOuter = Math.max(38, cx - safeHalf - 250)
  const leftInner = Math.max(leftOuter + 120, cx - safeHalf - 30)

  const sheetsX = Math.round(lerp(leftOuter, leftInner, 0.86))
  const docsX = Math.round(lerp(leftOuter, leftInner, 0.14))
  const slidesX = Math.round(lerp(leftOuter, leftInner, 0.48))

  const topY = Math.round(Math.max(76, height * 0.21))
  const midY = Math.round(height * 0.49)
  const botY = Math.round(Math.min(height - 118, height * 0.75))

  const docsSpineX = Math.round((slidesX + sheetsX) * 0.5)

  const railTopY = Math.round(height - 54)
  const railMidY = Math.round(height - 36)
  const railBotY = Math.round(height - 18)

  const laneInnerX = Math.round(cx - 14)
  const laneMidX = Math.round(cx - 36)
  const laneOuterX = Math.round(cx - 58)

  const mirror = (pts: IPoint[]) => pts.map((p) => ({ x: width - p.x, y: p.y }))

  const topLead = Math.min(54, topY - 12)
  const sheetsVerts: IPoint[] = [
    { x: sheetsX + topLead, y: -12 },
    { x: sheetsX + topLead, y: topY - topLead },
    { x: sheetsX, y: topY },
    { x: sheetsX, y: railTopY - 22 },
    { x: sheetsX + 22, y: railTopY },
    { x: laneInnerX - 18, y: railTopY },
    { x: laneInnerX, y: railTopY + 18 },
    { x: laneInnerX, y: height + 4 },
  ]

  const docsDropDiag = Math.min(18, Math.max(10, docsSpineX - docsX - 28))
  const docsVerts: IPoint[] = [
    { x: -12, y: midY },
    { x: docsX, y: midY },
    { x: docsSpineX - docsDropDiag, y: midY },
    { x: docsSpineX, y: midY + docsDropDiag },
    { x: docsSpineX, y: railMidY - 18 },
    { x: docsSpineX + 18, y: railMidY },
    { x: laneMidX - 14, y: railMidY },
    { x: laneMidX, y: railMidY + 14 },
    { x: laneMidX, y: height + 4 },
  ]

  const slidesVerts: IPoint[] = [
    { x: -12, y: botY },
    { x: slidesX, y: botY },
    { x: slidesX, y: railBotY - 16 },
    { x: slidesX + 16, y: railBotY },
    { x: laneOuterX - 10, y: railBotY },
    { x: laneOuterX, y: railBotY + 10 },
    { x: laneOuterX, y: height + 4 },
  ]

  const routeMap: Record<IProductDef['id'], { cx: number; cy: number; verts: IPoint[] }> = {
    sheets: { cx: sheetsX, cy: topY, verts: sheetsVerts },
    docs: { cx: docsX, cy: midY, verts: docsVerts },
    slides: { cx: slidesX, cy: botY, verts: slidesVerts },
    bases: { cx: width - sheetsX, cy: topY, verts: mirror(sheetsVerts) },
    boards: { cx: width - docsX, cy: midY, verts: mirror(docsVerts) },
    pdf: { cx: width - slidesX, cy: botY, verts: mirror(slidesVerts) },
  }

  const channels: IBuiltChannel[] = PRODUCTS.map((prod) => {
    const def = routeMap[prod.id]
    const built = buildFilletedRoute(def.verts, 9)
    const chipDist = findNearestArcDist(built.samples, built.cumLen, { x: def.cx, y: def.cy })
    return {
      ...prod,
      cx: def.cx,
      cy: def.cy,
      d: built.d,
      samples: built.samples,
      cumLen: built.cumLen,
      totalLen: built.totalLen,
      chipDist,
    }
  })

  const leftAuxRoutes: IPoint[][] = [
    [
      { x: sheetsX + topLead + 14, y: -12 },
      { x: sheetsX + topLead + 14, y: topY - topLead + 6 },
      { x: sheetsX + 20, y: topY + 20 },
      { x: sheetsX + 20, y: topY + 76 },
    ],
    [
      { x: -12, y: midY - 14 },
      { x: Math.max(24, docsX - 42), y: midY - 14 },
      { x: Math.max(46, docsX - 20), y: midY - 36 },
    ],
    [
      { x: docsX, y: midY + 22 },
      { x: docsX, y: botY - 46 },
      { x: Math.max(18, docsX - 24), y: botY - 22 },
      { x: -12, y: botY - 22 },
    ],
    [
      { x: -12, y: botY + 14 },
      { x: slidesX - 36, y: botY + 14 },
      { x: slidesX - 18, y: botY + 32 },
    ],
  ]

  const allAuxRoutes = [...leftAuxRoutes, ...leftAuxRoutes.map(mirror)]
  const auxPaths = allAuxRoutes.map((pts) => buildFilletedRoute(pts, 7).d)

  const leftViaPoints: IPoint[] = [
    { x: sheetsX + 20, y: topY + 76 },
    { x: Math.max(46, docsX - 20), y: midY - 36 },
    { x: slidesX - 18, y: botY + 32 },
    { x: sheetsX + 22, y: railTopY },
    { x: docsSpineX + 18, y: railMidY },
    { x: slidesX + 16, y: railBotY },
  ]
  const vias = [...leftViaPoints, ...leftViaPoints.map((v) => ({ x: width - v.x, y: v.y }))]

  return {
    width,
    height,
    channels,
    auxPaths,
    vias,
    bridgeY: railTopY,
    busLeftX: laneOuterX,
    busRightX: width - laneOuterX,
  }
}

export function HeroCircuit() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const chipRefs = useRef<Record<string, SVGGElement | null>>({})
  const hoverIdRef = useRef<string | null>(null)
  const manualPulsesRef = useRef<IPulse[]>([])

  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const prefix = useId().replace(/:/g, '')

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const update = () => {
      const rect = el.getBoundingClientRect()
      const w = Math.round(rect.width)
      const h = Math.round(rect.height)
      if (w >= 900 && h >= 260) {
        setSize((prev) => (prev && prev.width === w && prev.height === h ? prev : { width: w, height: h }))
      }
    }

    const ro = new ResizeObserver(update)
    ro.observe(el)
    update()
    return () => ro.disconnect()
  }, [])

  const layout = useMemo(() => {
    if (!size) return null
    return computeBoardLayout(size.width, size.height)
  }, [size])

  // Synchronized 60 FPS Canvas2D optical signal & interactive cursor-follow probe engine
  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas || !layout) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(layout.width * dpr)
    canvas.height = Math.round(layout.height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reducedMotion = reducedMotionQuery.matches
    let isDark = document.documentElement.classList.contains('dark')
    let inView = true
    let rafId = 0
    let lastTime = performance.now()

    const pointer = {
      targetX: layout.width * 0.5,
      targetY: layout.height * 0.5,
      x: layout.width * 0.5,
      y: layout.height * 0.5,
      active: false,
      alpha: 0,
    }

    const CYCLE_SEC = 6.2
    const ACTIVE_RATIO = 0.62
    const TAIL_LEN = 128

    function drawComet(ch: IBuiltChannel, headDist: number, tailLen: number, boost = 1) {
      if (!ctx) return
      const startDist = Math.max(0, headDist - tailLen)
      const endDist = Math.min(ch.totalLen, headDist)
      if (endDist <= startDist + 1) return

      const edgeFadeIn = Math.min(1, headDist / 56)
      const edgeFadeOut = Math.min(1, Math.max(0, (ch.totalLen + tailLen - headDist) / 72))
      const intensity = Math.min(1, edgeFadeIn * edgeFadeOut * boost)
      if (intensity <= 0.01) return

      const segments = 22
      const step = (endDist - startDist) / segments
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      for (let i = 0; i < segments; i += 1) {
        const d0 = startDist + i * step
        const d1 = d0 + step
        const ratio = (i + 0.5) / segments
        const p0 = samplePointAtDist(ch.samples, ch.cumLen, d0)
        const p1 = samplePointAtDist(ch.samples, ch.cumLen, d1)

        const glowAlpha = ratio * ratio * (isDark ? 0.34 : 0.22) * intensity
        ctx.strokeStyle = hexToRgba(ch.color, glowAlpha)
        ctx.lineWidth = 6
        ctx.beginPath()
        ctx.moveTo(p0.x, p0.y)
        ctx.lineTo(p1.x, p1.y)
        ctx.stroke()

        const coreAlpha = ratio * ratio * (isDark ? 0.96 : 0.88) * intensity
        ctx.strokeStyle = hexToRgba(ch.color, coreAlpha)
        ctx.lineWidth = 1.9
        ctx.beginPath()
        ctx.moveTo(p0.x, p0.y)
        ctx.lineTo(p1.x, p1.y)
        ctx.stroke()
      }

      if (headDist >= 0 && headDist <= ch.totalLen) {
        const tip = samplePointAtDist(ch.samples, ch.cumLen, headDist)
        const tipGlow = ctx.createRadialGradient(tip.x, tip.y, 0.4, tip.x, tip.y, 7.5)
        tipGlow.addColorStop(0, `rgba(255, 255, 255, ${0.95 * intensity})`)
        tipGlow.addColorStop(0.35, hexToRgba(ch.color, 0.85 * intensity))
        tipGlow.addColorStop(1, hexToRgba(ch.color, 0))
        ctx.fillStyle = tipGlow
        ctx.beginPath()
        ctx.arc(tip.x, tip.y, 7.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    function drawFrame(now: number) {
      if (!ctx || !layout) return
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) * 0.001))
      lastTime = now
      const tSec = now * 0.001

      // Smooth damped spring cursor tracking
      pointer.x += (pointer.targetX - pointer.x) * 0.16
      pointer.y += (pointer.targetY - pointer.y) * 0.16
      pointer.alpha += ((pointer.active ? 1 : 0) - pointer.alpha) * 0.12

      ctx.clearRect(0, 0, layout.width, layout.height)

      // 1. Cursor-following PCB substrate torch, conductive trace illumination & glowing vias
      let nearestChipColor = '#4B7DFF'
      let nearestChipDist = Number.POSITIVE_INFINITY
      if (pointer.alpha > 0.01) {
        for (const ch of layout.channels) {
          const d = Math.hypot(pointer.x - ch.cx, pointer.y - ch.cy)
          if (d < nearestChipDist) {
            nearestChipDist = d
            nearestChipColor = ch.color
          }
        }
        const probeColor = nearestChipDist < 260 ? nearestChipColor : '#4B7DFF'

        // Soft ambient electromagnetic field following cursor
        const fieldRadius = 175
        const field = ctx.createRadialGradient(pointer.x, pointer.y, 4, pointer.x, pointer.y, fieldRadius)
        field.addColorStop(0, hexToRgba(probeColor, (isDark ? 0.13 : 0.075) * pointer.alpha))
        field.addColorStop(0.55, hexToRgba(probeColor, (isDark ? 0.045 : 0.025) * pointer.alpha))
        field.addColorStop(1, hexToRgba(probeColor, 0))
        ctx.fillStyle = field
        ctx.beginPath()
        ctx.arc(pointer.x, pointer.y, fieldRadius, 0, Math.PI * 2)
        ctx.fill()

        // Illuminate PCB substrate dots within cursor radius (matching SVG 24px lattice at 12 + k*24)
        const dotRadius = 148
        const minC = Math.max(0, Math.floor((pointer.x - dotRadius - 12) / 24))
        const maxC = Math.min(Math.ceil(layout.width / 24), Math.ceil((pointer.x + dotRadius - 12) / 24))
        const minR = Math.max(0, Math.floor((pointer.y - dotRadius - 12) / 24))
        const maxR = Math.min(Math.ceil(layout.height / 24), Math.ceil((pointer.y + dotRadius - 12) / 24))

        for (let r = minR; r <= maxR; r += 1) {
          const dy = 12 + r * 24 - pointer.y
          for (let c = minC; c <= maxC; c += 1) {
            const dx = 12 + c * 24 - pointer.x
            const dist = Math.hypot(dx, dy)
            if (dist >= dotRadius) continue
            const falloff = (1 - dist / dotRadius) ** 2
            ctx.fillStyle = hexToRgba(probeColor, (isDark ? 0.52 : 0.42) * falloff * pointer.alpha)
            ctx.beginPath()
            ctx.arc(12 + c * 24, 12 + r * 24, 0.9 + falloff * 0.85, 0, Math.PI * 2)
            ctx.fill()
          }
        }

        // Localized trace conductivity glow where cursor passes near any PCB trace
        const traceRadius = 135
        ctx.lineCap = 'round'
        for (const ch of layout.channels) {
          const pts = ch.samples
          for (let i = 0; i < pts.length - 1; i += 1) {
            const mx = (pts[i].x + pts[i + 1].x) * 0.5
            const my = (pts[i].y + pts[i + 1].y) * 0.5
            const dist = Math.hypot(mx - pointer.x, my - pointer.y)
            if (dist >= traceRadius) continue
            const falloff = (1 - dist / traceRadius) ** 1.7
            ctx.strokeStyle = hexToRgba(ch.color, (isDark ? 0.62 : 0.48) * falloff * pointer.alpha)
            ctx.lineWidth = 1.6 + falloff * 1.1
            ctx.beginPath()
            ctx.moveTo(pts[i].x, pts[i].y)
            ctx.lineTo(pts[i + 1].x, pts[i + 1].y)
            ctx.stroke()
          }
        }

        // Light up nearby plated through-hole vias under cursor probe
        const viaRadius = 145
        for (const via of layout.vias) {
          const dist = Math.hypot(via.x - pointer.x, via.y - pointer.y)
          if (dist >= viaRadius) continue
          const falloff = (1 - dist / viaRadius) ** 1.6
          ctx.strokeStyle = hexToRgba(probeColor, (isDark ? 0.85 : 0.68) * falloff * pointer.alpha)
          ctx.lineWidth = 1.4
          ctx.beginPath()
          ctx.arc(via.x, via.y, 3.6 + falloff * 1.6, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      const igniteLevels = layout.channels.map(() => 0)

      if (!reducedMotion) {
        layout.channels.forEach((ch, idx) => {
          const cycle = (tSec / CYCLE_SEC + ch.phase) % 1
          if (cycle < ACTIVE_RATIO) {
            const p = cycle / ACTIVE_RATIO
            const eased = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2
            const headDist = eased * (ch.totalLen + TAIL_LEN)
            drawComet(ch, headDist, TAIL_LEN, 1)

            const delta = headDist - ch.chipDist
            if (delta > -24 && delta < 110) {
              const norm = (delta + 24) / 134
              const wave = Math.sin(norm * Math.PI)
              igniteLevels[idx] = Math.max(igniteLevels[idx], wave * wave)
            }
          }
        })

        const alive: IPulse[] = []
        for (const pulse of manualPulsesRef.current) {
          const ch = layout.channels[pulse.channelIndex]
          if (!ch) continue
          pulse.progress += dt * pulse.speed
          if (pulse.progress < 1) {
            const headDist = ch.chipDist + pulse.progress * (ch.totalLen - ch.chipDist + pulse.tailLen)
            drawComet(ch, headDist, pulse.tailLen, pulse.boost)
            if (pulse.progress < 0.25) {
              igniteLevels[pulse.channelIndex] = Math.max(igniteLevels[pulse.channelIndex], 1 - pulse.progress / 0.25)
            }
            alive.push(pulse)
          }
        }
        manualPulsesRef.current = alive
      }

      // 2. Synchronized chip ignition + proximity pre-energize + subtle magnetic die tilt
      layout.channels.forEach((ch, idx) => {
        const isHovered = hoverIdRef.current === ch.id
        const dx = pointer.x - ch.cx
        const dy = pointer.y - ch.cy
        const dist = Math.hypot(dx, dy)

        // Chips smoothly awaken as the mouse approaches within 170px
        const proxIgnite = pointer.alpha > 0.01 && dist < 170 ? (1 - dist / 170) ** 1.8 * 0.62 * pointer.alpha : 0
        const ignite = isHovered ? 1 : Math.max(igniteLevels[idx], proxIgnite)

        const chipNode = chipRefs.current[ch.id]
        if (chipNode) {
          chipNode.style.setProperty('--ignite', ignite.toFixed(3))
          if (!reducedMotion && pointer.alpha > 0.05 && dist < 140) {
            const pull = (1 - dist / 140) * pointer.alpha
            const tx = Math.max(-2, Math.min(2, (dx / Math.max(18, dist)) * 2 * pull))
            const ty = Math.max(-2, Math.min(2, (dy / Math.max(18, dist)) * 2 * pull))
            chipNode.style.setProperty('--tilt-x', `${tx.toFixed(2)}px`)
            chipNode.style.setProperty('--tilt-y', `${ty.toFixed(2)}px`)
          } else {
            chipNode.style.setProperty('--tilt-x', '0px')
            chipNode.style.setProperty('--tilt-y', '0px')
          }
        }

        if (ignite > 0.015) {
          const radius = 38 + ignite * 14
          const halo = ctx.createRadialGradient(ch.cx, ch.cy, 8, ch.cx, ch.cy, radius)
          halo.addColorStop(0, hexToRgba(ch.color, (isDark ? 0.34 : 0.22) * ignite))
          halo.addColorStop(0.55, hexToRgba(ch.color, (isDark ? 0.1 : 0.06) * ignite))
          halo.addColorStop(1, hexToRgba(ch.color, 0))
          ctx.fillStyle = halo
          ctx.beginPath()
          ctx.arc(ch.cx, ch.cy, radius, 0, Math.PI * 2)
          ctx.fill()

          if (!isHovered && igniteLevels[idx] > 0.15) {
            const ringR = 26 + (1 - igniteLevels[idx]) * 18
            ctx.strokeStyle = hexToRgba(ch.color, 0.3 * igniteLevels[idx])
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.roundRect(ch.cx - ringR, ch.cy - ringR, ringR * 2, ringR * 2, 11)
            ctx.stroke()
          }
        }
      })

      const busGlow = ctx.createRadialGradient(
        layout.width * 0.5,
        layout.height,
        8,
        layout.width * 0.5,
        layout.height,
        130,
      )
      busGlow.addColorStop(0, isDark ? 'rgba(75, 125, 255, 0.12)' : 'rgba(75, 125, 255, 0.06)')
      busGlow.addColorStop(1, 'rgba(75, 125, 255, 0)')
      ctx.fillStyle = busGlow
      ctx.fillRect(layout.width * 0.5 - 140, layout.height - 90, 280, 90)
    }

    function tick(now: number) {
      drawFrame(now)
      if (!reducedMotion && inView) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    function start() {
      window.cancelAnimationFrame(rafId)
      lastTime = performance.now()
      if (reducedMotion || !inView) {
        drawFrame(lastTime)
        return
      }
      rafId = window.requestAnimationFrame(tick)
    }

    const headerEl = container.parentElement
    function handlePointerMove(event: PointerEvent) {
      if (event.pointerType === 'touch' || !container) return
      const rect = container.getBoundingClientRect()
      pointer.targetX = event.clientX - rect.left
      pointer.targetY = event.clientY - rect.top
      pointer.active =
        pointer.targetX >= 0 && pointer.targetX <= rect.width && pointer.targetY >= 0 && pointer.targetY <= rect.height
      if (reducedMotion) drawFrame(performance.now())
    }
    function handlePointerLeave() {
      pointer.active = false
      if (reducedMotion) drawFrame(performance.now())
    }

    headerEl?.addEventListener('pointermove', handlePointerMove, { passive: true })
    headerEl?.addEventListener('pointerleave', handlePointerLeave)

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true
        start()
      },
      { threshold: 0.01 },
    )
    io.observe(container)

    const mo = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark')
      drawFrame(performance.now())
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    function handleMotion(e: MediaQueryListEvent) {
      reducedMotion = e.matches
      start()
    }
    reducedMotionQuery.addEventListener('change', handleMotion)

    start()
    return () => {
      window.cancelAnimationFrame(rafId)
      headerEl?.removeEventListener('pointermove', handlePointerMove)
      headerEl?.removeEventListener('pointerleave', handlePointerLeave)
      io.disconnect()
      mo.disconnect()
      reducedMotionQuery.removeEventListener('change', handleMotion)
    }
  }, [layout])

  function handleChipEnter(channelIndex: number, id: string) {
    hoverIdRef.current = id
    setHoveredId(id)
    manualPulsesRef.current.push({
      channelIndex,
      progress: 0,
      speed: 0.95,
      tailLen: 140,
      boost: 1.25,
    })
  }

  function handleChipLeave(id: string) {
    if (hoverIdRef.current === id) {
      hoverIdRef.current = null
      setHoveredId(null)
    }
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden contain-[layout_style_paint] lg:block"
    >
      {layout && (
        <>
          {/* Layer 1: Unified Full-Width Planar PCB Substrate & Traces */}
          <svg
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            fill="none"
            className="absolute inset-0 block size-full"
          >
            <defs>
              <pattern id={`${prefix}-dots`} width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="12" cy="12" r="0.85" fill="currentColor" />
              </pattern>
              <radialGradient id={`${prefix}-dot-mask-grad`} cx="50%" cy="46%" r="54%">
                <stop offset="0%" stopColor="white" stopOpacity="0.12" />
                <stop offset="52%" stopColor="white" stopOpacity="0.85" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </radialGradient>
              <mask id={`${prefix}-dot-mask`}>
                <rect width={layout.width} height={layout.height} fill={`url(#${prefix}-dot-mask-grad)`} />
              </mask>
            </defs>

            <rect
              width={layout.width}
              height={layout.height}
              fill={`url(#${prefix}-dots)`}
              mask={`url(#${prefix}-dot-mask)`}
              className="text-(--landing-line) opacity-65 dark:opacity-40"
            />

            <g>
              {layout.auxPaths.map((d) => (
                <path
                  key={d}
                  d={d}
                  className="stroke-(--landing-line) stroke-1 opacity-55 [stroke-linecap:round] [stroke-linejoin:round] dark:opacity-40"
                />
              ))}
            </g>

            <line
              x1={layout.busLeftX}
              y1={layout.bridgeY}
              x2={layout.busRightX}
              y2={layout.bridgeY}
              className="stroke-(--landing-line) stroke-1 opacity-70 [stroke-dasharray:2_4]"
            />

            <g>
              {layout.vias.map((via) => (
                <g key={`${via.x}-${via.y}`} transform={`translate(${via.x} ${via.y})`}>
                  <circle r="3.2" className="fill-(--landing-surface) stroke-(--landing-line) stroke-[1.1]" />
                  <circle r="1.2" className="fill-(--landing-muted) opacity-35" />
                </g>
              ))}
            </g>

            {layout.channels.map((ch) => (
              <path
                key={`track-${ch.id}`}
                d={ch.d}
                style={{ '--chip-color': ch.color } as CSSProperties}
                className={clsx(
                  'transition-[stroke,stroke-width,opacity] duration-200 ease-out [stroke-linecap:round] [stroke-linejoin:round]',
                  hoveredId === ch.id
                    ? 'stroke-[color-mix(in_oklab,var(--chip-color)_65%,var(--landing-line))] stroke-[1.5]'
                    : 'stroke-(--landing-line) stroke-[1.25]',
                )}
              />
            ))}
          </svg>

          {/* Layer 2: 60 FPS Canvas2D Tapered Optical Comets & Cursor Probe Illumination */}
          <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 block size-full" />

          {/* Layer 3: Precision Beveled Silicon IC Chips */}
          <svg
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            fill="none"
            className="absolute inset-0 block size-full"
          >
            <defs>
              <linearGradient id={`${prefix}-chip-sheen`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--landing-surface)" />
                <stop offset="100%" stopColor="color-mix(in oklab, var(--landing-line) 24%, var(--landing-surface))" />
              </linearGradient>
            </defs>
            {layout.channels.map((ch, idx) => (
              <g
                key={ch.id}
                ref={(node) => {
                  chipRefs.current[ch.id] = node
                }}
                data-circuit-product={ch.id}
                transform={`translate(${ch.cx} ${ch.cy})`}
                style={{ '--chip-color': ch.color } as CSSProperties}
                className="group/chip pointer-events-auto cursor-default"
                onPointerEnter={() => handleChipEnter(idx, ch.id)}
                onPointerLeave={() => handleChipLeave(ch.id)}
              >
                <rect x="-32" y="-32" width="64" height="64" fill="transparent" />
                <path
                  d="M-28 -22 V-28 H-22 M22 -28 H28 V-22 M28 22 V28 H22 M-22 28 H-28 V22"
                  className="stroke-(--landing-line) stroke-1 opacity-70 transition-[stroke,opacity] duration-200 ease-out group-hover/chip:stroke-[color-mix(in_oklab,var(--chip-color)_55%,var(--landing-line))] group-hover/chip:opacity-100"
                />
                <path
                  d="M-28 -8 H-22 M-28 0 H-22 M-28 8 H-22 M22 -8 H28 M22 0 H28 M22 8 H28 M-8 -28 V-22 M0 -28 V-22 M8 -28 V-22 M-8 22 V28 M0 22 V28 M8 22 V28"
                  className="stroke-(--landing-line) stroke-[1.15] transition-[stroke] duration-200 ease-out [stroke-linecap:round] group-hover/chip:stroke-[color-mix(in_oklab,var(--chip-color)_70%,var(--landing-line))]"
                />
                <rect
                  x="-22"
                  y="-22"
                  width="44"
                  height="44"
                  rx="10"
                  fill={`url(#${prefix}-chip-sheen)`}
                  className="stroke-[color-mix(in_oklab,var(--chip-color)_calc(var(--ignite,0)*68%),var(--landing-line))] stroke-[1.15] drop-shadow-[0_4px_10px_rgba(15,23,42,0.065)] transition-[stroke,filter] duration-150 ease-out group-hover/chip:stroke-(--chip-color) dark:drop-shadow-[0_8px_18px_rgba(0,0,0,0.5)]"
                />
                <rect
                  x="-16.5"
                  y="-16.5"
                  width="33"
                  height="33"
                  rx="6.5"
                  className="fill-[color-mix(in_oklab,var(--chip-color)_calc(var(--ignite,0)*11%),var(--landing-surface))] stroke-[color-mix(in_oklab,var(--chip-color)_calc(var(--ignite,0)*40%),var(--landing-line))] stroke-[0.9] transition-[fill,stroke] duration-150 ease-out group-hover/chip:fill-[color-mix(in_oklab,var(--chip-color)_12%,var(--landing-surface))] group-hover/chip:stroke-[color-mix(in_oklab,var(--chip-color)_45%,transparent)]"
                />
                <circle
                  cx="-11.5"
                  cy="-11.5"
                  r="1.5"
                  className="fill-(--chip-color) opacity-[calc(0.45+var(--ignite,0)*0.55)] group-hover/chip:opacity-100"
                />
                <UniverIcon
                  name={ch.icon}
                  x={-10}
                  y={-10}
                  width={20}
                  height={20}
                  className="[transform:translate(var(--tilt-x,0px),var(--tilt-y,0px))] stroke-none text-[color-mix(in_oklab,var(--chip-color)_calc(var(--ignite,0)*100%),var(--landing-muted))] transition-[color,transform] duration-150 ease-out group-hover/chip:text-(--chip-color)"
                />
                <text
                  y="40"
                  textAnchor="middle"
                  className="-translate-y-0.5 fill-(--landing-muted) font-mono text-[9.5px] font-medium tracking-[0.04em] opacity-0 transition-[opacity,translate,fill] duration-200 ease-out group-hover/chip:translate-y-0 group-hover/chip:fill-(--landing-ink) group-hover/chip:opacity-95"
                >
                  {ch.label}
                </text>
              </g>
            ))}
          </svg>
        </>
      )}
    </div>
  )
}
