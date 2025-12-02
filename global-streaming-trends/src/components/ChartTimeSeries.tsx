import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  TimeScale,
  Tooltip,
  Legend,
  Filler,
  CategoryScale
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(LineElement, PointElement, LinearScale, TimeScale, Tooltip, Legend, Filler, CategoryScale)

type Props = {
  data: Array<{ date: string; hours: number }>
}

export default function ChartTimeSeries({ data }: Props) {
  const labels = data.map(d => d.date)
  const dataset = data.map(d => d.hours)
  return (
    <div aria-label="Time series chart" role="img">
      <Line
        data={{
          labels,
          datasets: [
            {
              label: 'Hours Watched',
              data: dataset,
              borderColor: '#E50914',
              backgroundColor: 'rgba(229, 9, 20, 0.25)',
              tension: 0.35,
              fill: true,
              pointRadius: 0,
              pointHoverRadius: 4
            }
          ]
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              mode: 'index',
              intersect: false
            }
          },
          interaction: {
            mode: 'index',
            intersect: false
          },
          scales: {
            x: {
              ticks: { color: '#aaa', maxRotation: 0, autoSkip: true },
              grid: { color: 'rgba(255,255,255,0.05)' }
            },
            y: {
              ticks: { color: '#aaa' },
              grid: { color: 'rgba(255,255,255,0.05)' }
            }
          }
        }}
        height={220}
      />
    </div>
  )
}


