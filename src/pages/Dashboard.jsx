import {
  Activity, ArrowRight, ArrowUpRight, Check, CheckCircle2, Circle, Flame,
  MoreHorizontal, Plus, Sparkles, Sun, Target, TrendingUp,
} from 'lucide-react'
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { Card, EmptyState, IconTile, ProgressBar, StatCard } from '../components/ui.jsx'
import { iconMap } from '../data/constants.js'
import {
  calculateBestStreak, calculateHabitProgress, calculateHabitStreak,
  getLongestOverallStreak, getWeeklyStats,
} from '../utils/metrics.js'

export function Dashboard({ data, now, completed, completionPct, onToggle, onPage }) {
  const habits = data.habits.slice(0, 5)
  const weekly = getWeeklyStats(data.habits, data.completed, now)
  const bestStreak = calculateBestStreak(data.habits, data.completed, now)
  const longestOverall = getLongestOverallStreak(data.habits, data.completed)
  const habitsWithMetrics = data.habits.map(h => ({
    ...h,
    streak: calculateHabitStreak(h.id, data.completed, now),
    progress: calculateHabitProgress(h.id, data.completed, 7, now),
  }))
  const topHabit = [...habitsWithMetrics].sort((a, b) => b.progress - a.progress || b.streak - a.streak)[0]
  const categoryCount = new Set(data.habits.map(h => h.category)).size
  const weekDeltaLabel = weekly.prevConsistency > 0
    ? `${weekly.deltaConsistency >= 0 ? '+' : ''}${weekly.deltaConsistency}% vs last week`
    : `${weekly.days.reduce((sum, d) => sum + d.done, 0)} check-ins in 7d`
  const yMax = Math.max(1, data.habits.length)

  return (
    <>
      <div className="stats-grid">
        <Card className="progress-card">
          <div className="stat-top">
            <span>DAILY PROGRESS</span>
            <span className="stat-icon purple-bg"><Activity size={17} /></span>
          </div>
          <div className="progress-stat-row">
            <div className="ring" style={{ '--progress': `${completionPct * 3.6}deg` }}>
              <div>
                <b>{completionPct}<small>%</small></b>
                <span>complete</span>
              </div>
            </div>
            <div className="progress-copy">
              <b>{completed.length} of {data.habits.length}</b>
              <span>habits completed</span>
              <small>
                <span className="tiny-up">
                  <ArrowUpRight size={12} /> {completionPct === 100 && data.habits.length ? 'All done today!' : 'Keep it up'}
                </span>
              </small>
            </div>
          </div>
        </Card>
        <StatCard
          label="ACTIVE HABITS"
          value={data.habits.length}
          note="A little better every day"
          icon={CheckCircle2}
          color="blue"
          trend={`${categoryCount} ${categoryCount === 1 ? 'category' : 'categories'}`}
        />
        <StatCard
          label="CURRENT STREAK"
          value={`${bestStreak.streak} days`}
          note={longestOverall ? `Longest active run: ${longestOverall}d` : 'Complete a habit to start'}
          icon={Flame}
          color="orange"
          trend={bestStreak.habitTitle || 'No active streak'}
        />
        <StatCard
          label="WEEKLY CONSISTENCY"
          value={`${weekly.consistency}%`}
          note="You’re finding your rhythm"
          icon={TrendingUp}
          color="green"
          trend={weekDeltaLabel}
        />
      </div>

      <div className="dashboard-grid">
        <Card className="today-card">
          <div className="card-header">
            <div>
              <h3>Today’s habits <span className="count-pill">{completed.length}/{data.habits.length}</span></h3>
              <p>Little wins make a lovely day.</p>
            </div>
            <button className="text-link" onClick={() => onPage('My Habits')}>See all <ArrowRight size={14} /></button>
          </div>
          <div className="habit-check-list">
            {habits.length ? habits.map(h => {
              const Icon = iconMap[h.icon] || Circle
              const done = completed.includes(h.id)
              return (
                <div className={`habit-check-row ${done ? 'is-done' : ''}`} key={h.id}>
                  <IconTile icon={Icon} color={h.color} size={39} />
                  <div className="habit-row-copy">
                    <b>{h.title}</b>
                    <span>{h.duration} <i>·</i> {h.category}</span>
                  </div>
                  <button
                    className={`check-button ${done ? 'checked' : ''}`}
                    onClick={() => onToggle(h.id)}
                    aria-label={`${done ? 'Undo' : 'Complete'} ${h.title}`}
                  >
                    {done && <Check size={16} />}
                  </button>
                </div>
              )
            }) : <EmptyState icon={CheckCircle2} title="Start with one small habit" text="Add a habit and make today count." />}
          </div>
          <button className="habit-add-row" onClick={() => onPage('My Habits')}>
            <span><Plus size={16} /></span> Explore all habits <ArrowRight size={14} />
          </button>
        </Card>

        <Card className="weekly-card">
          <div className="card-header">
            <div>
              <h3>Your weekly rhythm</h3>
              <p>Look at you, showing up ✨</p>
            </div>
            <button className="more-btn" aria-label="View analytics" onClick={() => onPage('Analytics')}>
              <MoreHorizontal size={19} />
            </button>
          </div>
          <div className="weekly-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly.days} barSize={19} margin={{ top: 10, right: 4, bottom: 0, left: -24 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 5" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} dy={9} />
                <YAxis hide domain={[0, yMax]} />
                <Tooltip
                  cursor={{ fill: 'rgba(137,113,229,.07)' }}
                  contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12, boxShadow: 'var(--shadow)' }}
                  formatter={v => [`${v} / ${data.habits.length}`, 'Completed']}
                />
                <Bar dataKey="done" radius={[8, 8, 8, 8]}>
                  {weekly.days.map((d, i) => (
                    <Cell key={d.key} fill={['#a28de9', '#8a72e6', '#b9a9ee', '#785fe0', '#a28de9', '#8a72e6', '#785fe0'][i % 7]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend">
            <span><i className="legend-dot" /> Habits completed</span>
            <b>{weekly.avg} <small>/ {data.habits.length} avg.</small></b>
          </div>
        </Card>
      </div>

      <div className="dashboard-bottom">
        <Card className="overview-card">
          <div className="card-header">
            <div>
              <h3>Habit overview</h3>
              <p>Your steady progress, last 7 days.</p>
            </div>
            <button className="text-link" onClick={() => onPage('Analytics')}>Details <ArrowRight size={14} /></button>
          </div>
          <div className="overview-list">
            {habitsWithMetrics.slice(0, 4).map(h => {
              const Icon = iconMap[h.icon] || Circle
              return (
                <div className="overview-row" key={h.id}>
                  <IconTile icon={Icon} color={h.color} size={34} />
                  <b>{h.title}</b>
                  <ProgressBar value={h.progress} color={h.color} />
                  <span>{h.progress}%</span>
                </div>
              )
            })}
          </div>
        </Card>

        <Card className="goal-mini-card">
          <div className="card-header">
            <div>
              <h3>Goals in bloom <span>🌱</span></h3>
              <p>Every milestone matters.</p>
            </div>
            <button className="text-link" onClick={() => onPage('Goals')}>All goals <ArrowRight size={14} /></button>
          </div>
          <div className="goal-mini-list">
            {data.goals.slice(0, 2).map(goal => (
              <div className="goal-mini" key={goal.id}>
                <div className="goal-mini-heading">
                  <span>{goal.title}</span>
                  <b>{Math.min(100, Math.round((goal.current / goal.target) * 100))}%</b>
                </div>
                <ProgressBar value={(goal.current / goal.target) * 100} color={goal.color} />
                <small>{goal.current} of {goal.target} milestones</small>
              </div>
            ))}
            {!data.goals.length && <EmptyState icon={Target} title="No goals yet" text="Dream a little and set your first goal." />}
          </div>
        </Card>

        <div className="insight-card">
          <div className="insight-top">
            <span className="insight-icon"><Sparkles size={17} /></span>
            <span>SMART SUMMARY</span>
            <MoreHorizontal size={18} />
          </div>
          <h3>You’re building a<br /><em>beautiful rhythm.</em></h3>
          <p>
            {topHabit
              ? `Your strongest habit this week is “${topHabit.title}” at ${topHabit.progress}% completion with ${weekly.consistency}% overall consistency.`
              : 'Add your first habit to unlock weekly insights based on your real check-ins.'}
          </p>
          <button onClick={() => onPage('AI Assistant')}>Open demo coach <ArrowRight size={14} /></button>
          <span className="insight-orb" />
        </div>
      </div>

      <div className="dashboard-footer-row">
        <div className="mini-wellness">
          <span className="wellness-sun"><Sun size={19} /></span>
          <div>
            <b>How are you feeling today?</b>
            <small>A quick check-in can make all the difference.</small>
          </div>
          <button onClick={() => onPage('Wellness')}>Check in <ArrowRight size={14} /></button>
        </div>
        <div className="streak-note">
          <span>🔥</span>
          <div>
            <b>{bestStreak.streak} day streak</b>
            <small>{bestStreak.streak > 0 ? 'You’re on a roll. Keep going!' : 'Complete one habit today.'}</small>
          </div>
        </div>
      </div>
    </>
  )
}
