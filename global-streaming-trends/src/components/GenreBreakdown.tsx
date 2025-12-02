import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'
import type { GenreKey } from '@/services/mock'

ChartJS.register(ArcElement, Tooltip, Legend)

type Props = {
  data: Record<GenreKey, number>
}

const palette: Record<string, string> = {
  'Drama': '#b91c1c',
  'Comedy': '#ef4444',
  'Action': '#dc2626',
  'Sci-Fi': '#f43f5e',
  'Documentary': '#fb7185',
  'Thriller': '#be123c',
  'Animation': '#e11d48'
}

export default function GenreBreakdown({ data }: Props) {
  const labels = Object.keys(data) as GenreKey[]
  const values = labels.map(l => data[l] ?? 0)
  const colors = labels.map(l => palette[l] || '#E50914')
  return (
    <div role="img" aria-label="Genre breakdown chart">
      <Doughnut
        data={{
          labels,
          datasets: [
            {
              label: 'Share',
              data: values,
              backgroundColor: colors,
              borderColor: '#141414',
              borderWidth: 2
            }
          ]
        }}
        options={{
          plugins: {
            legend: {
              labels: { color: '#ddd' }
            },
            tooltip: {
              callbacks: {
                label: (context) => {
                  const v = context.parsed as number
                  const total = values.reduce((a, b) => a + b, 0)
                  const pct = total ? ((v / total) * 100).toFixed(1) : '0.0'
                  return `${context.label}: ${v.toLocaleString()} (${pct}%)`
                }
              }
            }
          }
        }}
      />
    </div>
  )
}


