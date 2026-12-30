import { useEffect, useId, useRef, useState } from 'react'
import {
  Activity, ArrowRight, ArrowUpRight, BarChart3, Bell, BookOpen, Brain,
  CalendarDays, Check, CheckCheck, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  Circle, Clock3, Coffee, Droplets, Dumbbell, Flame, Flower2, Focus, Heart, HelpCircle,
  Home, Leaf, Lightbulb, ListTodo, LogOut, Menu, MessageCircle, Moon, MoreHorizontal,
  Pencil, Plus, Search, Settings, ShieldCheck, Sparkles, Sun, Target, Trash2, TrendingUp,
  Trophy, X, Zap
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import {
  calculateBestStreak,
  calculateHabitProgress,
  calculateHabitStreak,
  dateKey,
  getBestWeekday,
  getCategoryStats,
  getCheckInsInRange,
  getLongestOverallStreak,
  getOverallCompletionRate,
  getSleepFeedback,
  getTotalCheckIns,
  getTrendSeries,
  getValidCompletedIds,
  getWeeklyStats,
} from './utils/metrics.js'

const defaultProfile = {
  fullName: 'Alex Morgan',
  email: 'alex.morgan@email.com',
  timeZone: 'Pacific Time (PT)',
  firstDayOfWeek: 'Sunday',
}
const formatTime = (date = new Date()) => date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
const getFirstName = fullName => (fullName || 'Alex').trim().split(/\s+/)[0] || 'Alex'
const getInitial = fullName => ((fullName || 'A').trim()[0] || 'A').toUpperCase()
const makeSeed = () => {
  const d = new Date()
  const day = n => { const x = new Date(d); x.setDate(x.getDate() + n); return dateKey(x) }
  const habits = [
    { id: 1, title: 'Morning meditation', category: 'Mindfulness', icon: 'Flower2', color: '#9b7bea', frequency: 'Daily', reminder: '7:00 AM', duration: '10 min' },
    { id: 2, title: 'Drink 8 glasses of water', category: 'Health', icon: 'Droplets', color: '#67a9e8', frequency: 'Daily', reminder: '9:00 AM', duration: 'Throughout the day' },
    { id: 3, title: 'Read 20 pages', category: 'Learning', icon: 'BookOpen', color: '#e7a65b', frequency: 'Daily', reminder: '8:30 PM', duration: '20 min' },
    { id: 4, title: 'Morning workout', category: 'Fitness', icon: 'Dumbbell', color: '#e87688', frequency: 'Weekly', reminder: '6:30 AM', duration: '30 min' },
    { id: 5, title: 'Plan tomorrow', category: 'Productivity', icon: 'Target', color: '#7185e8', frequency: 'Daily', reminder: '9:00 PM', duration: '5 min' },
    { id: 6, title: 'Write in journal', category: 'Personal', icon: 'Pencil', color: '#56b69b', frequency: 'Daily', reminder: '9:15 PM', duration: '5 min' },
  ]
  const completed = {}
  ;[-6, -5, -4, -3, -2, -1, 0].forEach((offset, i) => { completed[day(offset)] = habits.filter((_, n) => (n + i) % 4 !== 0).map(h => h.id) })
  return {
    habits, completed,
    goals: [
      { id: 11, title: 'Read 12 books this year', category: 'Learning', current: 7, target: 12, due: day(38), color: '#9b7bea' },
      { id: 12, title: 'Run my first 10K', category: 'Fitness', current: 6, target: 10, due: day(66), color: '#efa071' },
      { id: 13, title: 'Build a mindful morning', category: 'Wellness', current: 18, target: 30, due: day(24), color: '#67bda3' },
    ],
    tasks: [
      { id: 21, title: 'Review weekly priorities', time: '9:00 AM', priority: 'High', done: true },
      { id: 22, title: 'Finish project proposal', time: '11:30 AM', priority: 'High', done: false },
      { id: 23, title: 'Take a proper lunch break', time: '1:00 PM', priority: 'Medium', done: false },
      { id: 24, title: 'Reply to team messages', time: '3:00 PM', priority: 'Low', done: false },
    ],
    water: 5, waterTarget: 8, sleep: 7.5, mood: 'Good', mindful: 12, theme: 'light',
    profile: { ...defaultProfile },
    settings: { reminders: true, weekly: true, privacy: true },
    chats: [{ role: 'assistant', text: 'Good morning, Alex! ☀️ I’m a demo coach with local mock replies for now. Small, steady steps are creating a lovely rhythm. What would you like to focus on today?', time: 'Welcome' }],
    chatThreads: [],
    notificationsRead: false,
  }
}
const isPlainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const loadData = () => {
  const seed = makeSeed()
  try {
    const raw = localStorage.getItem('habitsphere-data')
    if (!raw) return seed
    const parsed = JSON.parse(raw)
    if (!isPlainObject(parsed)) return seed
    return {
      ...seed,
      ...parsed,
      habits: Array.isArray(parsed.habits) ? parsed.habits : seed.habits,
      goals: Array.isArray(parsed.goals) ? parsed.goals : seed.goals,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : seed.tasks,
      chats: Array.isArray(parsed.chats) ? parsed.chats : seed.chats,
      chatThreads: Array.isArray(parsed.chatThreads) ? parsed.chatThreads : seed.chatThreads,
      waterTarget: Number.isFinite(Number(parsed.waterTarget)) && Number(parsed.waterTarget) > 0 ? Number(parsed.waterTarget) : seed.waterTarget,
      notificationsRead: Boolean(parsed.notificationsRead),
      completed: isPlainObject(parsed.completed) ? parsed.completed : seed.completed,
      profile: { ...defaultProfile, ...(isPlainObject(parsed.profile) ? parsed.profile : {}) },
      settings: { ...seed.settings, ...(isPlainObject(parsed.settings) ? parsed.settings : {}) },
    }
  } catch {
    return seed
  }
}
const navGroups = [
  { title: 'OVERVIEW', items: [['Dashboard', Home], ['My Habits', CheckCircle2], ['Habit Calendar', CalendarDays], ['Goals', Target]] },
  { title: 'YOUR LIFE', items: [['Wellness', Heart], ['Productivity', Zap], ['AI Assistant', Sparkles]] },
  { title: 'INSIGHTS', items: [['Analytics', BarChart3], ['Settings', Settings]] },
]
const categoryColors = { Health: '#67a9e8', Fitness: '#e87688', Learning: '#e7a65b', Productivity: '#7185e8', Mindfulness: '#9b7bea', Personal: '#56b69b', Wellness: '#56b69b' }
const iconMap = { Flower2, Droplets, BookOpen, Dumbbell, Target, Pencil, Heart, Activity, Brain, Coffee, Leaf }
const formatDate = d => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

function IconTile({ icon: Icon, color = '#8d73e8', size = 42 }) {
  return <span className="icon-tile" style={{ '--tile-color': color, width: size, height: size }}><Icon size={size * .46} strokeWidth={1.9} /></span>
}
function Button({ children, variant = 'primary', className = '', ...props }) { return <button className={`button button-${variant} ${className}`} {...props}>{children}</button> }
function Card({ children, className = '', ...props }) { return <section className={`card ${className}`} {...props}>{children}</section> }
function SectionTitle({ title, subtitle, action }) {
  return <div className="section-title"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
}
function ProgressBar({ value, color = '#8b70e8' }) { return <div className="progress-track"><span style={{ width: `${Math.min(100, value)}%`, background: color }} /></div> }
function EmptyState({ icon: Icon = Circle, title, text, action }) {
  return <div className="empty-state"><span className="empty-icon"><Icon size={23} /></span><strong>{title}</strong><p>{text}</p>{action}</div>
}

function Modal({ title, onClose, children }) {
  const titleId = useId()
  const dialogRef = useRef(null)
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handle = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handle)
    if (dialogRef.current && !dialogRef.current.contains(document.activeElement)) dialogRef.current.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handle)
    }
  }, [onClose])
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}><div className="modal" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}><div className="modal-head"><h2 id={titleId}>{title}</h2><button className="icon-button" aria-label="Close modal" onClick={onClose}><X size={19} /></button></div>{children}</div></div>
}

function App() {
  const [data, setData] = useState(loadData)
  const [now, setNow] = useState(() => new Date())
  const [page, setPage] = useState('Dashboard')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(null)
  const [category, setCategory] = useState('All')
  const [selectedDate, setSelectedDate] = useState(() => dateKey())
  const [calendarMonth, setCalendarMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [toast, setToast] = useState('')
  const toastTimerRef = useRef(null)
  const searchInputRef = useRef(null)
  const topbarActionsRef = useRef(null)

  useEffect(() => {
    const tick = window.setInterval(() => setNow(new Date()), 60000)
    return () => window.clearInterval(tick)
  }, [])
  useEffect(() => {
    try { localStorage.setItem('habitsphere-data', JSON.stringify(data)) } catch { /* ignore storage quota/privacy errors */ }
    document.documentElement.dataset.theme = data.theme || 'light'
  }, [data])
  useEffect(() => () => { if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current) }, [])
  useEffect(() => {
    const onKeyDown = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
      } else if (e.key === 'Escape') {
        setNoticeOpen(false)
        setProfileOpen(false)
      }
    }
    const onPointerDown = e => {
      if (topbarActionsRef.current && !topbarActionsRef.current.contains(e.target)) {
        setNoticeOpen(false)
        setProfileOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [])
  const update = patch => setData(prev => ({ ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) }))
  const notify = message => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    setToast(message)
    toastTimerRef.current = window.setTimeout(() => { setToast(''); toastTimerRef.current = null }, 2400)
  }
  const profile = data.profile || defaultProfile
  const firstName = getFirstName(profile.fullName)
  const avatarInitial = getInitial(profile.fullName)
  const todayKey = dateKey(now)
  const validIds = new Set(data.habits.map(h => h.id))
  const completedToday = getValidCompletedIds(data.completed?.[todayKey], validIds)
  const completionPct = data.habits.length ? Math.round(completedToday.length / data.habits.length * 100) : 0
  const bestStreak = calculateBestStreak(data.habits, data.completed, now)
  const topGoal = data.goals.find(g => g.current < g.target) || data.goals[0]
  const notifications = [
    ...(bestStreak.streak > 0 ? [{ icon: 'purple', Icon: Flame, title: `${bestStreak.streak}-day streak!`, text: bestStreak.habitTitle ? `Going strong on ${bestStreak.habitTitle}.` : 'You’re building a steady rhythm.' }] : []),
    ...(topGoal ? [{ icon: 'blue', Icon: Target, title: 'Goal check-in', text: `${topGoal.title} is ${Math.min(100, Math.round((topGoal.current / topGoal.target) * 100))}% there.` }] : []),
  ]
  const hasUnread = !data.notificationsRead && notifications.length > 0

  const toggleHabit = (id, targetKey = dateKey(now)) => {
    update(prev => {
      const current = Array.isArray(prev.completed?.[targetKey]) ? prev.completed[targetKey] : []
      return { completed: { ...prev.completed, [targetKey]: current.includes(id) ? current.filter(x => x !== id) : [...current, id] } }
    })
  }
  const saveHabit = form => {
    if (modal?.item) update(prev => ({ habits: prev.habits.map(h => h.id === modal.item.id ? { ...h, ...form, color: categoryColors[form.category] || h.color } : h) }))
    else update(prev => ({ habits: [...prev.habits, { ...form, id: Date.now(), streak: 0, progress: 0, color: categoryColors[form.category] || '#8d73e8' }] }))
    setModal(null); notify(modal?.item ? 'Habit updated' : 'New habit added')
  }
  const saveGoal = form => {
    if (modal?.item) update(prev => ({ goals: prev.goals.map(g => g.id === modal.item.id ? { ...g, ...form } : g) }))
    else update(prev => ({ goals: [...prev.goals, { ...form, id: Date.now(), current: 0, color: categoryColors[form.category] || '#8d73e8' }] }))
    setModal(null); notify(modal?.item ? 'Goal updated' : 'Goal created')
  }
  const saveTask = form => {
    if (modal?.item) update(prev => ({ tasks: prev.tasks.map(t => t.id === modal.item.id ? { ...t, ...form } : t) }))
    else update(prev => ({ tasks: [...prev.tasks, { ...form, id: Date.now(), done: false }] }))
    setModal(null); notify(modal?.item ? 'Task updated' : 'Task added')
  }
  const remove = (key, id, label) => {
    if (key === 'habits') {
      update(prev => ({
        habits: prev.habits.filter(item => item.id !== id),
        completed: Object.fromEntries(
          Object.entries(prev.completed || {}).map(([day, ids]) => [day, Array.isArray(ids) ? ids.filter(x => x !== id) : []])
        ),
      }))
    } else {
      update(prev => ({ [key]: prev[key].filter(item => item.id !== id) }))
    }
    setModal(null); notify(`${label} deleted`)
  }

  const pageTitles = {
    Dashboard: ['Your daily rhythm, reimagined', 'A little progress each day adds up to big results.'],
    'My Habits': ['Make consistency your superpower', 'Small actions. Meaningful change. Your habits, your way.'],
    'Habit Calendar': ['A month of showing up', 'Every dot is a small promise you kept to yourself.'],
    Goals: ['Big dreams, broken down', 'Turn your intentions into milestones worth celebrating.'],
    Wellness: ['Take care of your whole self', 'Your wellbeing is the foundation for everything else.'],
    Productivity: ['Make space for what matters', 'Focus on the work that moves you forward.'],
    'AI Assistant': ['Your personal growth companion', 'A thoughtful nudge, whenever you need one.'],
    Analytics: ['Your progress, in perspective', 'Notice the patterns. Celebrate how far you’ve come.'],
    Settings: ['Make HabitSphere feel like yours', 'Your preferences, your pace, your personal space.'],
  }
  const changePage = (target, { preserveQuery = false } = {}) => { setPage(target); setMobileNav(false); if (!preserveQuery) setQuery('') }

  return <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
    {mobileNav && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
    <aside className={`sidebar ${mobileNav ? 'mobile-open' : ''}`}>
      <div className="brand-row"><span className="brand-mark"><span /><span /><span /><span /></span>{!collapsed && <div className="brand-copy"><b>habit<span>sphere</span></b><small>BUILD BETTER DAYS</small></div>}<button className="collapse-btn" aria-label="Collapse sidebar" onClick={() => setCollapsed(!collapsed)}><ChevronLeft size={17} /></button></div>
      <div className="sidebar-tagline">{!collapsed && <><span>✦</span> Build better habits. Live better days.</>}</div>
      <nav className="side-nav">{navGroups.map(group => <div className="nav-group" key={group.title}>{!collapsed && <div className="nav-label">{group.title}</div>}{group.items.map(([label, Icon]) => <button key={label} title={collapsed ? label : ''} className={`nav-item ${page === label ? 'active' : ''}`} onClick={() => changePage(label)}><Icon size={18} strokeWidth={1.8} /><span>{!collapsed && label}</span>{label === 'AI Assistant' && !collapsed && <span className="nav-new">NEW</span>}</button>)}</div>)}</nav>
      <div className="sidebar-bottom">
        {!collapsed && <div className="sidebar-tip"><div className="tip-glow"><Sparkles size={16} /></div><strong>A little goes a long way</strong><p>Your consistency is creating something wonderful.</p><button onClick={() => changePage('Analytics')}>View your progress <ArrowRight size={13} /></button></div>}
        <button className="side-profile" onClick={() => changePage('Settings')}><div className="avatar">{avatarInitial}</div>{!collapsed && <div className="profile-label"><b>{profile.fullName}</b><span>Free plan</span></div>}{!collapsed && <MoreHorizontal size={19} className="profile-more" />}</button>
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left"><button className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={21} /></button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><b>{page}</b></div></div>
        <div className="topbar-actions" ref={topbarActionsRef}>
          <label className="search-box"><Search size={16} /><input ref={searchInputRef} placeholder="Search anything..." value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && query.trim()) changePage('My Habits', { preserveQuery: true }) }} /><kbd>⌘ K</kbd></label>
          <div className="popover-wrap"><button className={`icon-button notify-button ${hasUnread ? '' : 'is-read'}`} aria-label="Notifications" aria-expanded={noticeOpen} onClick={() => { setNoticeOpen(v => !v); setProfileOpen(false) }}><Bell size={18} />{hasUnread && <i />}</button>{noticeOpen && <div className="popover notification-pop"><div className="popover-heading">Notifications <span className="unread-dot">{hasUnread ? `${notifications.length} new` : 'All read'}</span></div>{notifications.length ? notifications.map((n, i) => <div className="notice-item" key={i}><span className={`notice-icon ${n.icon}`}><n.Icon size={15} /></span><span><b>{n.title}</b><small>{n.text}</small></span></div>) : <div className="notice-item"><small>No updates yet — check in a habit to get started.</small></div>}<button className="popover-link" onClick={() => { update({ notificationsRead: true }); setNoticeOpen(false) }}>{hasUnread ? 'Mark all as read' : 'Close'}</button></div>}</div>
          <button className="icon-button" aria-label="Toggle theme" onClick={() => update({ theme: data.theme === 'dark' ? 'light' : 'dark' })}>{data.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
          <div className="popover-wrap"><button className="top-avatar" aria-label="Profile menu" aria-expanded={profileOpen} onClick={() => { setProfileOpen(v => !v); setNoticeOpen(false) }}>{avatarInitial}<ChevronDown size={13} /></button>{profileOpen && <div className="popover profile-pop"><b>{profile.fullName}</b><small>{profile.email}</small><button onClick={() => { setProfileOpen(false); changePage('Settings') }}><Settings size={15} /> Account settings</button><button onClick={() => { setProfileOpen(false); notify('You’re all caught up!') }}><LogOut size={15} /> Sign out</button></div>}</div>
        </div>
      </header>
      <div className="page-scroll"><div className="page-content">
        <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR PERSONAL SPACE <span className="eyebrow-date">{formatDate(now)}</span></div><h1>{page === 'Dashboard' ? `Good ${now.getHours() < 12 ? 'morning' : now.getHours() < 17 ? 'afternoon' : 'evening'}, ${firstName}` : pageTitles[page][0]}<span className="heading-sparkle">✦</span></h1><p>{pageTitles[page][1]}</p></div>
          {page === 'Dashboard' && <Button onClick={() => setModal({ type: 'habit' })}><Plus size={16} /> New habit</Button>}
        </div>
        {page === 'Dashboard' && <Dashboard data={data} now={now} completed={completedToday} completionPct={completionPct} onToggle={toggleHabit} onPage={changePage} />}
        {page === 'My Habits' && <HabitsPage data={data} now={now} query={query} category={category} setCategory={setCategory} onAdd={() => setModal({ type: 'habit' })} onEdit={item => setModal({ type: 'habit', item })} onDelete={item => setModal({ type: 'confirm', item, kind: 'habit' })} onToggle={toggleHabit} completed={completedToday} />}
        {page === 'Habit Calendar' && <CalendarPage data={data} now={now} month={calendarMonth} setMonth={setCalendarMonth} selected={selectedDate} setSelected={setSelectedDate} onToggle={toggleHabit} />}
        {page === 'Goals' && <GoalsPage data={data} onAdd={() => setModal({ type: 'goal' })} onEdit={item => setModal({ type: 'goal', item })} onDelete={item => setModal({ type: 'confirm', item, kind: 'goal' })} onProgress={goal => update(prev => ({ goals: prev.goals.map(g => g.id === goal.id ? { ...g, current: Math.min(g.target, g.current + 1) } : g) }))} />}
        {page === 'Wellness' && <WellnessPage data={data} now={now} update={update} />}
        {page === 'Productivity' && <ProductivityPage data={data} now={now} update={update} notify={notify} onAdd={() => setModal({ type: 'task' })} onEdit={item => setModal({ type: 'task', item })} onDelete={item => setModal({ type: 'confirm', item, kind: 'task' })} />}
        {page === 'AI Assistant' && <AssistantPage data={data} now={now} update={update} />}
        {page === 'Analytics' && <AnalyticsPage data={data} now={now} />}
        {page === 'Settings' && <SettingsPage data={data} now={now} update={update} notify={notify} />}
        <footer className="footer-note"><span>✦</span> One day at a time. You’re doing beautifully. <span>✦</span></footer>
      </div></div>
    </main>
    {modal && <Modal title={modal.type === 'confirm' ? `Delete ${modal.kind}?` : `${modal.item ? 'Edit' : 'Create'} ${modal.type === 'habit' ? 'habit' : modal.type}`} onClose={() => setModal(null)}>
      {modal.type === 'habit' && <EntityForm type="habit" item={modal.item} onSave={saveHabit} onCancel={() => setModal(null)} />}
      {modal.type === 'goal' && <EntityForm type="goal" item={modal.item} onSave={saveGoal} onCancel={() => setModal(null)} />}
      {modal.type === 'task' && <EntityForm type="task" item={modal.item} onSave={saveTask} onCancel={() => setModal(null)} />}
      {modal.type === 'confirm' && <div className="confirm-content"><p>This will permanently remove <b>{modal.item.title}</b>. This action can’t be undone.</p><div className="modal-actions"><Button variant="ghost" onClick={() => setModal(null)}>Cancel</Button><Button variant="danger" onClick={() => remove(modal.kind === 'habit' ? 'habits' : modal.kind === 'goal' ? 'goals' : 'tasks', modal.item.id, modal.kind)}>Delete {modal.kind}</Button></div></div>}
    </Modal>}
    {toast && <div className="toast"><CheckCircle2 size={17} /> {toast}</div>}
  </div>
}

function Dashboard({ data, now, completed, completionPct, onToggle, onPage }) {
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
  return <>
    <div className="stats-grid">
      <Card className="progress-card"><div className="stat-top"><span>DAILY PROGRESS</span><span className="stat-icon purple-bg"><Activity size={17} /></span></div><div className="progress-stat-row"><div className="ring" style={{ '--progress': `${completionPct * 3.6}deg` }}><div><b>{completionPct}<small>%</small></b><span>complete</span></div></div><div className="progress-copy"><b>{completed.length} of {data.habits.length}</b><span>habits completed</span><small><span className="tiny-up"><ArrowUpRight size={12} /> {completionPct === 100 && data.habits.length ? 'All done today!' : 'Keep it up'}</span></small></div></div></Card>
      <StatCard label="ACTIVE HABITS" value={data.habits.length} note="A little better every day" icon={CheckCircle2} color="blue" trend={`${categoryCount} ${categoryCount === 1 ? 'category' : 'categories'}`} />
      <StatCard label="CURRENT STREAK" value={`${bestStreak.streak} days`} note={longestOverall ? `Longest active run: ${longestOverall}d` : 'Complete a habit to start'} icon={Flame} color="orange" trend={bestStreak.habitTitle || 'No active streak'} />
      <StatCard label="WEEKLY CONSISTENCY" value={`${weekly.consistency}%`} note="You’re finding your rhythm" icon={TrendingUp} color="green" trend={weekDeltaLabel} />
    </div>
    <div className="dashboard-grid">
      <Card className="today-card"><div className="card-header"><div><h3>Today’s habits <span className="count-pill">{completed.length}/{data.habits.length}</span></h3><p>Little wins make a lovely day.</p></div><button className="text-link" onClick={() => onPage('My Habits')}>See all <ArrowRight size={14} /></button></div>
        <div className="habit-check-list">{habits.length ? habits.map(h => { const Icon = iconMap[h.icon] || Circle, done = completed.includes(h.id); return <div className={`habit-check-row ${done ? 'is-done' : ''}`} key={h.id}><IconTile icon={Icon} color={h.color} size={39} /><div className="habit-row-copy"><b>{h.title}</b><span>{h.duration} <i>·</i> {h.category}</span></div><button className={`check-button ${done ? 'checked' : ''}`} onClick={() => onToggle(h.id)} aria-label={`${done ? 'Undo' : 'Complete'} ${h.title}`}>{done && <Check size={16} />}</button></div> }) : <EmptyState icon={CheckCircle2} title="Start with one small habit" text="Add a habit and make today count." />}</div>
        <button className="habit-add-row" onClick={() => onPage('My Habits')}><span><Plus size={16} /></span> Explore all habits <ArrowRight size={14} /></button>
      </Card>
      <Card className="weekly-card"><div className="card-header"><div><h3>Your weekly rhythm</h3><p>Look at you, showing up ✨</p></div><button className="more-btn" aria-label="View analytics" onClick={() => onPage('Analytics')}><MoreHorizontal size={19} /></button></div><div className="weekly-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={weekly.days} barSize={19} margin={{ top: 10, right: 4, bottom: 0, left: -24 }}><CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 5" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} dy={9} /><YAxis hide domain={[0, yMax]} /><Tooltip cursor={{ fill: 'rgba(137,113,229,.07)' }} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12, boxShadow: 'var(--shadow)' }} formatter={v => [`${v} / ${data.habits.length}`, 'Completed']} /><Bar dataKey="done" radius={[8, 8, 8, 8]}>{weekly.days.map((d, i) => <Cell key={d.key} fill={['#a28de9', '#8a72e6', '#b9a9ee', '#785fe0', '#a28de9', '#8a72e6', '#785fe0'][i % 7]} />)}</Bar></BarChart></ResponsiveContainer></div><div className="chart-legend"><span><i className="legend-dot" /> Habits completed</span><b>{weekly.avg} <small>/ {data.habits.length} avg.</small></b></div></Card>
    </div>
    <div className="dashboard-bottom">
      <Card className="overview-card"><div className="card-header"><div><h3>Habit overview</h3><p>Your steady progress, last 7 days.</p></div><button className="text-link" onClick={() => onPage('Analytics')}>Details <ArrowRight size={14} /></button></div><div className="overview-list">{habitsWithMetrics.slice(0, 4).map(h => { const Icon = iconMap[h.icon] || Circle; return <div className="overview-row" key={h.id}><IconTile icon={Icon} color={h.color} size={34} /><b>{h.title}</b><ProgressBar value={h.progress} color={h.color} /><span>{h.progress}%</span></div> })}</div></Card>
      <Card className="goal-mini-card"><div className="card-header"><div><h3>Goals in bloom <span>🌱</span></h3><p>Every milestone matters.</p></div><button className="text-link" onClick={() => onPage('Goals')}>All goals <ArrowRight size={14} /></button></div><div className="goal-mini-list">{data.goals.slice(0, 2).map(goal => <div className="goal-mini" key={goal.id}><div className="goal-mini-heading"><span>{goal.title}</span><b>{Math.min(100, Math.round(goal.current / goal.target * 100))}%</b></div><ProgressBar value={goal.current / goal.target * 100} color={goal.color} /><small>{goal.current} of {goal.target} milestones</small></div>)}{!data.goals.length && <EmptyState icon={Target} title="No goals yet" text="Dream a little and set your first goal." />}</div></Card>
      <div className="insight-card"><div className="insight-top"><span className="insight-icon"><Sparkles size={17} /></span><span>SMART SUMMARY</span><MoreHorizontal size={18} /></div><h3>You’re building a<br /><em>beautiful rhythm.</em></h3><p>{topHabit ? `Your strongest habit this week is “${topHabit.title}” at ${topHabit.progress}% completion with ${weekly.consistency}% overall consistency.` : 'Add your first habit to unlock weekly insights based on your real check-ins.'}</p><button onClick={() => onPage('AI Assistant')}>Open demo coach <ArrowRight size={14} /></button><span className="insight-orb" /></div>
    </div>
    <div className="dashboard-footer-row"><div className="mini-wellness"><span className="wellness-sun"><Sun size={19} /></span><div><b>How are you feeling today?</b><small>A quick check-in can make all the difference.</small></div><button onClick={() => onPage('Wellness')}>Check in <ArrowRight size={14} /></button></div><div className="streak-note"><span>🔥</span><div><b>{bestStreak.streak} day streak</b><small>{bestStreak.streak > 0 ? 'You’re on a roll. Keep going!' : 'Complete one habit today.'}</small></div></div></div>
  </>
}

function StatCard({ label, value, note, icon: Icon, color, trend }) {
  return <Card className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${color}-bg`}><Icon size={17} /></span></div><div className="stat-number">{value}</div><div className="stat-note">{note}</div><div className={`stat-trend ${color}-text`}>{color === 'orange' ? <Flame size={13} /> : <ArrowUpRight size={14} />} {trend}</div></Card>
}

function HabitsPage({ data, now, query, category, setCategory, onAdd, onEdit, onDelete, onToggle, completed }) {
  const categories = ['All', 'Health', 'Fitness', 'Learning', 'Productivity', 'Mindfulness', 'Personal']
  const filtered = data.habits
    .filter(h => (category === 'All' || h.category === category) && h.title.toLowerCase().includes(query.toLowerCase()))
    .map(h => ({
      ...h,
      streak: calculateHabitStreak(h.id, data.completed, now),
      progress: calculateHabitProgress(h.id, data.completed, 7, now),
    }))
  return <>
    <div className="page-toolbar"><div className="filter-tabs">{categories.map(c => <button className={category === c ? 'selected' : ''} key={c} onClick={() => setCategory(c)}>{c}{c === 'All' && <span>{data.habits.length}</span>}</button>)}</div><Button onClick={onAdd}><Plus size={16} /> Add a habit</Button></div>
    <div className="habit-card-grid">{filtered.map(h => { const Icon = iconMap[h.icon] || Circle, done = completed.includes(h.id); return <Card className="managed-habit" key={h.id}><div className="managed-top"><IconTile icon={Icon} color={h.color} size={47} /><button className="more-btn" onClick={() => onEdit(h)} aria-label={`Edit ${h.title}`}><MoreHorizontal size={19} /></button></div><div className="managed-title-row"><h3>{h.title}</h3>{done && <span className="done-badge"><Check size={11} /> Done</span>}</div><div className="habit-meta"><span className="category-chip" style={{ '--chip-color': h.color }}>{h.category}</span><span><Clock3 size={12} /> {h.frequency}</span></div><div className="managed-progress-label"><span>Weekly progress</span><b>{h.progress}%</b></div><ProgressBar value={h.progress} color={h.color} /><div className="managed-bottom"><span className="streak-label"><Flame size={14} /> {h.streak} day streak</span><button className={`mark-button ${done ? 'marked' : ''}`} onClick={() => onToggle(h.id)}>{done ? <><Check size={14} /> Completed</> : 'Mark done'}</button></div><div className="card-hover-actions"><button title="Edit habit" onClick={() => onEdit(h)}><Pencil size={14} /></button><button title="Delete habit" onClick={() => onDelete(h)}><Trash2 size={14} /></button></div></Card> })}</div>
    {!filtered.length && <Card><EmptyState icon={Search} title="No habits found" text={query ? `We couldn’t find a habit matching “${query}”.` : 'Try a different category, or create your first habit.'} action={<Button variant="soft" onClick={onAdd}><Plus size={15} /> Create a habit</Button>} /></Card>}
    <div className="habit-encouragement"><span>✦</span><b>Progress, not perfection.</b> Every time you return to your habits, you’re moving forward.</div>
  </>
}

function CalendarPage({ data, now, month, setMonth, selected, setSelected, onToggle }) {
  const startMonday = (data.profile?.firstDayOfWeek || 'Sunday') === 'Monday'
  const weekdays = startMonday ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const year = month.getFullYear(), monthIndex = month.getMonth()
  const rawFirstDay = new Date(year, monthIndex, 1).getDay()
  const firstDay = startMonday ? (rawFirstDay + 6) % 7 : rawFirstDay
  const days = new Date(year, monthIndex + 1, 0).getDate()
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const chosen = new Date(`${selected}T12:00:00`), validIds = new Set(data.habits.map(h => h.id)), selectedHabits = getValidCompletedIds(data.completed?.[selected], validIds)
  const todayKey = dateKey(now)
  const move = n => setMonth(new Date(year, monthIndex + n, 1))
  return <div className="calendar-layout"><Card className="calendar-card"><div className="calendar-toolbar"><div><h3>{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3><p>Your consistency, one day at a time.</p></div><div className="month-nav"><button onClick={() => move(-1)} aria-label="Previous month"><ChevronLeft size={17} /></button><button onClick={() => { setMonth(new Date(now.getFullYear(), now.getMonth(), 1)); setSelected(todayKey) }}>Today</button><button onClick={() => move(1)} aria-label="Next month"><ChevronRight size={17} /></button></div></div>
    <div className="calendar-grid">{weekdays.map(d => <div key={d} className="calendar-weekday">{d}</div>)}{cells.map((day, i) => { const date = day ? dateKey(new Date(year, monthIndex, day)) : '', count = getValidCompletedIds(data.completed?.[date], validIds).length, isToday = date === todayKey, isSelected = date === selected, isPast = date && date < todayKey; return <button key={`${i}-${day}`} disabled={!day} onClick={() => setSelected(date)} className={`calendar-day ${!day ? 'blank' : ''} ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}`}><span>{day}</span>{day && <div className="day-dots">{count >= 5 ? <i className="many-dots" /> : count ? Array.from({ length: Math.min(count, 4) }, (_, n) => <i key={n} />) : isPast && <i className="missed-day-dot" />}</div>}</button> })}</div>
    <div className="calendar-legend"><span><i className="legend-dot" /> Completed</span><span><i className="legend-dot missed" /> Missed</span><span><i className="legend-dot today-dot" /> Today</span></div>
    </Card>
    <Card className="date-detail"><div className="detail-date-label">YOUR DAY</div><div className="detail-date-number">{chosen.toLocaleDateString('en-US', { day: '2-digit' })}</div><h3>{chosen.toLocaleDateString('en-US', { weekday: 'long', month: 'long' })}</h3><p className="detail-sub">{selected === todayKey ? 'Today’s little wins' : 'Tap any habit to update this day'}</p><div className="detail-summary"><span><CheckCircle2 size={16} /> Completed</span><b>{selectedHabits.length} <small>/ {data.habits.length}</small></b></div><ProgressBar value={data.habits.length ? selectedHabits.length / data.habits.length * 100 : 0} /><div className="date-habits-list">{data.habits.length ? data.habits.map(h => { const Icon = iconMap[h.icon] || Circle, done = selectedHabits.includes(h.id); return <button type="button" key={h.id} className="date-habit date-habit-toggle" onClick={() => onToggle(h.id, selected)} aria-pressed={done} aria-label={`${done ? 'Unmark' : 'Mark'} ${h.title} for ${selected}`}><IconTile icon={Icon} color={h.color} size={33} /><span>{h.title}</span>{done ? <CheckCircle2 className="date-done" size={17} /> : <Circle className="date-missed" size={17} />}</button> }) : <EmptyState icon={CheckCircle2} title="No habits to track" text="Add a habit to see your progress here." />}</div></Card>
  </div>
}

function GoalsPage({ data, onAdd, onEdit, onDelete, onProgress }) {
  const active = data.goals.filter(g => g.current < g.target), done = data.goals.filter(g => g.current >= g.target)
  return <>
    <div className="goals-banner"><div className="goal-banner-icon"><Trophy size={21} /></div><div><b>Your dreams deserve a deadline.</b><p>Every milestone is a reason to be proud of yourself.</p></div><Button variant="white" onClick={onAdd}><Plus size={15} /> New goal</Button></div>
    <SectionTitle title="In progress" subtitle={`${active.length} goals you’re growing toward`} action={<span className="soft-count">{active.length} active</span>} />
    <div className="goal-grid">{active.map(g => <GoalCard key={g.id} goal={g} onEdit={onEdit} onDelete={onDelete} onProgress={onProgress} />)}</div>
    {done.length > 0 && <><SectionTitle title="Goals achieved" subtitle="Look at everything you’ve accomplished." /><div className="goal-grid">{done.map(g => <GoalCard key={g.id} goal={g} onEdit={onEdit} onDelete={onDelete} onProgress={onProgress} completed />)}</div></>}
    {!data.goals.length && <Card><EmptyState icon={Target} title="Your next chapter starts here" text="Create a goal and turn a big idea into small, doable steps." action={<Button onClick={onAdd}><Plus size={15} /> Create your first goal</Button>} /></Card>}
  </>
}
function GoalCard({ goal, onEdit, onDelete, onProgress, completed }) {
  const pct = Math.min(100, Math.round(goal.current / goal.target * 100))
  return <Card className={`goal-card ${completed ? 'goal-complete' : ''}`}><div className="goal-card-top"><span className="goal-category" style={{ '--chip-color': goal.color }}>{goal.category}</span><div className="action-pair"><button onClick={() => onEdit(goal)} aria-label="Edit goal"><Pencil size={14} /></button><button onClick={() => onDelete(goal)} aria-label="Delete goal"><Trash2 size={14} /></button></div></div><div className="goal-medal" style={{ '--goal-color': goal.color }}>{completed ? <Trophy size={22} /> : <Target size={22} />}</div><h3>{goal.title}</h3><p className="goal-deadline"><CalendarDays size={13} /> Target date · {new Date(`${goal.due}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p><div className="goal-progress-copy"><span>Milestones</span><b>{goal.current} <small>/ {goal.target}</small></b></div><ProgressBar value={pct} color={goal.color} /><div className="goal-card-footer"><span>{pct}% complete</span>{completed ? <span className="achieved-label"><CheckCircle2 size={13} /> Achieved</span> : <button onClick={() => onProgress(goal)}><Plus size={13} /> Add progress</button>}</div></Card>
}

function WellnessPage({ data, now, update }) {
  const waterTarget = Number.isFinite(Number(data.waterTarget)) && Number(data.waterTarget) > 0 ? Number(data.waterTarget) : 8
  const moods = [{ name: 'Great', emoji: '😄' }, { name: 'Good', emoji: '🙂' }, { name: 'Okay', emoji: '😐' }, { name: 'Low', emoji: '😔' }, { name: 'Stressed', emoji: '😣' }]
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
  return <>
    <div className="wellness-banner"><span className="wellness-banner-emoji">🌿</span><div><b>Give yourself a moment.</b><p>Wellness isn’t a destination—it’s how you care for yourself along the way.</p></div><span className="banner-sun">☀️</span></div>
    <SectionTitle title="Your daily wellbeing" subtitle="A gentle check-in with yourself." />
    <div className="wellness-grid">
      <Card className="water-card"><div className="wellness-card-title"><IconTile icon={Droplets} color="#6eafe9" size={40} /><div><h3>Water intake</h3><p>Stay hydrated, feel your best.</p></div><span className="more-btn" aria-hidden="true"><MoreHorizontal size={19} /></span></div><div className="water-progress"><div className="water-amount"><strong>{data.water}</strong><span> / {waterTarget} glasses</span><small>{Math.min(100, Math.round(data.water / waterTarget * 100))}% of daily goal</small></div><div className="water-glass"><div style={{ height: `${Math.min(100, data.water / waterTarget * 100)}%` }} /><Droplets size={23} /></div></div><div className="water-dots">{Array.from({ length: waterTarget }, (_, i) => <span className={i < Math.min(data.water, waterTarget) ? 'filled' : ''} key={i}><Droplets size={15} /></span>)}</div><div className="wellness-actions"><button onClick={() => update(prev => ({ water: Math.max(0, prev.water - 1) }))}>− Remove one</button><Button variant="soft" onClick={() => update(prev => ({ water: Math.min(waterTarget, prev.water + 1) }))}><Plus size={14} /> Log a glass</Button></div><label className="target-select">Daily goal <select value={waterTarget} onChange={e => update({ waterTarget: Number(e.target.value) })}><option value="6">6 glasses</option><option value="8">8 glasses</option><option value="10">10 glasses</option><option value="12">12 glasses</option></select></label></Card>
      <Card className="sleep-card"><div className="wellness-card-title"><IconTile icon={Moon} color="#8880da" size={40} /><div><h3>Sleep tracker</h3><p>Rest well, rise gently.</p></div><span className="more-btn" aria-hidden="true"><MoreHorizontal size={19} /></span></div><div className="sleep-amount"><strong>{Number(data.sleep).toFixed(1)}</strong><span>hrs</span><div className="sleep-quality"><span>{sleepFeedback.symbol}</span> {sleepFeedback.label}</div></div><div className="sleep-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={sleepCurve}><defs><linearGradient id="sleepGrad" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#9385e8" stopOpacity=".34" /><stop offset="95%" stopColor="#9385e8" stopOpacity="0" /></linearGradient></defs><Area type="monotone" dataKey="v" stroke="#9583e6" strokeWidth={2} fill="url(#sleepGrad)" /></AreaChart></ResponsiveContainer></div><div className="sleep-controls"><span>Last night’s sleep (estimated curve)</span><label><input type="number" min="0" max="24" step=".5" value={data.sleep} onChange={e => { const val = Number(e.target.value); update({ sleep: Number.isFinite(val) ? Math.min(24, Math.max(0, val)) : 0 }) }} /> hrs</label></div></Card>
      <Card className="mood-card"><div className="wellness-card-title"><IconTile icon={Heart} color="#e98da2" size={40} /><div><h3>Mood check-in</h3><p>There’s no wrong way to feel.</p></div></div><div className="mood-prompt">How are you feeling today?</div><div className="mood-options">{moods.map(m => <button key={m.name} className={data.mood === m.name ? 'mood-selected' : ''} onClick={() => update({ mood: m.name })}><span>{m.emoji}</span><small>{m.name}</small></button>)}</div><div className="mood-selected-note"><Sparkles size={15} /> {data.mood ? `Feeling ${data.mood.toLowerCase()} is part of your journey.` : 'Choose the feeling closest to you.'}</div></Card>
      <Card className="mindful-card"><div className="wellness-card-title"><IconTile icon={Brain} color="#a17ee0" size={40} /><div><h3>Mindful moments</h3><p>Find your quiet in the everyday.</p></div></div><div className="mindful-center"><div className="mindful-ring" style={{ '--mindful-progress': `${mindfulDeg}deg` }}><div><strong>{data.mindful}</strong><span>minutes</span></div></div><div><b>Your mindful time</b><small>Daily intention · 15 min</small><ProgressBar value={data.mindful / 15 * 100} color="#9b7bea" /></div></div><div className="mindful-actions"><button onClick={() => update(prev => ({ mindful: Math.max(0, prev.mindful - 5) }))}>− 5 min</button><Button variant="soft" onClick={() => update(prev => ({ mindful: prev.mindful + 5 }))}><Plus size={14} /> Add 5 minutes</Button></div></Card>
    </div>
    <Card className="wellness-week-card"><div className="card-header"><div><h3>Your week in consistency</h3><p>Based on your daily habit completions over the last 7 days.</p></div><span className="week-score"><Heart size={14} /> {weekly.consistency}% weekly average</span></div><div className="wellness-week-bars">{weekly.days.map(d => <div key={d.key} className="wellness-week-column" title={`${d.day}: ${d.pct}%`}><div className="week-bar-track"><span style={{ height: `${d.pct}%` }} /></div><span>{d.single}</span></div>)}</div></Card>
  </>
}

function ProductivityPage({ data, now, update, notify, onAdd, onEdit, onDelete }) {
  const [duration, setDuration] = useState(25), [seconds, setSeconds] = useState(25 * 60), [running, setRunning] = useState(false), [mode, setMode] = useState('Focus')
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
  return <>
    <div className="productivity-top"><div className="productivity-welcome"><span className="prod-spark">✦</span><div><b>One thing at a time.</b><p>Make today count, without doing it all at once.</p></div></div><div className="productivity-summary"><div><b>{done}<small>/{data.tasks.length}</small></b><span>tasks done</span></div><div className="summary-divider" /><div><b>{data.tasks.filter(t => t.priority === 'High' && !t.done).length}</b><span>high priority</span></div></div></div>
    <div className="productivity-grid"><Card className="task-card"><div className="card-header"><div><h3>Today’s focus list</h3><p>{formatDate(now)}</p></div><Button variant="soft" onClick={onAdd}><Plus size={15} /> Add task</Button></div><div className="task-progress-summary"><span>{done === data.tasks.length ? 'Everything done!' : `${data.tasks.length - done} things to focus on`}</span><span>{data.tasks.length ? Math.round(done / data.tasks.length * 100) : 0}%</span><ProgressBar value={data.tasks.length ? done / data.tasks.length * 100 : 0} /></div><div className="task-list">{data.tasks.map(task => <div className={`task-row ${task.done ? 'task-done' : ''}`} key={task.id}><button className={`task-checkbox ${task.done ? 'checked' : ''}`} onClick={() => toggleTask(task.id)} aria-label={`Mark ${task.title} ${task.done ? 'incomplete' : 'complete'}`}>{task.done && <Check size={14} />}</button><div className="task-text"><b>{task.title}</b><span><Clock3 size={12} /> {task.time}</span></div><span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span><button className="task-edit" onClick={() => onEdit(task)} aria-label="Edit task"><Pencil size={14} /></button><button className="task-edit delete-task" onClick={() => onDelete(task)} aria-label="Delete task"><Trash2 size={14} /></button></div>)}</div>{!data.tasks.length && <EmptyState icon={ListTodo} title="A clear slate" text="Add a task to give your day a little direction." />}</Card>
    <Card className="pomodoro-card"><span className="focus-pill"><Focus size={13} /> FOCUS ROOM</span><h3>{mode === 'Focus' ? 'Time to focus.' : 'Take a breath.'}</h3><p>{mode === 'Focus' ? 'A little focused time goes a long way.' : 'A small pause helps you come back refreshed.'}</p><div className="timer-circle" style={{ '--timer-progress': `${seconds / (duration * 60) * 360}deg` }}><div><strong>{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</strong><span>{running ? 'IN THE ZONE' : 'READY WHEN YOU ARE'}</span></div></div><div className="timer-controls"><button className="timer-play" onClick={() => { if (seconds === 0) setSeconds(duration * 60); setRunning(!running) }}>{running ? 'Pause' : seconds === 0 ? 'Start again' : 'Start focus'}</button><button className="timer-reset" onClick={() => { setRunning(false); setSeconds(duration * 60) }} aria-label="Reset timer"><span>↺</span></button></div><div className="timer-modes">{['Focus', 'Short break'].map(m => <button className={mode === m ? 'mode-selected' : ''} onClick={() => { setMode(m); setRunning(false); setDuration(m === 'Focus' ? 25 : 5) }} key={m}>{m}</button>)}<select aria-label="Timer duration" value={duration} onChange={e => { setRunning(false); setDuration(Number(e.target.value)) }}>{durationOptions.map(m => <option key={m} value={m}>{m} min</option>)}</select></div></Card></div>
    <Card className="productivity-tip"><span><Lightbulb size={18} /></span><div><b>A gentle reminder</b><p>You don’t have to do everything today. Just the next thing.</p></div><span className="tip-credit">— Your HabitSphere coach</span></Card>
  </>
}

function AssistantPage({ data, now, update }) {
  const [draft, setDraft] = useState('')
  const [historyOpen, setHistoryOpen] = useState(false)
  const messagesEndRef = useRef(null)
  const userInitial = getInitial(data.profile?.fullName)
  const firstName = getFirstName(data.profile?.fullName)
  const bestStreak = calculateBestStreak(data.habits, data.completed, now)
  const threads = Array.isArray(data.chatThreads) ? data.chatThreads : []
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [data.chats.length])
  const suggestions = ['Help me build a morning routine', 'I’m having trouble staying consistent', 'Suggest a 5-minute mindfulness break']
  const responses = [
    'A gentle routine can start with just three things: a glass of water, two minutes of stretching, and one intention for your day. Which one feels easiest to begin with? 🌱',
    'Consistency isn’t about never missing a day—it’s about returning when you can. Try making your habit smaller on busy days. Even two minutes counts as showing up. ✨',
    'Try this: Sit comfortably, relax your shoulders, and take five slow breaths. With each exhale, let one thing go. You just made space for yourself. 🌿',
    'That’s a thoughtful question. Start by choosing one small action that feels kind to your future self. We can make a plan together, one step at a time. 💜'
  ]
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
        chats: [{ role: 'assistant', text: `Hi ${firstName}! ☀️ I’m running in demo mode with local mock replies until live AI is connected. What habit or goal would you like to reflect on?`, time: formatTime(new Date()), mock: true }],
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
  return <div className="assistant-layout"><Card className="chat-card"><div className="chat-header"><div className="assistant-avatar"><Sparkles size={19} /></div><div><div className="chat-title-row"><b>Your HabitSphere coach</b><span className="demo-badge">DEMO</span></div><span><i className="demo-dot" /> Demo mode · Local mock replies</span></div><button className="chat-history-button" onClick={() => setHistoryOpen(!historyOpen)}><Clock3 size={15} /> History</button></div>{historyOpen && <div className="chat-history"><b>Saved conversations</b><button className="chat-new-btn" onClick={startNewChat}><Plus size={13} /> New conversation</button>{threads.length ? threads.map(t => <button key={t.id} onClick={() => openThread(t)}>{t.title} <span>{t.date}</span></button>) : <small className="chat-history-empty">No archived chats yet.</small>}</div>}
      <div className="chat-messages">{data.chats.map((message, i) => <div className={`chat-message ${message.role}`} key={i}>{message.role === 'assistant' && <div className="chat-bot-icon"><Sparkles size={14} /></div>}<div className="message-bubble">{message.text}<small>{message.role === 'assistant' ? 'Demo coach (mock)' : 'You'} · {message.time || (i === 0 ? 'Welcome' : 'Earlier')}</small></div>{message.role === 'user' && <div className="chat-user-icon">{userInitial}</div>}</div>)}<div ref={messagesEndRef} /></div>
      <div className="suggestions"><span>TRY ASKING</span>{suggestions.map(s => <button key={s} onClick={() => send(s)}>{s}<ArrowUpRight size={12} /></button>)}</div><form className="chat-composer" onSubmit={e => { e.preventDefault(); send(draft) }}><input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Share what’s on your mind..." /><button disabled={!draft.trim()} aria-label="Send message"><ArrowRight size={18} /></button></form><div className="chat-disclaimer"><ShieldCheck size={13} /> Demo assistant — replies are pre-written mock responses, not live AI. Chats stay on this device.</div></Card>
      <div className="assistant-aside"><div className="assistant-aside-art"><div className="orb-ring ring-one" /><div className="orb-ring ring-two" /><span><Sparkles size={27} /></span><i>✦</i><b>✧</b></div><Card className="coach-note"><span className="coach-label"><Sparkles size={13} /> A NOTE FOR YOU</span><h3>You don’t have to have it all figured out.</h3><p>Growth isn’t a straight line. Be gentle with yourself as you find your way. Live AI coaching is planned for a future phase.</p><span className="coach-sign">With care, your demo coach 💜</span></Card><Card className="quick-stats"><span>YOUR JOURNEY SO FAR</span><div><b>{data.habits.length}</b><small>habits nurtured</small><i /><b>{bestStreak.streak}</b><small>day best streak</small></div></Card></div></div>
}

function AnalyticsPage({ data, now }) {
  const [period, setPeriod] = useState('Last 8 months')
  const weekly = getWeeklyStats(data.habits, data.completed, now)
  const completionRate = getOverallCompletionRate(data.habits, data.completed, 30, now)
  const bestStreak = calculateBestStreak(data.habits, data.completed, now)
  const totalCheckIns = getTotalCheckIns(data.habits, data.completed)
  const checkIns30d = getCheckInsInRange(data.habits, data.completed, 30, now)
  const categoryData = getCategoryStats(data.habits, data.completed, categoryColors, now, 7)
  const trendData = getTrendSeries(data.habits, data.completed, period, now)
  const bestWeekday = getBestWeekday(data.habits, data.completed)
  const yMax = Math.max(1, data.habits.length)
  return <>
    <div className="analytics-summary"><StatCard label="COMPLETION RATE" value={`${completionRate}%`} note="Logged days (last 30 days)" icon={CheckCheck} color="purple" trend={`${weekly.consistency}% this week`} /><StatCard label="BEST STREAK" value={`${bestStreak.streak} days`} note={bestStreak.habitTitle || 'No active streak yet'} icon={Flame} color="orange" trend="Keep the flame alive" /><StatCard label="TOTAL CHECK-INS" value={totalCheckIns} note="Small wins, adding up" icon={Activity} color="blue" trend={`+${checkIns30d} in last 30 days`} /><StatCard label="HABITS IN BLOOM" value={data.habits.length} note="Your personal growth garden" icon={Leaf} color="green" trend={`${categoryData.filter(c => c.count > 0).length} active categories`} /></div>
    <div className="analytics-charts"><Card className="analytics-trend"><div className="card-header"><div><h3>Your consistency journey</h3><p>{period === 'Last 30 days' ? 'Your weekly consistency over the last month.' : 'Derived from your logged check-ins.'}</p></div><select className="period-select" value={period} onChange={e => setPeriod(e.target.value)}><option>Last 8 months</option><option>Last 30 days</option><option>This year</option></select></div><div className="analytics-line"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trendData} margin={{ top: 16, right: 8, left: -25, bottom: 0 }}><defs><linearGradient id="analyticsGrad" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#927be6" stopOpacity=".22" /><stop offset="95%" stopColor="#927be6" stopOpacity="0" /></linearGradient></defs><CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 5" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} dy={9} /><YAxis axisLine={false} tickLine={false} domain={[0, 100]} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={v => `${v}%`} /><Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12 }} formatter={v => [`${v}%`, 'Consistency']} /><Area type="monotone" dataKey="value" stroke="#8f77e2" strokeWidth={2.5} fill="url(#analyticsGrad)" /></AreaChart></ResponsiveContainer></div></Card>
      <Card className="category-analytics"><div className="card-header"><div><h3>Category balance</h3><p>7-day completion rate by category.</p></div><MoreHorizontal size={18} /></div><div className="category-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryData.filter(d => d.value > 0)} dataKey="value" nameKey="name" innerRadius={66} outerRadius={91} paddingAngle={5} stroke="none">{categoryData.filter(d => d.value > 0).map(d => <Cell key={d.name} fill={d.color} />)}</Pie><Tooltip formatter={v => [`${v}%`, 'Completion']} /></PieChart></ResponsiveContainer><div className="donut-label"><b>{data.habits.length}</b><span>habits</span></div></div><div className="category-legend">{categoryData.map(c => <span key={c.name}><i style={{ background: c.color }} />{c.name}<b>{c.value}%</b></span>)}</div></Card></div>
    <div className="analytics-bottom"><Card className="weekly-performance"><div className="card-header"><div><h3>Weekly check-ins</h3><p>Habits completed each day this week.</p></div><span className="soft-count">Last 7 days</span></div><div className="weekly-performance-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={weekly.days} barSize={27} margin={{ top: 12, right: 8, left: -24, bottom: 0 }}><CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 5" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} dy={9} /><YAxis hide domain={[0, yMax]} /><Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12 }} formatter={v => [`${v} / ${data.habits.length}`, 'Completed']} /><Bar dataKey="done" fill="#9b86e8" radius={[8, 8, 2, 2]} /></BarChart></ResponsiveContainer></div></Card><Card className="insight-analytics"><div className="insight-analytics-icon"><Sparkles size={18} /></div><span>YOUR PATTERN</span><h3>{bestWeekday ? `Strongest on ${bestWeekday.dayName}.` : 'Keep checking in.'}</h3><p>{bestWeekday ? `Your highest logged completion rate is ${bestWeekday.avgPct}% on ${bestWeekday.dayName}. Notice what helps you show up then and carry it into the rest of your week.` : 'Log a few days of habits to discover your strongest weekday pattern.'}</p><div className="pattern-number"><b>{weekly.prevConsistency > 0 ? `${weekly.deltaConsistency >= 0 ? '+' : ''}${weekly.deltaConsistency}%` : `${weekly.consistency}%`}</b><span>{weekly.prevConsistency > 0 ? 'change vs previous week' : 'this week’s consistency'}</span><ArrowUpRight size={17} /></div></Card></div>
  </>
}

function SettingsPage({ data, update, notify }) {
  const savedProfile = data.profile || defaultProfile
  const [draft, setDraft] = useState(savedProfile)
  useEffect(() => { setDraft(data.profile || defaultProfile) }, [data.profile])
  const toggle = key => update(prev => ({ settings: { ...prev.settings, [key]: !prev.settings[key] } }))
  const totalCheckIns = getTotalCheckIns(data.habits, data.completed)
  const avatarInitial = getInitial(savedProfile.fullName)
  const saveProfile = () => {
    const fullName = draft.fullName.trim() || defaultProfile.fullName
    const email = draft.email.trim() || defaultProfile.email
    update({ profile: { ...draft, fullName, email } })
    notify('Profile changes saved')
  }
  return <div className="settings-layout"><div className="settings-main">
    <Card className="settings-card"><div className="settings-section-head"><span className="settings-icon purple-bg"><MessageCircle size={17} /></span><div><h3>Profile information</h3><p>The lovely human behind these habits.</p></div></div><div className="profile-edit"><div className="profile-photo">{avatarInitial}<button aria-label="Change profile photo" onClick={() => notify('Profile photo upload is not available in this demo')}><Pencil size={12} /></button></div><div><b>{savedProfile.fullName}</b><span>{savedProfile.email}</span></div><button className="text-link" onClick={saveProfile}>Save profile <Pencil size={13} /></button></div><div className="settings-fields"><label>Full name<input value={draft.fullName} onChange={e => setDraft(p => ({ ...p, fullName: e.target.value }))} /></label><label>Email address<input value={draft.email} type="email" onChange={e => setDraft(p => ({ ...p, email: e.target.value }))} /></label><label>Time zone<select value={draft.timeZone} onChange={e => setDraft(p => ({ ...p, timeZone: e.target.value }))}><option>Pacific Time (PT)</option><option>Eastern Time (ET)</option><option>Central European Time (CET)</option><option>India Standard Time (IST)</option></select></label><label>First day of week<select value={draft.firstDayOfWeek} onChange={e => setDraft(p => ({ ...p, firstDayOfWeek: e.target.value }))}><option>Sunday</option><option>Monday</option></select></label></div><div className="settings-save"><span>Your information stays private on this device.</span><Button variant="soft" onClick={saveProfile}>Save changes</Button></div></Card>
    <Card className="settings-card"><div className="settings-section-head"><span className="settings-icon blue-bg"><Bell size={17} /></span><div><h3>Notifications &amp; reminders</h3><p>Choose what you’d like to hear about.</p></div></div>{[['reminders', 'Habit reminders', 'A gentle nudge when it’s time for a habit.'], ['weekly', 'Weekly progress note', 'A little recap of all the lovely progress you made.']].map(([key, title, desc]) => <div className="setting-toggle-row" key={key}><div><b>{title}</b><span>{desc}</span></div><button role="switch" aria-checked={data.settings[key]} className={`switch ${data.settings[key] ? 'on' : ''}`} onClick={() => toggle(key)}><i /></button></div>)}</Card>
    <Card className="settings-card"><div className="settings-section-head"><span className="settings-icon purple-bg"><Sun size={17} /></span><div><h3>Appearance</h3><p>A space that feels good to come back to.</p></div></div><div className="theme-choices"><button className={data.theme !== 'dark' ? 'theme-chosen' : ''} onClick={() => update({ theme: 'light' })}><span className="theme-preview light-preview"><i /><i /><i /></span><b>Light</b>{data.theme !== 'dark' && <CheckCircle2 size={17} />}</button><button className={data.theme === 'dark' ? 'theme-chosen' : ''} onClick={() => update({ theme: 'dark' })}><span className="theme-preview dark-preview"><i /><i /><i /></span><b>Dark</b>{data.theme === 'dark' && <CheckCircle2 size={17} />}</button></div></Card>
  </div><aside className="settings-aside"><Card className="settings-profile-card"><div className="large-avatar">{avatarInitial}</div><h3>{savedProfile.fullName}</h3><p>Making today a little better.</p><span className="plan-badge">✦ Free plan</span><div className="settings-profile-stats"><div><b>{data.habits.length}</b><span>habits</span></div><i /><div><b>{data.goals.length}</b><span>goals</span></div><i /><div><b>{totalCheckIns}</b><span>check-ins</span></div></div></Card><Card className="privacy-card"><span><ShieldCheck size={18} /></span><h3>Your space is yours.</h3><p>Your habits, goals, and reflections are stored privately on this device. We never share your personal journey.</p><button onClick={() => toggle('privacy')}>{data.settings.privacy ? 'Privacy settings · On' : 'Privacy settings · Off'} <ArrowRight size={13} /></button></Card><button className="help-button" onClick={() => notify('We’re here to help — support@habitsphere.app')}><HelpCircle size={16} /> Need a hand? Visit our help center <ArrowRight size={14} /></button></aside></div>
}

function EntityForm({ type, item, onSave, onCancel }) {
  const [form, setForm] = useState(() => type === 'habit' ? { title: item?.title || '', category: item?.category || 'Health', frequency: item?.frequency || 'Daily', reminder: item?.reminder || '8:00 AM', duration: item?.duration || '10 min', icon: item?.icon || 'Heart' } : type === 'goal' ? { title: item?.title || '', category: item?.category || 'Personal', target: item?.target || 10, due: item?.due || dateKey(new Date(Date.now() + 30 * 86400000)) } : { title: item?.title || '', time: item?.time || '9:00 AM', priority: item?.priority || 'Medium' })
  const [error, setError] = useState('')
  const set = (key, value) => { setError(''); setForm(prev => ({ ...prev, [key]: value })) }
  const handleSubmit = e => {
    e.preventDefault()
    const trimmedTitle = form.title.trim()
    if (!trimmedTitle) { setError(`Please enter a ${type} name.`); return }
    const cleaned = type === 'goal'
      ? { ...form, title: trimmedTitle, target: Math.max(1, Math.round(Number(form.target) || 1)) }
      : { ...form, title: trimmedTitle, ...(type === 'habit' ? { duration: form.duration.trim() || '10 min' } : { time: form.time.trim() || '9:00 AM' }) }
    onSave(cleaned)
  }
  const categories = type === 'habit' ? ['Health', 'Fitness', 'Learning', 'Productivity', 'Mindfulness', 'Personal'] : type === 'goal' ? ['Personal', 'Health', 'Fitness', 'Learning', 'Productivity', 'Wellness'] : null
  return <form className="entity-form" onSubmit={handleSubmit}>
    <label>{type === 'habit' ? 'Habit name' : type === 'goal' ? 'What would you like to achieve?' : 'Task'}<input autoFocus required value={form.title} onChange={e => set('title', e.target.value)} placeholder={type === 'habit' ? 'e.g. Take a mindful walk' : type === 'goal' ? 'e.g. Read 12 books this year' : 'e.g. Prepare weekly plan'} />{error && <small className="form-error" role="alert">{error}</small>}</label>
    {categories && <label>Category<select value={form.category} onChange={e => set('category', e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>}
    {type === 'habit' && <div className="form-two"><label>Frequency<select value={form.frequency} onChange={e => set('frequency', e.target.value)}><option>Daily</option><option>Weekly</option><option>Custom</option></select></label><label>Reminder<select value={form.reminder} onChange={e => set('reminder', e.target.value)}>{['No reminder', '7:00 AM', '8:00 AM', '9:00 AM', '12:00 PM', '6:00 PM', '8:00 PM', '9:00 PM'].map(v => <option key={v}>{v}</option>)}</select></label></div>}
    {type === 'habit' && <label>Duration or helpful note<input value={form.duration} onChange={e => set('duration', e.target.value)} placeholder="e.g. 10 minutes" /></label>}
    {type === 'goal' && <div className="form-two"><label>Target milestones<input type="number" min="1" step="1" value={form.target} onChange={e => set('target', Number(e.target.value))} /></label><label>Target date<input type="date" value={form.due} onChange={e => set('due', e.target.value)} /></label></div>}
    {type === 'task' && <div className="form-two"><label>Time<input value={form.time} onChange={e => set('time', e.target.value)} placeholder="e.g. 10:30 AM" /></label><label>Priority<select value={form.priority} onChange={e => set('priority', e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label></div>}
    <div className="modal-actions"><Button variant="ghost" type="button" onClick={onCancel}>Cancel</Button><Button type="submit"><Check size={15} /> {item ? 'Save changes' : `Create ${type}`}</Button></div>
  </form>
}

export default App
