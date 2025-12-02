import { useId } from 'react'
import { useFilters, type GenreFilter, type RegionFilter } from '@/store/filters'

const years = Array.from({ length: 9 }, (_, i) => 2017 + i) // 2017..2025
const genres: GenreFilter[] = ['All', 'Drama', 'Comedy', 'Action', 'Sci-Fi', 'Documentary', 'Thriller', 'Animation']
const regions: RegionFilter[] = ['All', 'Americas', 'Europe', 'Asia', 'Africa', 'Oceania']

export default function Controls() {
  const { year, setYear, genre, setGenre, region, setRegion } = useFilters()
  const yearId = useId()
  const genreId = useId()
  const regionId = useId()

  return (
    <section className="controls" aria-label="Filters">
      <div className="control">
        <label htmlFor={yearId} className="label">Year: <span className="label-value">{year}</span></label>
        <input
          id={yearId}
          type="range"
          min={years[0]}
          max={years[years.length - 1]}
          step={1}
          value={year}
          onChange={(e) => setYear(parseInt(e.target.value, 10))}
          aria-valuemin={years[0]}
          aria-valuemax={years[years.length - 1]}
          aria-valuenow={year}
        />
      </div>
      <div className="control">
        <label htmlFor={genreId} className="label">Genre</label>
        <select id={genreId} value={genre} onChange={(e) => setGenre(e.target.value as GenreFilter)} className="select">
          {genres.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>
      <div className="control">
        <label htmlFor={regionId} className="label">Region</label>
        <select id={regionId} value={region} onChange={(e) => setRegion(e.target.value as RegionFilter)} className="select">
          {regions.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
    </section>
  )
}


