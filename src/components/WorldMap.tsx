import { useEffect, useMemo, useRef, useState } from 'react'
import * as d3 from 'd3'
import { feature } from 'topojson-client'
import type { CountryViewData } from '@/services/mock'

type Props = {
  data: CountryViewData[]
  selectedYear: number
  selectedGenre: string
}

type CountryFeature = GeoJSON.Feature<GeoJSON.Geometry, { name?: string; iso_a3?: string }>

const WORLD_TOPO_URL = 'https://unpkg.com/world-atlas@2/countries-110m.json'

export default function WorldMap({ data, selectedYear, selectedGenre }: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [countries, setCountries] = useState<CountryFeature[]>([])
  const [error, setError] = useState<string | null>(null)

  const width = 1000
  const height = 520

  useEffect(() => {
    let cancelled = false
    async function load() {
      setError(null)
      try {
        const res = await fetch(WORLD_TOPO_URL)
        if (!res.ok) throw new Error('Failed to load world map')
        const topo = await res.json()
        const feats = feature(topo, topo.objects.countries).features as CountryFeature[]
        if (!cancelled) setCountries(feats)
      } catch (e) {
        console.error(e)
        if (!cancelled) {
          setError('Map unavailable. Showing regional blocks.')
          // Fallback: minimal rectangles per region
          setCountries([])
        }
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const totals = useMemo(() => data.map(d => d.hours), [data])

  useEffect(() => {
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const g = svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('role', 'img')
      .attr('aria-label', 'World map viewership by country')
      .append('g')

    const projection = d3.geoMercator().fitSize([width, height], {
      type: 'Sphere'
    })
    const path = d3.geoPath(projection)

    const color = d3.scaleQuantile<string>()
      .domain(totals.length ? totals : [0, 1])
      .range(['#7f1d1d', '#991b1b', '#b91c1c', '#dc2626', '#ef4444'])
    const radius = d3.scaleSqrt()
      .domain([0, d3.max(totals) || 1])
      .range([0, 28])

    if (countries.length) {
      const tooltip = d3.select(svgRef.current?.parentElement)
        .append('div')
        .attr('class', 'tooltip')
        .style('position', 'absolute')
        .style('padding', '8px 10px')
        .style('background', '#1b1b1b')
        .style('border', '1px solid #333')
        .style('border-radius', '6px')
        .style('color', '#eee')
        .style('pointer-events', 'none')
        .style('opacity', '0')

      // Land layer
      g.selectAll('path.country')
        .data(countries)
        .join('path')
        .attr('class', 'country')
        .attr('d', path as any)
        .attr('fill', '#151515')
        .attr('stroke', '#0f0f0f')
        .attr('stroke-width', 0.6)

      // Bubble overlay using country centroids
      g.selectAll('circle.bubble')
        .data(data)
        .join('circle')
        .attr('class', 'bubble')
        .attr('cx', d => {
          const p = projection([d.lon, d.lat])
          return p ? p[0] : -999
        })
        .attr('cy', d => {
          const p = projection([d.lon, d.lat])
          return p ? p[1] : -999
        })
        .attr('r', d => radius(d.hours))
        .attr('fill', d => color(d.hours))
        .attr('fill-opacity', 0.85)
        .attr('stroke', '#0b0b0b')
        .attr('stroke-width', 1)
        .on('mousemove', (event, d) => {
          tooltip
            .style('opacity', '1')
            .style('left', `${event.offsetX + 12}px`)
            .style('top', `${event.offsetY + 12}px`)
            .html(`<strong>${d.name}</strong><br/>${d.hours.toLocaleString()} hrs`)
        })
        .on('mouseleave', () => {
          tooltip.style('opacity', '0')
        })
    } else {
      // Fallback blocks by region
      const regions = [
        { name: 'Americas', x: 60, y: 80 },
        { name: 'Europe', x: 420, y: 60 },
        { name: 'Africa', x: 520, y: 220 },
        { name: 'Asia', x: 700, y: 140 },
        { name: 'Oceania', x: 860, y: 320 }
      ]
      const regionHours = d3.rollup(
        data,
        v => d3.sum(v, d => d.hours),
        d => d.region
      )
      const rh = Array.from(regionHours.values())
      const rColor = d3.scaleQuantile<string>().domain(rh.length ? rh : [0, 1]).range(['#2a2a2a', '#7f1d1d', '#b91c1c', '#ef4444'])
      regions.forEach((r) => {
        const val = regionHours.get(r.name as any) || 0
        g.append('rect')
          .attr('x', r.x)
          .attr('y', r.y)
          .attr('width', 160)
          .attr('height', 100)
          .attr('rx', 12)
          .attr('fill', rColor(val))
          .attr('stroke', '#0f0f0f')
          .attr('stroke-width', 1.2)
        g.append('text')
          .attr('x', r.x + 80)
          .attr('y', r.y + 55)
          .attr('text-anchor', 'middle')
          .attr('fill', '#e5e5e5')
          .attr('font-size', 14)
          .text(`${r.name}: ${val ? Math.round(val / 1_000_000) + 'M' : '—'}`)
      })
    }
  }, [countries, dataByIso3, data])

  return (
    <div className="panel">
      <h3 className="panel-title">Global Viewership Map {selectedGenre !== 'All' ? `– ${selectedGenre}` : ''} ({selectedYear})</h3>
      {error && <div className="callout">{error}</div>}
      <svg ref={svgRef} className="world-map" />
    </div>
  )
}


