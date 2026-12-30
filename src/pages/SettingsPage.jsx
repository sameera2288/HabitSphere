import { useEffect, useState } from 'react'
import { ArrowRight, Bell, CheckCircle2, HelpCircle, MessageCircle, Pencil, ShieldCheck, Sun } from 'lucide-react'
import { Button, Card } from '../components/ui.jsx'
import { defaultProfile, getInitial } from '../data/constants.js'
import { getTotalCheckIns } from '../utils/metrics.js'

export function SettingsPage({ data, update, notify }) {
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

  return (
    <div className="settings-layout">
      <div className="settings-main">
        <Card className="settings-card">
          <div className="settings-section-head">
            <span className="settings-icon purple-bg"><MessageCircle size={17} /></span>
            <div><h3>Profile information</h3><p>The lovely human behind these habits.</p></div>
          </div>
          <div className="profile-edit">
            <div className="profile-photo">
              {avatarInitial}
              <button aria-label="Change profile photo" onClick={() => notify('Profile photo upload is not available in this demo')}>
                <Pencil size={12} />
              </button>
            </div>
            <div><b>{savedProfile.fullName}</b><span>{savedProfile.email}</span></div>
            <button className="text-link" onClick={saveProfile}>Save profile <Pencil size={13} /></button>
          </div>
          <div className="settings-fields">
            <label>
              Full name
              <input value={draft.fullName} onChange={e => setDraft(p => ({ ...p, fullName: e.target.value }))} />
            </label>
            <label>
              Email address
              <input value={draft.email} type="email" onChange={e => setDraft(p => ({ ...p, email: e.target.value }))} />
            </label>
            <label>
              Time zone
              <select value={draft.timeZone} onChange={e => setDraft(p => ({ ...p, timeZone: e.target.value }))}>
                <option>Pacific Time (PT)</option>
                <option>Eastern Time (ET)</option>
                <option>Central European Time (CET)</option>
                <option>India Standard Time (IST)</option>
              </select>
            </label>
            <label>
              First day of week
              <select value={draft.firstDayOfWeek} onChange={e => setDraft(p => ({ ...p, firstDayOfWeek: e.target.value }))}>
                <option>Sunday</option>
                <option>Monday</option>
              </select>
            </label>
          </div>
          <div className="settings-save">
            <span>Your information stays private on this device.</span>
            <Button variant="soft" onClick={saveProfile}>Save changes</Button>
          </div>
        </Card>

        <Card className="settings-card">
          <div className="settings-section-head">
            <span className="settings-icon blue-bg"><Bell size={17} /></span>
            <div><h3>Notifications &amp; reminders</h3><p>Choose what you’d like to hear about.</p></div>
          </div>
          {[
            ['reminders', 'Habit reminders', 'A gentle nudge when it’s time for a habit.'],
            ['weekly', 'Weekly progress note', 'A little recap of all the lovely progress you made.'],
          ].map(([key, title, desc]) => (
            <div className="setting-toggle-row" key={key}>
              <div><b>{title}</b><span>{desc}</span></div>
              <button role="switch" aria-checked={data.settings[key]} className={`switch ${data.settings[key] ? 'on' : ''}`} onClick={() => toggle(key)}>
                <i />
              </button>
            </div>
          ))}
        </Card>

        <Card className="settings-card">
          <div className="settings-section-head">
            <span className="settings-icon purple-bg"><Sun size={17} /></span>
            <div><h3>Appearance</h3><p>A space that feels good to come back to.</p></div>
          </div>
          <div className="theme-choices">
            <button className={data.theme !== 'dark' ? 'theme-chosen' : ''} onClick={() => update({ theme: 'light' })}>
              <span className="theme-preview light-preview"><i /><i /><i /></span>
              <b>Light</b>
              {data.theme !== 'dark' && <CheckCircle2 size={17} />}
            </button>
            <button className={data.theme === 'dark' ? 'theme-chosen' : ''} onClick={() => update({ theme: 'dark' })}>
              <span className="theme-preview dark-preview"><i /><i /><i /></span>
              <b>Dark</b>
              {data.theme === 'dark' && <CheckCircle2 size={17} />}
            </button>
          </div>
        </Card>
      </div>

      <aside className="settings-aside">
        <Card className="settings-profile-card">
          <div className="large-avatar">{avatarInitial}</div>
          <h3>{savedProfile.fullName}</h3>
          <p>Making today a little better.</p>
          <span className="plan-badge">✦ Free plan</span>
          <div className="settings-profile-stats">
            <div><b>{data.habits.length}</b><span>habits</span></div>
            <i />
            <div><b>{data.goals.length}</b><span>goals</span></div>
            <i />
            <div><b>{totalCheckIns}</b><span>check-ins</span></div>
          </div>
        </Card>
        <Card className="privacy-card">
          <span><ShieldCheck size={18} /></span>
          <h3>Your space is yours.</h3>
          <p>Your habits, goals, and reflections are stored privately on this device. We never share your personal journey.</p>
          <button onClick={() => toggle('privacy')}>
            {data.settings.privacy ? 'Privacy settings · On' : 'Privacy settings · Off'} <ArrowRight size={13} />
          </button>
        </Card>
        <button className="help-button" onClick={() => notify('We’re here to help — support@habitsphere.app')}>
          <HelpCircle size={16} /> Need a hand? Visit our help center <ArrowRight size={14} />
        </button>
      </aside>
    </div>
  )
}
