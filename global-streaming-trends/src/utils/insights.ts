import type { CountryViewData, GenreKey } from '@/services/mock'

export type DeriveInsightsInput = {
  year: number
  genre: string
  region: string
  timeSeries: Array<{ date: string; hours: number }>
  genreBreakdown?: Record<GenreKey, number>
  countries: CountryViewData[]
}

export type Insight = {
  title: string
  body: string
  tone?: 'positive' | 'neutral' | 'negative'
}

export function deriveInsights(input: DeriveInsightsInput): Insight[] {
  const out: Insight[] = []

  if (input.timeSeries.length >= 2) {
    const first = input.timeSeries[0].hours
    const last = input.timeSeries[input.timeSeries.length - 1].hours
    const pct = percentChange(first, last)
    out.push({
      title: pct >= 0 ? 'Global momentum' : 'Softening engagement',
      body: pct >= 0
        ? `Viewing time rose ${fmtPct(pct)} across ${input.year}.`
        : `Viewing time declined ${fmtPct(Math.abs(pct))} over ${input.year}.`,
      tone: pct >= 0 ? 'positive' : 'negative'
    })
  }

  if (input.genreBreakdown) {
    const entries = Object.entries(input.genreBreakdown)
    const top = entries.sort((a, b) => b[1] - a[1])[0]
    if (top) {
      out.push({
        title: `Top genre: ${top[0]}`,
        body: `${top[0]} captured ${fmtPctOfTotal(top[1], sumValues(input.genreBreakdown))} of hours watched.`,
        tone: 'neutral'
      })
    }
    const sciFi = input.genreBreakdown['Sci-Fi']
    const drama = input.genreBreakdown['Drama']
    if (sciFi && drama && sciFi > drama * 0.9) {
      out.push({
        title: 'Sci‑Fi on the rise',
        body: `Sci‑Fi nearly matched Drama in share this year, signaling a shift toward high‑concept stories.`,
        tone: 'positive'
      })
    }
  }

  if (input.countries.length) {
    const top3 = [...input.countries].sort((a, b) => b.hours - a.hours).slice(0, 3)
    const list = top3.map(c => `${c.name} (${formatM(c.hours)} hrs)`).join(', ')
    out.push({
      title: 'Where people watched most',
      body: `Top countries: ${list}.`,
      tone: 'neutral'
    })
    const regionAgg = aggregateBy(input.countries, 'region')
    const regionTop = regionAgg.sort((a, b) => b.hours - a.hours)[0]
    if (regionTop) {
      out.push({
        title: `Regional standout: ${regionTop.region}`,
        body: `${regionTop.region} led with ${formatM(regionTop.hours)} hours watched.`,
        tone: 'positive'
      })
    }
  }

  if (input.genre !== 'All') {
    out.push({
      title: `Focused on ${input.genre}`,
      body: `All visuals reflect ${input.genre} share within selected regions.`,
      tone: 'neutral'
    })
  }

  return out
}

function percentChange(a: number, b: number): number {
  if (a === 0) return 0
  return ((b - a) / a) * 100
}
function fmtPct(n: number) {
  return `${Math.abs(n).toFixed(1)}%`
}
function fmtPctOfTotal(value: number, total: number) {
  if (!total) return '0.0%'
  return `${((value / total) * 100).toFixed(1)}%`
}
function sumValues(obj: Record<string, number>) {
  return Object.values(obj).reduce((a, b) => a + b, 0)
}
function aggregateBy(countries: CountryViewData[], key: 'region') {
  const map = new Map<string, number>()
  for (const c of countries) {
    map.set(c[key], (map.get(c[key]) ?? 0) + c.hours)
  }
  return Array.from(map, ([region, hours]) => ({ region, hours }))
}
function formatM(n: number) {
  return `${Math.round(n / 1_000_000)}M`
}


