type Insight = {
  title: string
  body: string
  tone?: 'positive' | 'neutral' | 'negative'
}

type Props = {
  insights: Insight[]
}

export default function InsightPanel({ insights }: Props) {
  return (
    <div className="panel sticky">
      <h3 className="panel-title">Story & Insights</h3>
      {insights.length === 0 && <p className="muted">Interact with the map and filters to reveal insights.</p>}
      <ul className="insights" role="list">
        {insights.map((ins, idx) => (
          <li key={idx} className={`insight ${ins.tone ?? 'neutral'}`}>
            <h4 className="insight-title">{ins.title}</h4>
            <p className="insight-body">{ins.body}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}


