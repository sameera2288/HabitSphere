import { useEffect, useState } from 'react'
import { Check, Clock3, Focus, Lightbulb, ListTodo, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button, Card, EmptyState, ProgressBar } from '../components/ui.jsx'
import { formatDate } from '../data/constants.js'

export function ProductivityPage({ data, now, update, notify, onAdd, onEdit, onDelete }) {
  const [duration, setDuration] = useState(25)
  const [seconds, setSeconds] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [mode, setMode] = useState('Focus')
  const durationOptions = mode === 'Focus' ? [15, 25, 45] : [5, 10, 15]

  useEffect(() => { setSeconds(duration * 60) }, [duration])
  useEffect(() => {
    if (!running) return undefined
    const timer = window.setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [running])
  useEffect(() => {
    if (running && seconds === 0) {
      setRunning(false)
      notify(mode === 'Focus' ? 'Focus session complete! Time for a short break.' : 'Break finished! Ready when you are.')
    }
  }, [running, seconds, mode, notify])

  const done = data.tasks.filter(t => t.done).length
  const toggleTask = id => update(prev => ({ tasks: prev.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t) }))

  return (
    <>
      <div className="productivity-top">
        <div className="productivity-welcome">
          <span className="prod-spark">✦</span>
          <div><b>One thing at a time.</b><p>Make today count, without doing it all at once.</p></div>
        </div>
        <div className="productivity-summary">
          <div><b>{done}<small>/{data.tasks.length}</small></b><span>tasks done</span></div>
          <div className="summary-divider" />
          <div><b>{data.tasks.filter(t => t.priority === 'High' && !t.done).length}</b><span>high priority</span></div>
        </div>
      </div>

      <div className="productivity-grid">
        <Card className="task-card">
          <div className="card-header">
            <div><h3>Today’s focus list</h3><p>{formatDate(now)}</p></div>
            <Button variant="soft" onClick={onAdd}><Plus size={15} /> Add task</Button>
          </div>
          <div className="task-progress-summary">
            <span>{done === data.tasks.length ? 'Everything done!' : `${data.tasks.length - done} things to focus on`}</span>
            <span>{data.tasks.length ? Math.round((done / data.tasks.length) * 100) : 0}%</span>
            <ProgressBar value={data.tasks.length ? (done / data.tasks.length) * 100 : 0} />
          </div>
          <div className="task-list">
            {data.tasks.map(task => (
              <div className={`task-row ${task.done ? 'task-done' : ''}`} key={task.id}>
                <button
                  className={`task-checkbox ${task.done ? 'checked' : ''}`}
                  onClick={() => toggleTask(task.id)}
                  aria-label={`Mark ${task.title} ${task.done ? 'incomplete' : 'complete'}`}
                >
                  {task.done && <Check size={14} />}
                </button>
                <div className="task-text">
                  <b>{task.title}</b>
                  <span><Clock3 size={12} /> {task.time}</span>
                </div>
                <span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
                <button className="task-edit" onClick={() => onEdit(task)} aria-label="Edit task"><Pencil size={14} /></button>
                <button className="task-edit delete-task" onClick={() => onDelete(task)} aria-label="Delete task"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
          {!data.tasks.length && <EmptyState icon={ListTodo} title="A clear slate" text="Add a task to give your day a little direction." />}
        </Card>

        <Card className="pomodoro-card">
          <span className="focus-pill"><Focus size={13} /> FOCUS ROOM</span>
          <h3>{mode === 'Focus' ? 'Time to focus.' : 'Take a breath.'}</h3>
          <p>{mode === 'Focus' ? 'A little focused time goes a long way.' : 'A small pause helps you come back refreshed.'}</p>
          <div className="timer-circle" style={{ '--timer-progress': `${(seconds / (duration * 60)) * 360}deg` }}>
            <div>
              <strong>{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</strong>
              <span>{running ? 'IN THE ZONE' : 'READY WHEN YOU ARE'}</span>
            </div>
          </div>
          <div className="timer-controls">
            <button
              className="timer-play"
              onClick={() => { if (seconds === 0) setSeconds(duration * 60); setRunning(!running) }}
            >
              {running ? 'Pause' : seconds === 0 ? 'Start again' : 'Start focus'}
            </button>
            <button className="timer-reset" onClick={() => { setRunning(false); setSeconds(duration * 60) }} aria-label="Reset timer">
              <span>↺</span>
            </button>
          </div>
          <div className="timer-modes">
            {['Focus', 'Short break'].map(m => (
              <button
                className={mode === m ? 'mode-selected' : ''}
                onClick={() => { setMode(m); setRunning(false); setDuration(m === 'Focus' ? 25 : 5) }}
                key={m}
              >
                {m}
              </button>
            ))}
            <select aria-label="Timer duration" value={duration} onChange={e => { setRunning(false); setDuration(Number(e.target.value)) }}>
              {durationOptions.map(m => <option key={m} value={m}>{m} min</option>)}
            </select>
          </div>
        </Card>
      </div>

      <Card className="productivity-tip">
        <span><Lightbulb size={18} /></span>
        <div><b>A gentle reminder</b><p>You don’t have to do everything today. Just the next thing.</p></div>
        <span className="tip-credit">— Your HabitSphere coach</span>
      </Card>
    </>
  )
}
