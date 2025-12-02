// Minimal TMDB trending fetcher with graceful fallback to empty.
// Requires VITE_TMDB_API_KEY; otherwise returns empty time series.

export async function fetchTmdbTrends({ year }: { year: number }): Promise<{ timeSeries: Array<{ date: string; hours: number }> }> {
  const apiKey = import.meta.env.VITE_TMDB_API_KEY as string | undefined
  if (!apiKey) {
    return { timeSeries: [] }
  }
  try {
    const base = 'https://api.themoviedb.org/3'
    const url = `${base}/trending/all/week?api_key=${apiKey}`
    const res = await fetch(url)
    if (!res.ok) throw new Error('TMDB request failed')
    const json = await res.json()
    // Create a synthetic weekly time series from results popularity
    const results: Array<{ popularity?: number }> = json.results ?? []
    const weeks = Math.max(8, Math.min(20, results.length))
    const out: Array<{ date: string; hours: number }> = []
    const now = new Date(year, 0, 7) // first week
    for (let i = 0; i < weeks; i++) {
      const popularity = results[i]?.popularity ?? 50
      const hours = Math.round(50_000_000 + popularity * 500_000)
      const d = new Date(now.getTime())
      d.setDate(now.getDate() + i * 7)
      out.push({ date: d.toISOString().slice(0, 10), hours })
    }
    return { timeSeries: out }
  } catch {
    return { timeSeries: [] }
  }
}


