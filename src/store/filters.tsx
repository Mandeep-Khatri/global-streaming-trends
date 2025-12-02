import { createContext, useContext, useMemo, useState, ReactNode } from 'react'

export type RegionFilter = 'All' | 'Americas' | 'Europe' | 'Asia' | 'Africa' | 'Oceania'
export type GenreFilter = 'All' | 'Drama' | 'Comedy' | 'Action' | 'Sci-Fi' | 'Documentary' | 'Thriller' | 'Animation'

type FiltersContextValue = {
  year: number
  setYear: (y: number) => void
  genre: GenreFilter
  setGenre: (g: GenreFilter) => void
  region: RegionFilter
  setRegion: (r: RegionFilter) => void
}

const FiltersContext = createContext<FiltersContextValue | null>(null)

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [year, setYear] = useState<number>(2024)
  const [genre, setGenre] = useState<GenreFilter>('All')
  const [region, setRegion] = useState<RegionFilter>('All')

  const value = useMemo(() => ({ year, setYear, genre, setGenre, region, setRegion }), [year, genre, region])
  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>
}

export function useFilters() {
  const ctx = useContext(FiltersContext)
  if (!ctx) {
    throw new Error('useFilters must be used within FiltersProvider')
  }
  return ctx
}


