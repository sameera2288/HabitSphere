import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Clock3, Plus, ShieldCheck, Sparkles } from 'lucide-react'
import { Card } from '../components/ui.jsx'
import { formatTime, getFirstName, getInitial } from '../data/constants.js'
import { calculateBestStreak, dateKey } from '../utils/metrics.js'

const suggestions = [
  'Help me build a morning routine',
  'I’m having trouble staying consistent',
  'Suggest a 5-minute mindfulness break',
]

const responses = [
  'A gentle routine can start with just three things: a glass of water, two minutes of stretching, and one intention for your day. Which one feels easiest to begin with? 🌱',
  'Consistency isn’t about never missing a day—it’s about returning when you can. Try making your habit smaller on busy days. Even two minutes counts as showing up. ✨',
  'Try this: Sit comfortably, relax your shoulders, and take five slow breaths. With each exhale, let one thing go. You just made space for yourself. 🌿',
  'That’s a thoughtful question. Start by choosing one small action that feels kind to your future self. We can make a plan together, one step at a time. 💜',
]

export function AssistantPage({ data, now, update }) {
  const [draft, setDraft] = useState('')
  const [historyOpen, setHistoryOpen] = useState(false)
  const messagesEndRef = useRef(null)
  const userInitial = getInitial(data.profile?.fullName)
  const firstName = getFirstName(data.profile?.fullName)
  const bestStreak = calculateBestStreak(data.habits, data.completed, now)
  const threads = Array.isArray(data.chatThreads) ? data.chatThreads : []

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' })
  }, [data.chats.length])

  const send = text => {
    const message = text.trim()
    if (!message) return
    const stamp = formatTime(new Date())
    update(prev => {
      const userCount = prev.chats.filter(c => c.role === 'user').length
      return {
        chats: [
          ...prev.chats,
          { role: 'user', text: message, time: stamp },
          { role: 'assistant', text: responses[userCount % responses.length], time: stamp, mock: true },
        ],
      }
    })
    setDraft('')
  }

  const startNewChat = () => {
    update(prev => {
      const hasUserMsg = prev.chats.some(c => c.role === 'user')
      const title = (prev.chats.find(c => c.role === 'user')?.text || 'Saved chat').slice(0, 32)
      const nextThreads = hasUserMsg
        ? [{ id: Date.now(), title, date: dateKey(now), messages: prev.chats }, ...(prev.chatThreads || [])].slice(0, 10)
        : (prev.chatThreads || [])
      return {
        chatThreads: nextThreads,
        chats: [{
          role: 'assistant',
          text: `Hi ${firstName}! ☀️ I’m running in demo mode with local mock replies until live AI is connected. What habit or goal would you like to reflect on?`,
          time: formatTime(new Date()),
          mock: true,
        }],
      }
    })
    setHistoryOpen(false)
  }

  const openThread = thread => {
    update(prev => {
      const hasUserMsg = prev.chats.some(c => c.role === 'user')
      const currentTitle = (prev.chats.find(c => c.role === 'user')?.text || 'Saved chat').slice(0, 32)
      const remaining = (prev.chatThreads || []).filter(t => t.id !== thread.id)
      const archived = hasUserMsg
        ? [{ id: Date.now(), title: currentTitle, date: dateKey(now), messages: prev.chats }, ...remaining].slice(0, 10)
        : remaining
      return { chats: thread.messages, chatThreads: archived }
    })
    setHistoryOpen(false)
  }

  return (
    <div className="assistant-layout">
      <Card className="chat-card">
        <div className="chat-header">
          <div className="assistant-avatar"><Sparkles size={19} /></div>
          <div>
            <div className="chat-title-row">
              <b>Your HabitSphere coach</b>
              <span className="demo-badge">DEMO</span>
            </div>
            <span><i className="demo-dot" /> Demo mode · Local mock replies</span>
          </div>
          <button className="chat-history-button" onClick={() => setHistoryOpen(!historyOpen)}>
            <Clock3 size={15} /> History
          </button>
        </div>

        {historyOpen && (
          <div className="chat-history">
            <b>Saved conversations</b>
            <button className="chat-new-btn" onClick={startNewChat}><Plus size={13} /> New conversation</button>
            {threads.length
              ? threads.map(t => <button key={t.id} onClick={() => openThread(t)}>{t.title} <span>{t.date}</span></button>)
              : <small className="chat-history-empty">No archived chats yet.</small>}
          </div>
        )}

        <div className="chat-messages">
          {data.chats.map((message, i) => (
            <div className={`chat-message ${message.role}`} key={i}>
              {message.role === 'assistant' && <div className="chat-bot-icon"><Sparkles size={14} /></div>}
              <div className="message-bubble">
                {message.text}
                <small>{message.role === 'assistant' ? 'Demo coach (mock)' : 'You'} · {message.time || (i === 0 ? 'Welcome' : 'Earlier')}</small>
              </div>
              {message.role === 'user' && <div className="chat-user-icon">{userInitial}</div>}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="suggestions">
          <span>TRY ASKING</span>
          {suggestions.map(s => <button key={s} onClick={() => send(s)}>{s}<ArrowUpRight size={12} /></button>)}
        </div>
        <form className="chat-composer" onSubmit={e => { e.preventDefault(); send(draft) }}>
          <input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Share what’s on your mind..." />
          <button disabled={!draft.trim()} aria-label="Send message"><ArrowRight size={18} /></button>
        </form>
        <div className="chat-disclaimer">
          <ShieldCheck size={13} /> Demo assistant — replies are pre-written mock responses, not live AI. Chats stay on this device.
        </div>
      </Card>

      <div className="assistant-aside">
        <div className="assistant-aside-art">
          <div className="orb-ring ring-one" />
          <div className="orb-ring ring-two" />
          <span><Sparkles size={27} /></span>
          <i>✦</i>
          <b>✧</b>
        </div>
        <Card className="coach-note">
          <span className="coach-label"><Sparkles size={13} /> A NOTE FOR YOU</span>
          <h3>You don’t have to have it all figured out.</h3>
          <p>Growth isn’t a straight line. Be gentle with yourself as you find your way. Live AI coaching is planned for a future phase.</p>
          <span className="coach-sign">With care, your demo coach 💜</span>
        </Card>
        <Card className="quick-stats">
          <span>YOUR JOURNEY SO FAR</span>
          <div>
            <b>{data.habits.length}</b><small>habits nurtured</small>
            <i />
            <b>{bestStreak.streak}</b><small>day best streak</small>
          </div>
        </Card>
      </div>
    </div>
  )
}
