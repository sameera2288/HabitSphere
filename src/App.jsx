import { useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Bell, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  Flame, LogOut, Menu, Moon, MoreHorizontal, Plus, Search, Settings, Sparkles, Sun, Target,
} from 'lucide-react'
import { EntityForm } from './components/EntityForm.jsx'
import { Button, Modal } from './components/ui.jsx'
import {
  categoryColors, defaultProfile, formatDate, getFirstName, getInitial,
  navGroups, pageRoutes, pageTitles, routeToPage,
} from './data/constants.js'
import { loadData, STORAGE_KEY } from './data/seed.js'
import { AnalyticsPage } from './pages/AnalyticsPage.jsx'
import { AssistantPage } from './pages/AssistantPage.jsx'
import { CalendarPage } from './pages/CalendarPage.jsx'
import { Dashboard } from './pages/Dashboard.jsx'
import { GoalsPage } from './pages/GoalsPage.jsx'
import { HabitsPage } from './pages/HabitsPage.jsx'
import { ProductivityPage } from './pages/ProductivityPage.jsx'
import { SettingsPage } from './pages/SettingsPage.jsx'
import { WellnessPage } from './pages/WellnessPage.jsx'
import { calculateBestStreak, dateKey, getValidCompletedIds } from './utils/metrics.js'

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [data, setData] = useState(loadData)
  const [now, setNow] = useState(() => new Date())
  const [collapsed, setCollapsed] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(null)
  const [category, setCategory] = useState('All')
  const [selectedDate, setSelectedDate] = useState(() => dateKey())
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [toast, setToast] = useState('')
  const toastTimerRef = useRef(null)
  const searchInputRef = useRef(null)
  const topbarActionsRef = useRef(null)

  const page = routeToPage[location.pathname] || 'Dashboard'

  useEffect(() => {
    const tick = window.setInterval(() => setNow(new Date()), 60000)
    return () => window.clearInterval(tick)
  }, [])
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) } catch { /* ignore storage quota/privacy errors */ }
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
  const completionPct = data.habits.length ? Math.round((completedToday.length / data.habits.length) * 100) : 0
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
    else update(prev => ({ habits: [...prev.habits, { ...form, id: Date.now(), color: categoryColors[form.category] || '#8d73e8' }] }))
    setModal(null)
    notify(modal?.item ? 'Habit updated' : 'New habit added')
  }
  const saveGoal = form => {
    if (modal?.item) update(prev => ({ goals: prev.goals.map(g => g.id === modal.item.id ? { ...g, ...form } : g) }))
    else update(prev => ({ goals: [...prev.goals, { ...form, id: Date.now(), current: 0, color: categoryColors[form.category] || '#8d73e8' }] }))
    setModal(null)
    notify(modal?.item ? 'Goal updated' : 'Goal created')
  }
  const saveTask = form => {
    if (modal?.item) update(prev => ({ tasks: prev.tasks.map(t => t.id === modal.item.id ? { ...t, ...form } : t) }))
    else update(prev => ({ tasks: [...prev.tasks, { ...form, id: Date.now(), done: false }] }))
    setModal(null)
    notify(modal?.item ? 'Task updated' : 'Task added')
  }
  const remove = (key, id, label) => {
    if (key === 'habits') {
      update(prev => ({
        habits: prev.habits.filter(item => item.id !== id),
        completed: Object.fromEntries(
          Object.entries(prev.completed || {}).map(([day, ids]) => [day, Array.isArray(ids) ? ids.filter(x => x !== id) : []]),
        ),
      }))
    } else {
      update(prev => ({ [key]: prev[key].filter(item => item.id !== id) }))
    }
    setModal(null)
    notify(`${label} deleted`)
  }

  const changePage = (target, { preserveQuery = false } = {}) => {
    navigate(pageRoutes[target] || '/')
    setMobileNav(false)
    if (!preserveQuery) setQuery('')
  }

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      {mobileNav && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${mobileNav ? 'mobile-open' : ''}`}>
        <div className="brand-row">
          <span className="brand-mark"><span /><span /><span /><span /></span>
          {!collapsed && <div className="brand-copy"><b>habit<span>sphere</span></b><small>BUILD BETTER DAYS</small></div>}
          <button className="collapse-btn" aria-label="Collapse sidebar" onClick={() => setCollapsed(!collapsed)}>
            <ChevronLeft size={17} />
          </button>
        </div>
        <div className="sidebar-tagline">{!collapsed && <><span>✦</span> Build better habits. Live better days.</>}</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navGroups.map(group => (
            <div className="nav-group" key={group.title}>
              {!collapsed && <div className="nav-label">{group.title}</div>}
              {group.items.map(([label, Icon]) => (
                <button
                  key={label}
                  title={collapsed ? label : ''}
                  aria-current={page === label ? 'page' : undefined}
                  className={`nav-item ${page === label ? 'active' : ''}`}
                  onClick={() => changePage(label)}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{!collapsed && label}</span>
                  {label === 'AI Assistant' && !collapsed && <span className="nav-new">DEMO</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {!collapsed && (
            <div className="sidebar-tip">
              <div className="tip-glow"><Sparkles size={16} /></div>
              <strong>A little goes a long way</strong>
              <p>Your consistency is creating something wonderful.</p>
              <button onClick={() => changePage('Analytics')}>View your progress <ArrowRight size={13} /></button>
            </div>
          )}
          <button className="side-profile" onClick={() => changePage('Settings')}>
            <div className="avatar">{avatarInitial}</div>
            {!collapsed && <div className="profile-label"><b>{profile.fullName}</b><span>Free plan</span></div>}
            {!collapsed && <MoreHorizontal size={19} className="profile-more" />}
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={21} /></button>
            <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><b>{page}</b></div>
          </div>
          <div className="topbar-actions" ref={topbarActionsRef}>
            <label className="search-box">
              <Search size={16} />
              <input
                ref={searchInputRef}
                placeholder="Search anything..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && query.trim()) changePage('My Habits', { preserveQuery: true }) }}
              />
              <kbd>⌘ K</kbd>
            </label>
            <div className="popover-wrap">
              <button
                className={`icon-button notify-button ${hasUnread ? '' : 'is-read'}`}
                aria-label="Notifications"
                aria-expanded={noticeOpen}
                onClick={() => { setNoticeOpen(v => !v); setProfileOpen(false) }}
              >
                <Bell size={18} />
                {hasUnread && <i />}
              </button>
              {noticeOpen && (
                <div className="popover notification-pop">
                  <div className="popover-heading">Notifications <span className="unread-dot">{hasUnread ? `${notifications.length} new` : 'All read'}</span></div>
                  {notifications.length
                    ? notifications.map((n, i) => (
                      <div className="notice-item" key={i}>
                        <span className={`notice-icon ${n.icon}`}><n.Icon size={15} /></span>
                        <span><b>{n.title}</b><small>{n.text}</small></span>
                      </div>
                    ))
                    : <div className="notice-item"><small>No updates yet — check in a habit to get started.</small></div>}
                  <button className="popover-link" onClick={() => { update({ notificationsRead: true }); setNoticeOpen(false) }}>
                    {hasUnread ? 'Mark all as read' : 'Close'}
                  </button>
                </div>
              )}
            </div>
            <button
              className="icon-button"
              aria-label="Toggle theme"
              onClick={() => update({ theme: data.theme === 'dark' ? 'light' : 'dark' })}
            >
              {data.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="popover-wrap">
              <button
                className="top-avatar"
                aria-label="Profile menu"
                aria-expanded={profileOpen}
                onClick={() => { setProfileOpen(v => !v); setNoticeOpen(false) }}
              >
                {avatarInitial}<ChevronDown size={13} />
              </button>
              {profileOpen && (
                <div className="popover profile-pop">
                  <b>{profile.fullName}</b>
                  <small>{profile.email}</small>
                  <button onClick={() => { setProfileOpen(false); changePage('Settings') }}><Settings size={15} /> Account settings</button>
                  <button onClick={() => { setProfileOpen(false); notify('You’re all caught up!') }}><LogOut size={15} /> Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-scroll">
          <div className="page-content">
            <div className="page-heading">
              <div>
                <div className="eyebrow">
                  <span className="eyebrow-dot" /> YOUR PERSONAL SPACE <span className="eyebrow-date">{formatDate(now)}</span>
                </div>
                <h1>
                  {page === 'Dashboard' ? `Good ${now.getHours() < 12 ? 'morning' : now.getHours() < 17 ? 'afternoon' : 'evening'}, ${firstName}` : pageTitles[page][0]}
                  <span className="heading-sparkle">✦</span>
                </h1>
                <p>{pageTitles[page][1]}</p>
              </div>
              {page === 'Dashboard' && <Button onClick={() => setModal({ type: 'habit' })}><Plus size={16} /> New habit</Button>}
            </div>

            <Routes>
              <Route path="/" element={<Dashboard data={data} now={now} completed={completedToday} completionPct={completionPct} onToggle={toggleHabit} onPage={changePage} />} />
              <Route path="/habits" element={<HabitsPage data={data} now={now} query={query} category={category} setCategory={setCategory} onAdd={() => setModal({ type: 'habit' })} onEdit={item => setModal({ type: 'habit', item })} onDelete={item => setModal({ type: 'confirm', item, kind: 'habit' })} onToggle={toggleHabit} completed={completedToday} />} />
              <Route path="/calendar" element={<CalendarPage data={data} now={now} month={calendarMonth} setMonth={setCalendarMonth} selected={selectedDate} setSelected={setSelectedDate} onToggle={toggleHabit} />} />
              <Route path="/goals" element={<GoalsPage data={data} onAdd={() => setModal({ type: 'goal' })} onEdit={item => setModal({ type: 'goal', item })} onDelete={item => setModal({ type: 'confirm', item, kind: 'goal' })} onProgress={goal => update(prev => ({ goals: prev.goals.map(g => g.id === goal.id ? { ...g, current: Math.min(g.target, g.current + 1) } : g) }))} />} />
              <Route path="/wellness" element={<WellnessPage data={data} now={now} update={update} />} />
              <Route path="/productivity" element={<ProductivityPage data={data} now={now} update={update} notify={notify} onAdd={() => setModal({ type: 'task' })} onEdit={item => setModal({ type: 'task', item })} onDelete={item => setModal({ type: 'confirm', item, kind: 'task' })} />} />
              <Route path="/assistant" element={<AssistantPage data={data} now={now} update={update} />} />
              <Route path="/analytics" element={<AnalyticsPage data={data} now={now} />} />
              <Route path="/settings" element={<SettingsPage data={data} update={update} notify={notify} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            <footer className="footer-note"><span>✦</span> One day at a time. You’re doing beautifully. <span>✦</span></footer>
          </div>
        </div>
      </main>

      {modal && (
        <Modal
          title={modal.type === 'confirm' ? `Delete ${modal.kind}?` : `${modal.item ? 'Edit' : 'Create'} ${modal.type === 'habit' ? 'habit' : modal.type}`}
          onClose={() => setModal(null)}
        >
          {modal.type === 'habit' && <EntityForm type="habit" item={modal.item} onSave={saveHabit} onCancel={() => setModal(null)} />}
          {modal.type === 'goal' && <EntityForm type="goal" item={modal.item} onSave={saveGoal} onCancel={() => setModal(null)} />}
          {modal.type === 'task' && <EntityForm type="task" item={modal.item} onSave={saveTask} onCancel={() => setModal(null)} />}
          {modal.type === 'confirm' && (
            <div className="confirm-content">
              <p>This will permanently remove <b>{modal.item.title}</b>. This action can’t be undone.</p>
              <div className="modal-actions">
                <Button variant="ghost" onClick={() => setModal(null)}>Cancel</Button>
                <Button
                  variant="danger"
                  onClick={() => remove(modal.kind === 'habit' ? 'habits' : modal.kind === 'goal' ? 'goals' : 'tasks', modal.item.id, modal.kind)}
                >
                  Delete {modal.kind}
                </Button>
              </div>
            </div>
          )}
        </Modal>
      )}
      {toast && <div className="toast"><CheckCircle2 size={17} /> {toast}</div>}
    </div>
  )
}

export default App
