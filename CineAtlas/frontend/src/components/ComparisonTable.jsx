import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import Card from './ui/Card'
import { chartTheme, colors } from '../design/tokens'

const metricLabels = [
  ['rating', 'IMDb Rating'],
  ['metascore', 'Meta Score'],
  ['revenue', 'Revenue'],
  ['popularity', 'Popularity'],
  ['runtime', 'Runtime'],
]

export default function ComparisonTable({ left, right }) {
  const chartData = metricLabels.slice(0, 5).map(([key, label]) => ({
    label,
    [left.title]: Number(left[key]),
    [right.title]: Number(right[key]),
  }))
  

  return (
    <Card hover={false} padded={false} className="overflow-hidden">
      
      <div className="grid gap-px bg-white/8 lg:grid-cols-2">
        {[left, right].map((movie) => (
          <article key={movie.id} className="grid grid-cols-[110px_minmax(0,1fr)] gap-4 bg-card p-5 sm:p-6">
            <img src={movie.poster} alt={`${movie.title} poster`} loading="lazy" className="aspect-[2/3] rounded-[1.5rem] object-cover shadow-soft" />
            <div className="space-y-2">
  <span className="section-kicker !tracking-[0.18em]">{movie.year}</span>

  <h3 className="section-title text-xl">{movie.title}</h3>

  <p className="text-sm leading-6 text-muted">
    {movie.genres.slice(0, 3).join(' • ')}
  </p>

  <div className="pt-2">
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
      Cast
    </p>

    <p className="mt-1 text-sm text-muted">
      {movie.cast?.slice(0, 5).join(', ')}
    </p>
  </div>
</div>
          </article>
        ))}
      </div>

      <div className="grid gap-px bg-white/8">
        {metricLabels.map(([key, label]) => (
          <div key={key} className="grid items-center gap-3 bg-surface px-5 py-4 text-center sm:grid-cols-[1fr_auto_1fr] sm:px-6">
            <strong className="font-display text-2xl">{left[key]}</strong>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">{label}</span>
            <strong className="font-display text-2xl">{right[key]}</strong>
          </div>
        ))}
      </div>

      <div className="bg-card p-5 sm:p-6">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
            <XAxis dataKey="label" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
            <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }} contentStyle={chartTheme.tooltipStyle} />
            <Bar dataKey={left.title} fill={colors.primary} radius={[10, 10, 0, 0]} />
            <Bar dataKey={right.title} fill={colors.accent} radius={[10, 10, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
