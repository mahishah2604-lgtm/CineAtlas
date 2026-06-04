import { useState } from 'react'
import { motion } from 'framer-motion'
import { moodOptions, recommendations } from '../data/mockData'
import MovieCard from './MovieCard'

export default function DynamicMoodSlider() {
  const [activeMood, setActiveMood] = useState(moodOptions[0])

  return (
    <section className="mood-discovery" aria-labelledby="mood-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Contextual Discovery</p>
          <h2 id="mood-title">Find films by atmosphere</h2>
        </div>
        <span className="pill pill--soft">{activeMood}</span>
      </div>
      <div className="mood-pills" role="list" aria-label="Movie moods">
        {moodOptions.map((mood) => (
          <button key={mood} type="button" className={mood === activeMood ? 'active' : ''} onClick={() => setActiveMood(mood)} aria-pressed={mood === activeMood}>
            {mood}
          </button>
        ))}
      </div>
      <motion.div className="recommendation-row" key={activeMood} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        {recommendations.map(({ movie, reason, basedOn }) => (
          <article key={`${activeMood}-${movie.id}`} className="recommendation-card">
            <MovieCard movie={movie} />
            <div>
              <h3>Why this fits</h3>
              <p>{reason}</p>
              <span>Because you liked {basedOn.join(', ')}</span>
            </div>
          </article>
        ))}
      </motion.div>
    </section>
  )
}
