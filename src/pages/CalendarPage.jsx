import { CheckCircle2, ChevronLeft, ChevronRight, Circle } from 'lucide-react'
import { Card, EmptyState, IconTile, ProgressBar } from '../components/ui.jsx'
import { iconMap } from '../data/constants.js'
import { dateKey, getValidCompletedIds } from '../utils/metrics.js'

export function CalendarPage({ data, now, month, setMonth, selected, setSelected, onToggle }) {
  const startMonday = (data.profile?.firstDayOfWeek || 'Sunday') === 'Monday'
  const weekdays = startMonday
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const rawFirstDay = new Date(year, monthIndex, 1).getDay()
  const firstDay = startMonday ? (rawFirstDay + 6) % 7 : rawFirstDay
  const days = new Date(year, monthIndex + 1, 0).getDate()
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const chosen = new Date(`${selected}T12:00:00`)
  const validIds = new Set(data.habits.map(h => h.id))
  const selectedHabits = getValidCompletedIds(data.completed?.[selected], validIds)
  const todayKey = dateKey(now)
  const move = n => setMonth(new Date(year, monthIndex + n, 1))

  return (
    <div className="calendar-layout">
      <Card className="calendar-card">
        <div className="calendar-toolbar">
          <div>
            <h3>{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3>
            <p>Your consistency, one day at a time.</p>
          </div>
          <div className="month-nav">
            <button onClick={() => move(-1)} aria-label="Previous month"><ChevronLeft size={17} /></button>
            <button onClick={() => { setMonth(new Date(now.getFullYear(), now.getMonth(), 1)); setSelected(todayKey) }}>Today</button>
            <button onClick={() => move(1)} aria-label="Next month"><ChevronRight size={17} /></button>
          </div>
        </div>
        <div className="calendar-grid">
          {weekdays.map(d => <div key={d} className="calendar-weekday">{d}</div>)}
          {cells.map((day, i) => {
            const date = day ? dateKey(new Date(year, monthIndex, day)) : ''
            const count = getValidCompletedIds(data.completed?.[date], validIds).length
            const isToday = date === todayKey
            const isSelected = date === selected
            const isPast = date && date < todayKey
            return (
              <button
                key={`${i}-${day}`}
                disabled={!day}
                onClick={() => setSelected(date)}
                className={`calendar-day ${!day ? 'blank' : ''} ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}`}
              >
                <span>{day}</span>
                {day && (
                  <div className="day-dots">
                    {count >= 5
                      ? <i className="many-dots" />
                      : count
                        ? Array.from({ length: Math.min(count, 4) }, (_, n) => <i key={n} />)
                        : isPast && <i className="missed-day-dot" />}
                  </div>
                )}
              </button>
            )
          })}
        </div>
        <div className="calendar-legend">
          <span><i className="legend-dot" /> Completed</span>
          <span><i className="legend-dot missed" /> Missed</span>
          <span><i className="legend-dot today-dot" /> Today</span>
        </div>
      </Card>

      <Card className="date-detail">
        <div className="detail-date-label">YOUR DAY</div>
        <div className="detail-date-number">{chosen.toLocaleDateString('en-US', { day: '2-digit' })}</div>
        <h3>{chosen.toLocaleDateString('en-US', { weekday: 'long', month: 'long' })}</h3>
        <p className="detail-sub">{selected === todayKey ? 'Today’s little wins' : 'Tap any habit to update this day'}</p>
        <div className="detail-summary">
          <span><CheckCircle2 size={16} /> Completed</span>
          <b>{selectedHabits.length} <small>/ {data.habits.length}</small></b>
        </div>
        <ProgressBar value={data.habits.length ? (selectedHabits.length / data.habits.length) * 100 : 0} />
        <div className="date-habits-list">
          {data.habits.length ? data.habits.map(h => {
            const Icon = iconMap[h.icon] || Circle
            const done = selectedHabits.includes(h.id)
            return (
              <button
                type="button"
                key={h.id}
                className="date-habit date-habit-toggle"
                onClick={() => onToggle(h.id, selected)}
                aria-pressed={done}
                aria-label={`${done ? 'Unmark' : 'Mark'} ${h.title} for ${selected}`}
              >
                <IconTile icon={Icon} color={h.color} size={33} />
                <span>{h.title}</span>
                {done ? <CheckCircle2 className="date-done" size={17} /> : <Circle className="date-missed" size={17} />}
              </button>
            )
          }) : <EmptyState icon={CheckCircle2} title="No habits to track" text="Add a habit to see your progress here." />}
        </div>
      </Card>
    </div>
  )
}
