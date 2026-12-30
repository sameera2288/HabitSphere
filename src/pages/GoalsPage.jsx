import { CalendarDays, CheckCircle2, Pencil, Plus, Target, Trash2, Trophy } from 'lucide-react'
import { Button, Card, EmptyState, ProgressBar, SectionTitle } from '../components/ui.jsx'

function GoalCard({ goal, onEdit, onDelete, onProgress, completed }) {
  const pct = Math.min(100, Math.round((goal.current / goal.target) * 100))
  return (
    <Card className={`goal-card ${completed ? 'goal-complete' : ''}`}>
      <div className="goal-card-top">
        <span className="goal-category" style={{ '--chip-color': goal.color }}>{goal.category}</span>
        <div className="action-pair">
          <button onClick={() => onEdit(goal)} aria-label="Edit goal"><Pencil size={14} /></button>
          <button onClick={() => onDelete(goal)} aria-label="Delete goal"><Trash2 size={14} /></button>
        </div>
      </div>
      <div className="goal-medal" style={{ '--goal-color': goal.color }}>
        {completed ? <Trophy size={22} /> : <Target size={22} />}
      </div>
      <h3>{goal.title}</h3>
      <p className="goal-deadline">
        <CalendarDays size={13} /> Target date · {new Date(`${goal.due}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
      </p>
      <div className="goal-progress-copy">
        <span>Milestones</span>
        <b>{goal.current} <small>/ {goal.target}</small></b>
      </div>
      <ProgressBar value={pct} color={goal.color} />
      <div className="goal-card-footer">
        <span>{pct}% complete</span>
        {completed
          ? <span className="achieved-label"><CheckCircle2 size={13} /> Achieved</span>
          : <button onClick={() => onProgress(goal)}><Plus size={13} /> Add progress</button>}
      </div>
    </Card>
  )
}

export function GoalsPage({ data, onAdd, onEdit, onDelete, onProgress }) {
  const active = data.goals.filter(g => g.current < g.target)
  const done = data.goals.filter(g => g.current >= g.target)
  return (
    <>
      <div className="goals-banner">
        <div className="goal-banner-icon"><Trophy size={21} /></div>
        <div>
          <b>Your dreams deserve a deadline.</b>
          <p>Every milestone is a reason to be proud of yourself.</p>
        </div>
        <Button variant="white" onClick={onAdd}><Plus size={15} /> New goal</Button>
      </div>
      <SectionTitle title="In progress" subtitle={`${active.length} goals you’re growing toward`} action={<span className="soft-count">{active.length} active</span>} />
      <div className="goal-grid">
        {active.map(g => <GoalCard key={g.id} goal={g} onEdit={onEdit} onDelete={onDelete} onProgress={onProgress} />)}
      </div>
      {done.length > 0 && (
        <>
          <SectionTitle title="Goals achieved" subtitle="Look at everything you’ve accomplished." />
          <div className="goal-grid">
            {done.map(g => <GoalCard key={g.id} goal={g} onEdit={onEdit} onDelete={onDelete} onProgress={onProgress} completed />)}
          </div>
        </>
      )}
      {!data.goals.length && (
        <Card>
          <EmptyState
            icon={Target}
            title="Your next chapter starts here"
            text="Create a goal and turn a big idea into small, doable steps."
            action={<Button onClick={onAdd}><Plus size={15} /> Create your first goal</Button>}
          />
        </Card>
      )}
    </>
  )
}
