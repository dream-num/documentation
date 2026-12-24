import { LocaleType } from '@univerjs/core'

// Canvas objects store literal colors. The renderer maps these to the homepage palette at paint time.
export const palette = {
  ink: '#1C1C1E',
  muted: '#616164',
  emphasis: '#303033',
  line: '#58585C',
  edge: '#E1E1E3',
  tint: '#EBEBED',
  wash: '#F8F8F9',
  paper: '#FFFFFF',
  green: '#218054',
  teal: '#197D75',
  violet: '#7955AD',
  orange: '#B65126',
  red: '#BC374C',
  docs: '#3F62B2',
  mint: '#E5F3EC',
  lilac: '#F1EDF9',
  warning: '#FCF0E9',
  outline: '#AAAAB0',
  bar: '#D1D1D6',
}

const darkPalette: typeof palette = {
  ink: '#F2F2F3',
  muted: '#ACACB1',
  emphasis: '#DEDEE0',
  line: '#B7B7BC',
  edge: '#323235',
  tint: '#2A2A2E',
  wash: '#1A1A1C',
  paper: '#121214',
  green: '#77C89E',
  teal: '#77C8BD',
  violet: '#C6A9EE',
  orange: '#F2AB83',
  red: '#EE93A1',
  docs: '#9DB8F2',
  mint: '#1B3329',
  lilac: '#30263F',
  warning: '#392B24',
  outline: '#64646B',
  bar: '#424248',
}
export const darkColors = new Map(
  Object.entries(palette).map(([key, value]) => [value, darkPalette[key as keyof typeof palette]]),
)

darkColors.set('#FFF', darkPalette.paper)
darkColors.set('GRAY.0', darkPalette.paper)

const sessions = [
  {
    product: 'Sheets',
    title: 'Build a live budget',
    lead: 'Ada',
    room: 'A',
    time: '10:00',
    seats: 64,
    requests: 76,
    color: palette.green,
    unitCost: 7,
    fixedCost: 120,
    limit: 600,
    extra: 9,
  },
  {
    product: 'Docs',
    title: 'Publish a team guide',
    lead: 'Lin',
    room: 'B',
    time: '10:00',
    seats: 48,
    requests: 42,
    color: palette.docs,
    unitCost: 4,
    fixedCost: 90,
    limit: 300,
    extra: 0,
  },
  {
    product: 'Slides',
    title: 'Present live data',
    lead: 'Sam',
    room: 'C',
    time: '10:00',
    seats: 48,
    requests: 39,
    color: palette.orange,
    unitCost: 5,
    fixedCost: 110,
    limit: 350,
    extra: 0,
  },
  {
    product: 'Bases',
    title: 'Plan a release',
    lead: 'Kai',
    room: 'A',
    time: '14:00',
    seats: 40,
    requests: 46,
    color: palette.teal,
    unitCost: 8,
    fixedCost: 150,
    limit: 450,
    extra: 5,
  },
  {
    product: 'Boards',
    title: 'Map a workflow',
    lead: 'Mia',
    room: 'B',
    time: '14:00',
    seats: 36,
    requests: 31,
    color: palette.violet,
    unitCost: 6,
    fixedCost: 80,
    limit: 300,
    extra: 0,
  },
  {
    product: 'PDFs',
    title: 'Review a proof',
    lead: 'Leo',
    room: 'C',
    time: '14:00',
    seats: 36,
    requests: 25,
    color: palette.red,
    unitCost: 3,
    fixedCost: 125,
    limit: 260,
    extra: 0,
  },
].map((session) => {
  const confirmed = Math.min(session.requests, session.seats)
  return Object.assign(session, {
    confirmed,
    waiting: session.requests - confirmed,
    forecast: session.unitCost * confirmed + session.fixedCost,
  })
})

const seats = sessions.reduce((total, s) => total + s.seats, 0)
const requests = sessions.reduce((total, s) => total + s.requests, 0)
const confirmed = sessions.reduce((total, s) => total + s.confirmed, 0)
const balance = sessions.reduce((total, s) => total + s.limit - s.forecast, 0)
const fee = 45
const options = [
  { label: 'Current plan', places: sessions.map(() => 0) },
  { label: 'Within budget', places: sessions.map((s) => s.extra) },
  { label: 'Full waitlist', places: sessions.map((s) => s.waiting) },
].map(({ label, places }) => {
  const accepted = places.reduce((total, n) => total + n, 0)
  const materials = places.reduce((total, n, i) => total + n * sessions[i].unitCost, 0)
  const staffing = places.filter(Boolean).length * fee
  const cost = materials + staffing
  return {
    label,
    accepted,
    materials,
    staffing,
    cost,
    remaining: requests - confirmed - accepted,
    balance: balance - cost,
  }
})

export const workshop = {
  locale: LocaleType.EN_US,
  name: 'Univer Developer Workshop',
  sessions,
  seats,
  requests,
  confirmed,
  waiting: requests - confirmed,
  balance,
  fee,
  options,
}
