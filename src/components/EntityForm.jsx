import { useState } from 'react'
import { Check } from 'lucide-react'
import { dateKey } from '../utils/metrics.js'
import { Button } from './ui.jsx'

export function EntityForm({ type, item, onSave, onCancel }) {
  const [form, setForm] = useState(() => (
    type === 'habit'
      ? {
          title: item?.title || '',
          category: item?.category || 'Health',
          frequency: item?.frequency || 'Daily',
          reminder: item?.reminder || '8:00 AM',
          duration: item?.duration || '10 min',
          icon: item?.icon || 'Heart',
        }
      : type === 'goal'
        ? {
            title: item?.title || '',
            category: item?.category || 'Personal',
            target: item?.target || 10,
            due: item?.due || dateKey(new Date(Date.now() + 30 * 86400000)),
          }
        : {
            title: item?.title || '',
            time: item?.time || '9:00 AM',
            priority: item?.priority || 'Medium',
          }
  ))
  const [error, setError] = useState('')
  const set = (key, value) => {
    setError('')
    setForm(prev => ({ ...prev, [key]: value }))
  }
  const handleSubmit = e => {
    e.preventDefault()
    const trimmedTitle = form.title.trim()
    if (!trimmedTitle) {
      setError(`Please enter a ${type} name.`)
      return
    }
    const cleaned = type === 'goal'
      ? { ...form, title: trimmedTitle, target: Math.max(1, Math.round(Number(form.target) || 1)) }
      : {
          ...form,
          title: trimmedTitle,
          ...(type === 'habit'
            ? { duration: form.duration.trim() || '10 min' }
            : { time: form.time.trim() || '9:00 AM' }),
        }
    onSave(cleaned)
  }
  const categories = type === 'habit'
    ? ['Health', 'Fitness', 'Learning', 'Productivity', 'Mindfulness', 'Personal']
    : type === 'goal'
      ? ['Personal', 'Health', 'Fitness', 'Learning', 'Productivity', 'Wellness']
      : null

  return (
    <form className="entity-form" onSubmit={handleSubmit}>
      <label>
        {type === 'habit' ? 'Habit name' : type === 'goal' ? 'What would you like to achieve?' : 'Task'}
        <input
          autoFocus
          required
          value={form.title}
          onChange={e => set('title', e.target.value)}
          placeholder={type === 'habit' ? 'e.g. Take a mindful walk' : type === 'goal' ? 'e.g. Read 12 books this year' : 'e.g. Prepare weekly plan'}
        />
        {error && <small className="form-error" role="alert">{error}</small>}
      </label>
      {categories && (
        <label>
          Category
          <select value={form.category} onChange={e => set('category', e.target.value)}>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
        </label>
      )}
      {type === 'habit' && (
        <div className="form-two">
          <label>
            Frequency
            <select value={form.frequency} onChange={e => set('frequency', e.target.value)}>
              <option>Daily</option>
              <option>Weekly</option>
              <option>Custom</option>
            </select>
          </label>
          <label>
            Reminder
            <select value={form.reminder} onChange={e => set('reminder', e.target.value)}>
              {['No reminder', '7:00 AM', '8:00 AM', '9:00 AM', '12:00 PM', '6:00 PM', '8:00 PM', '9:00 PM'].map(v => <option key={v}>{v}</option>)}
            </select>
          </label>
        </div>
      )}
      {type === 'habit' && (
        <label>
          Duration or helpful note
          <input value={form.duration} onChange={e => set('duration', e.target.value)} placeholder="e.g. 10 minutes" />
        </label>
      )}
      {type === 'goal' && (
        <div className="form-two">
          <label>
            Target milestones
            <input type="number" min="1" step="1" value={form.target} onChange={e => set('target', Number(e.target.value))} />
          </label>
          <label>
            Target date
            <input type="date" value={form.due} onChange={e => set('due', e.target.value)} />
          </label>
        </div>
      )}
      {type === 'task' && (
        <div className="form-two">
          <label>
            Time
            <input value={form.time} onChange={e => set('time', e.target.value)} placeholder="e.g. 10:30 AM" />
          </label>
          <label>
            Priority
            <select value={form.priority} onChange={e => set('priority', e.target.value)}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </label>
        </div>
      )}
      <div className="modal-actions">
        <Button variant="ghost" type="button" onClick={onCancel}>Cancel</Button>
        <Button type="submit"><Check size={15} /> {item ? 'Save changes' : `Create ${type}`}</Button>
      </div>
    </form>
  )
}
