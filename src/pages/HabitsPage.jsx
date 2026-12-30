import {
  Check, Circle, Clock3, Flame, MoreHorizontal, Pencil, Plus, Search, Trash2,
} from 'lucide-react'
import { Button, Card, EmptyState, IconTile, ProgressBar } from '../components/ui.jsx'
import { iconMap } from '../data/constants.js'
import { calculateHabitProgress, calculateHabitStreak } from '../utils/metrics.js'

const categories = ['All', 'Health', 'Fitness', 'Learning', 'Productivity', 'Mindfulness', 'Personal']

export function HabitsPage({ data, now, query, category, setCategory, onAdd, onEdit, onDelete, onToggle, completed }) {
  const filtered = data.habits
    .filter(h => (category === 'All' || h.category === category) && h.title.toLowerCase().includes(query.toLowerCase()))
    .map(h => ({
      ...h,
      streak: calculateHabitStreak(h.id, data.completed, now),
      progress: calculateHabitProgress(h.id, data.completed, 7, now),
    }))

  return (
    <>
      <div className="page-toolbar">
        <div className="filter-tabs">
          {categories.map(c => (
            <button className={category === c ? 'selected' : ''} key={c} onClick={() => setCategory(c)}>
              {c}{c === 'All' && <span>{data.habits.length}</span>}
            </button>
          ))}
        </div>
        <Button onClick={onAdd}><Plus size={16} /> Add a habit</Button>
      </div>

      <div className="habit-card-grid">
        {filtered.map(h => {
          const Icon = iconMap[h.icon] || Circle
          const done = completed.includes(h.id)
          return (
            <Card className="managed-habit" key={h.id}>
              <div className="managed-top">
                <IconTile icon={Icon} color={h.color} size={47} />
                <button className="more-btn" onClick={() => onEdit(h)} aria-label={`Edit ${h.title}`}>
                  <MoreHorizontal size={19} />
                </button>
              </div>
              <div className="managed-title-row">
                <h3>{h.title}</h3>
                {done && <span className="done-badge"><Check size={11} /> Done</span>}
              </div>
              <div className="habit-meta">
                <span className="category-chip" style={{ '--chip-color': h.color }}>{h.category}</span>
                <span><Clock3 size={12} /> {h.frequency}</span>
              </div>
              <div className="managed-progress-label">
                <span>Weekly progress</span>
                <b>{h.progress}%</b>
              </div>
              <ProgressBar value={h.progress} color={h.color} />
              <div className="managed-bottom">
                <span className="streak-label"><Flame size={14} /> {h.streak} day streak</span>
                <button className={`mark-button ${done ? 'marked' : ''}`} onClick={() => onToggle(h.id)}>
                  {done ? <><Check size={14} /> Completed</> : 'Mark done'}
                </button>
              </div>
              <div className="card-hover-actions">
                <button title="Edit habit" onClick={() => onEdit(h)}><Pencil size={14} /></button>
                <button title="Delete habit" onClick={() => onDelete(h)}><Trash2 size={14} /></button>
              </div>
            </Card>
          )
        })}
      </div>

      {!filtered.length && (
        <Card>
          <EmptyState
            icon={Search}
            title="No habits found"
            text={query ? `We couldn’t find a habit matching “${query}”.` : 'Try a different category, or create your first habit.'}
            action={<Button variant="soft" onClick={onAdd}><Plus size={15} /> Create a habit</Button>}
          />
        </Card>
      )}

      <div className="habit-encouragement">
        <span>✦</span><b>Progress, not perfection.</b> Every time you return to your habits, you’re moving forward.
      </div>
    </>
  )
}
