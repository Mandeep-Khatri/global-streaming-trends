export type GenreKey = 'Drama' | 'Comedy' | 'Action' | 'Sci-Fi' | 'Documentary' | 'Thriller' | 'Animation'

export type CountryViewData = {
  iso3: string
  name: string
  region: 'Americas' | 'Europe' | 'Asia' | 'Africa' | 'Oceania'
  lat: number
  lon: number
  hours: number
  genreShare: Record<GenreKey, number>
}

export type MockData = {
  byCountry: CountryViewData[]
  globalTimeSeries: Array<{ date: string; hours: number }>
  genreBreakdown: Record<GenreKey, number>
}

export function buildMockData({ seed, year }: { seed: string; year: number }): MockData {
  const rnd = mulberry32(hashString(seed + year))
  const countries: Array<{ iso3: string; name: string; region: CountryViewData['region']; lat: number; lon: number }> = [
    { iso3: 'USA', name: 'United States', region: 'Americas', lat: 39.8, lon: -98.6 },
    { iso3: 'CAN', name: 'Canada', region: 'Americas', lat: 56.1, lon: -106.3 },
    { iso3: 'BRA', name: 'Brazil', region: 'Americas', lat: -14.2, lon: -51.9 },
    { iso3: 'MEX', name: 'Mexico', region: 'Americas', lat: 23.6, lon: -102.5 },
    { iso3: 'ARG', name: 'Argentina', region: 'Americas', lat: -38.4, lon: -63.6 },
    { iso3: 'GBR', name: 'United Kingdom', region: 'Europe', lat: 55.4, lon: -3.4 },
    { iso3: 'FRA', name: 'France', region: 'Europe', lat: 46.2, lon: 2.2 },
    { iso3: 'DEU', name: 'Germany', region: 'Europe', lat: 51.2, lon: 10.4 },
    { iso3: 'ESP', name: 'Spain', region: 'Europe', lat: 40.4, lon: -3.7 },
    { iso3: 'ITA', name: 'Italy', region: 'Europe', lat: 41.9, lon: 12.6 },
    { iso3: 'NGA', name: 'Nigeria', region: 'Africa', lat: 9.1, lon: 8.7 },
    { iso3: 'ZAF', name: 'South Africa', region: 'Africa', lat: -30.6, lon: 22.9 },
    { iso3: 'EGY', name: 'Egypt', region: 'Africa', lat: 26.8, lon: 30.8 },
    { iso3: 'KEN', name: 'Kenya', region: 'Africa', lat: -0.0, lon: 37.9 },
    { iso3: 'ETH', name: 'Ethiopia', region: 'Africa', lat: 9.1, lon: 40.5 },
    { iso3: 'CHN', name: 'China', region: 'Asia', lat: 35.9, lon: 104.2 },
    { iso3: 'IND', name: 'India', region: 'Asia', lat: 20.6, lon: 78.9 },
    { iso3: 'JPN', name: 'Japan', region: 'Asia', lat: 36.2, lon: 138.3 },
    { iso3: 'KOR', name: 'South Korea', region: 'Asia', lat: 36.5, lon: 127.9 },
    { iso3: 'IDN', name: 'Indonesia', region: 'Asia', lat: -0.8, lon: 113.9 },
    { iso3: 'AUS', name: 'Australia', region: 'Oceania', lat: -25.3, lon: 133.8 },
    { iso3: 'NZL', name: 'New Zealand', region: 'Oceania', lat: -40.9, lon: 174.9 }
  ]

  const byCountry: CountryViewData[] = countries.map(c => {
    // Base population/viewer factor + random
    const base = regionBase(c.region)
    const variability = 0.6 + rnd() * 0.8
    const hours = Math.round(base * variability * (0.9 + 0.2 * rnd()))
    const genreShare = normalizeShares({
      Drama: 0.18 + rnd() * 0.15,
      Comedy: 0.16 + rnd() * 0.12,
      Action: 0.16 + rnd() * 0.15,
      'Sci-Fi': 0.12 + rnd() * 0.12,
      Documentary: 0.08 + rnd() * 0.10,
      Thriller: 0.15 + rnd() * 0.12,
      Animation: 0.05 + rnd() * 0.10
    })
    return { ...c, hours, genreShare }
  })

  const months = Array.from({ length: 12 }, (_, i) => i)
  const globalTimeSeries = months.map((m) => {
    const seasonBoost = [0, 1, 2].includes(m) ? 1.1 : [10, 11].includes(m) ? 1.2 : 1.0
    const trend = 0.9 + (year - 2019) * 0.03
    const noise = 0.9 + rnd() * 0.2
    const hours = Math.round(400_000_000 * seasonBoost * trend * noise)
    return { date: `${year}-${String(m + 1).padStart(2, '0')}`, hours }
  })

  const genreBreakdown = normalizeShares({
    Drama: sumShare(byCountry, 'Drama'),
    Comedy: sumShare(byCountry, 'Comedy'),
    Action: sumShare(byCountry, 'Action'),
    'Sci-Fi': sumShare(byCountry, 'Sci-Fi'),
    Documentary: sumShare(byCountry, 'Documentary'),
    Thriller: sumShare(byCountry, 'Thriller'),
    Animation: sumShare(byCountry, 'Animation')
  }, true)

  return { byCountry, globalTimeSeries, genreBreakdown }
}

function regionBase(region: CountryViewData['region']): number {
  switch (region) {
    case 'Americas': return 180_000_000
    case 'Europe': return 160_000_000
    case 'Asia': return 260_000_000
    case 'Africa': return 90_000_000
    case 'Oceania': return 30_000_000
  }
}

function sumShare(countries: CountryViewData[], key: GenreKey): number {
  return countries.reduce((acc, c) => acc + c.hours * (c.genreShare[key] ?? 0), 0)
}

function normalizeShares<T extends Record<string, number>>(obj: T, toAbsolute = false): T {
  const total = Object.values(obj).reduce((a, b) => a + b, 0)
  const out = { ...obj }
  for (const k of Object.keys(out)) {
    // @ts-expect-error safe indexing
    out[k] = total ? (toAbsolute ? out[k] : out[k] / total) : 0
  }
  return out
}

function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function hashString(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)
  }
  return h >>> 0
}


