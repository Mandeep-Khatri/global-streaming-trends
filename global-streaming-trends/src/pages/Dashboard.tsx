import Controls from '@/components/Controls'
import ChartTimeSeries from '@/components/ChartTimeSeries'
import GenreBreakdown from '@/components/GenreBreakdown'
import WorldMap from '@/components/WorldMap'
import InsightPanel from '@/components/InsightPanel'
import { useFilters } from '@/store/filters'
import { useEffect, useMemo, useState } from 'react'
import { buildMockData, type CountryViewData, type GenreKey } from '@/services/mock'
import { fetchTmdbTrends } from '@/services/tmdb'
import { deriveInsights } from '@/utils/insights'

export default function Dashboard() {
  const { year, genre, region } = useFilters()
  const [viewData, setViewData] = useState<CountryViewData[]>([])
  const [timeSeries, setTimeSeries] = useState<Array<{ date: string; hours: number }>>([])
  const [genreBreakdown, setGenreBreakdown] = useState<Record<GenreKey, number>>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const tmdb = await fetchTmdbTrends({ year })
        const mock = buildMockData({ seed: String(year), year })
        const merged = mock // For country-level we use mock; TMDB enriches global time series
        if (!cancelled) {
          setViewData(merged.byCountry)
          setTimeSeries(tmdb.timeSeries.length ? tmdb.timeSeries : mock.globalTimeSeries)
          setGenreBreakdown(mock.genreBreakdown)
        }
      } catch (e) {
        console.error(e)
        const mock = buildMockData({ seed: String(year), year })
        if (!cancelled) {
          setViewData(mock.byCountry)
          setTimeSeries(mock.globalTimeSeries)
          setGenreBreakdown(mock.genreBreakdown)
          setError('Using mock data due to API limitations.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [year])

  const filteredCountries = useMemo(() => {
    return viewData
      .filter(c => (region === 'All' ? true : c.region === region))
      .map(c => ({
        ...c,
        hours: genre === 'All' ? c.hours : Math.round(c.hours * (c.genreShare[genre] ?? 0))
      }))
  }, [viewData, region, genre])

  const insights = useMemo(() => {
    return deriveInsights({
      year,
      genre,
      region,
      timeSeries,
      genreBreakdown,
      countries: filteredCountries
    })
  }, [year, genre, region, timeSeries, genreBreakdown, filteredCountries])

  return (
    <div className="dashboard">
      <Controls />
      {loading ? (
        <div className="loading" role="status" aria-live="polite">Loading data…</div>
      ) : (
        <>
          {error && <div className="callout" role="note">{error}</div>}
          <section className="grid">
            <div className="grid-left">
              <WorldMap
                data={filteredCountries}
                selectedYear={year}
                selectedGenre={genre}
              />
              <div className="charts-row">
                <div className="panel">
                  <h3 className="panel-title">Hours Watched Over Time</h3>
                  <ChartTimeSeries data={timeSeries} />
                </div>
                <div className="panel">
                  <h3 className="panel-title">Genre Breakdown</h3>
                  {genreBreakdown && <GenreBreakdown data={genreBreakdown} />}
                </div>
              </div>
            </div>
            <aside className="grid-right" aria-label="Insights">
              <InsightPanel insights={insights} />
            </aside>
          </section>
        </>
      )}
    </div>
  )
}


