import { Brain, Droplets, Heart, Moon, MoreHorizontal, Plus, Sparkles } from 'lucide-react'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import { Button, Card, IconTile, ProgressBar, SectionTitle } from '../components/ui.jsx'
import { getSleepFeedback, getWeeklyStats } from '../utils/metrics.js'

const moods = [
  { name: 'Great', emoji: '😄' },
  { name: 'Good', emoji: '🙂' },
  { name: 'Okay', emoji: '😐' },
  { name: 'Low', emoji: '😔' },
  { name: 'Stressed', emoji: '😣' },
]

export function WellnessPage({ data, now, update }) {
  const waterTarget = Number.isFinite(Number(data.waterTarget)) && Number(data.waterTarget) > 0 ? Number(data.waterTarget) : 8
  const weekly = getWeeklyStats(data.habits, data.completed, now)
  const sleepFeedback = getSleepFeedback(data.sleep)
  const mindfulDeg = Math.min(360, Math.round((data.mindful / 15) * 360))
  const sleepBase = Math.max(10, Math.min(100, Math.round((Number(data.sleep) / 9) * 80)))
  const sleepCurve = [
    { t: '10pm', v: Math.round(sleepBase * 0.3) },
    { t: '12am', v: Math.round(sleepBase * 0.58) },
    { t: '2am', v: Math.round(sleepBase * 0.44) },
    { t: '4am', v: Math.round(sleepBase * 0.85) },
    { t: '6am', v: Math.round(sleepBase * 0.65) },
    { t: '8am', v: sleepBase },
  ]

  return (
    <>
      <div className="wellness-banner">
        <span className="wellness-banner-emoji">🌿</span>
        <div>
          <b>Give yourself a moment.</b>
          <p>Wellness isn’t a destination—it’s how you care for yourself along the way.</p>
        </div>
        <span className="banner-sun">☀️</span>
      </div>
      <SectionTitle title="Your daily wellbeing" subtitle="A gentle check-in with yourself." />
      <div className="wellness-grid">
        <Card className="water-card">
          <div className="wellness-card-title">
            <IconTile icon={Droplets} color="#6eafe9" size={40} />
            <div><h3>Water intake</h3><p>Stay hydrated, feel your best.</p></div>
            <span className="more-btn" aria-hidden="true"><MoreHorizontal size={19} /></span>
          </div>
          <div className="water-progress">
            <div className="water-amount">
              <strong>{data.water}</strong><span> / {waterTarget} glasses</span>
              <small>{Math.min(100, Math.round((data.water / waterTarget) * 100))}% of daily goal</small>
            </div>
            <div className="water-glass">
              <div style={{ height: `${Math.min(100, (data.water / waterTarget) * 100)}%` }} />
              <Droplets size={23} />
            </div>
          </div>
          <div className="water-dots">
            {Array.from({ length: waterTarget }, (_, i) => (
              <span className={i < Math.min(data.water, waterTarget) ? 'filled' : ''} key={i}>
                <Droplets size={15} />
              </span>
            ))}
          </div>
          <div className="wellness-actions">
            <button onClick={() => update(prev => ({ water: Math.max(0, prev.water - 1) }))}>− Remove one</button>
            <Button variant="soft" onClick={() => update(prev => ({ water: Math.min(waterTarget, prev.water + 1) }))}>
              <Plus size={14} /> Log a glass
            </Button>
          </div>
          <label className="target-select">
            Daily goal
            <select value={waterTarget} onChange={e => update({ waterTarget: Number(e.target.value) })}>
              <option value="6">6 glasses</option>
              <option value="8">8 glasses</option>
              <option value="10">10 glasses</option>
              <option value="12">12 glasses</option>
            </select>
          </label>
        </Card>

        <Card className="sleep-card">
          <div className="wellness-card-title">
            <IconTile icon={Moon} color="#8880da" size={40} />
            <div><h3>Sleep tracker</h3><p>Rest well, rise gently.</p></div>
            <span className="more-btn" aria-hidden="true"><MoreHorizontal size={19} /></span>
          </div>
          <div className="sleep-amount">
            <strong>{Number(data.sleep).toFixed(1)}</strong><span>hrs</span>
            <div className="sleep-quality"><span>{sleepFeedback.symbol}</span> {sleepFeedback.label}</div>
          </div>
          <div className="sleep-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sleepCurve}>
                <defs>
                  <linearGradient id="sleepGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#9385e8" stopOpacity=".34" />
                    <stop offset="95%" stopColor="#9385e8" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="v" stroke="#9583e6" strokeWidth={2} fill="url(#sleepGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="sleep-controls">
            <span>Last night’s sleep (estimated curve)</span>
            <label>
              <input
                type="number"
                min="0"
                max="24"
                step=".5"
                value={data.sleep}
                onChange={e => {
                  const val = Number(e.target.value)
                  update({ sleep: Number.isFinite(val) ? Math.min(24, Math.max(0, val)) : 0 })
                }}
              /> hrs
            </label>
          </div>
        </Card>

        <Card className="mood-card">
          <div className="wellness-card-title">
            <IconTile icon={Heart} color="#e98da2" size={40} />
            <div><h3>Mood check-in</h3><p>There’s no wrong way to feel.</p></div>
          </div>
          <div className="mood-prompt">How are you feeling today?</div>
          <div className="mood-options">
            {moods.map(m => (
              <button key={m.name} className={data.mood === m.name ? 'mood-selected' : ''} onClick={() => update({ mood: m.name })}>
                <span>{m.emoji}</span>
                <small>{m.name}</small>
              </button>
            ))}
          </div>
          <div className="mood-selected-note">
            <Sparkles size={15} /> {data.mood ? `Feeling ${data.mood.toLowerCase()} is part of your journey.` : 'Choose the feeling closest to you.'}
          </div>
        </Card>

        <Card className="mindful-card">
          <div className="wellness-card-title">
            <IconTile icon={Brain} color="#a17ee0" size={40} />
            <div><h3>Mindful moments</h3><p>Find your quiet in the everyday.</p></div>
          </div>
          <div className="mindful-center">
            <div className="mindful-ring" style={{ '--mindful-progress': `${mindfulDeg}deg` }}>
              <div><strong>{data.mindful}</strong><span>minutes</span></div>
            </div>
            <div>
              <b>Your mindful time</b>
              <small>Daily intention · 15 min</small>
              <ProgressBar value={(data.mindful / 15) * 100} color="#9b7bea" />
            </div>
          </div>
          <div className="mindful-actions">
            <button onClick={() => update(prev => ({ mindful: Math.max(0, prev.mindful - 5) }))}>− 5 min</button>
            <Button variant="soft" onClick={() => update(prev => ({ mindful: prev.mindful + 5 }))}>
              <Plus size={14} /> Add 5 minutes
            </Button>
          </div>
        </Card>
      </div>

      <Card className="wellness-week-card">
        <div className="card-header">
          <div>
            <h3>Your week in consistency</h3>
            <p>Based on your daily habit completions over the last 7 days.</p>
          </div>
          <span className="week-score"><Heart size={14} /> {weekly.consistency}% weekly average</span>
        </div>
        <div className="wellness-week-bars">
          {weekly.days.map(d => (
            <div key={d.key} className="wellness-week-column" title={`${d.day}: ${d.pct}%`}>
              <div className="week-bar-track"><span style={{ height: `${d.pct}%` }} /></div>
              <span>{d.single}</span>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
