import { useState } from 'react'
import { Activity, ArrowUpRight, CheckCheck, Flame, Leaf, MoreHorizontal, Sparkles } from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { Card, StatCard } from '../components/ui.jsx'
import { categoryColors } from '../data/constants.js'
import {
  calculateBestStreak, getBestWeekday, getCategoryStats, getCheckInsInRange,
  getOverallCompletionRate, getTotalCheckIns, getTrendSeries, getWeeklyStats,
} from '../utils/metrics.js'

export function AnalyticsPage({ data, now }) {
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

  return (
    <>
      <div className="analytics-summary">
        <StatCard label="COMPLETION RATE" value={`${completionRate}%`} note="Logged days (last 30 days)" icon={CheckCheck} color="purple" trend={`${weekly.consistency}% this week`} />
        <StatCard label="BEST STREAK" value={`${bestStreak.streak} days`} note={bestStreak.habitTitle || 'No active streak yet'} icon={Flame} color="orange" trend="Keep the flame alive" />
        <StatCard label="TOTAL CHECK-INS" value={totalCheckIns} note="Small wins, adding up" icon={Activity} color="blue" trend={`+${checkIns30d} in last 30 days`} />
        <StatCard label="HABITS IN BLOOM" value={data.habits.length} note="Your personal growth garden" icon={Leaf} color="green" trend={`${categoryData.filter(c => c.count > 0).length} active categories`} />
      </div>

      <div className="analytics-charts">
        <Card className="analytics-trend">
          <div className="card-header">
            <div>
              <h3>Your consistency journey</h3>
              <p>{period === 'Last 30 days' ? 'Your weekly consistency over the last month.' : 'Derived from your logged check-ins.'}</p>
            </div>
            <select className="period-select" value={period} onChange={e => setPeriod(e.target.value)}>
              <option>Last 8 months</option>
              <option>Last 30 days</option>
              <option>This year</option>
            </select>
          </div>
          <div className="analytics-line">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 16, right: 8, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#927be6" stopOpacity=".22" />
                    <stop offset="95%" stopColor="#927be6" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 5" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} dy={9} />
                <YAxis axisLine={false} tickLine={false} domain={[0, 100]} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={v => `${v}%`} />
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12 }} formatter={v => [`${v}%`, 'Consistency']} />
                <Area type="monotone" dataKey="value" stroke="#8f77e2" strokeWidth={2.5} fill="url(#analyticsGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="category-analytics">
          <div className="card-header">
            <div><h3>Category balance</h3><p>7-day completion rate by category.</p></div>
            <MoreHorizontal size={18} />
          </div>
          <div className="category-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData.filter(d => d.value > 0)} dataKey="value" nameKey="name" innerRadius={66} outerRadius={91} paddingAngle={5} stroke="none">
                  {categoryData.filter(d => d.value > 0).map(d => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip formatter={v => [`${v}%`, 'Completion']} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-label"><b>{data.habits.length}</b><span>habits</span></div>
          </div>
          <div className="category-legend">
            {categoryData.map(c => <span key={c.name}><i style={{ background: c.color }} />{c.name}<b>{c.value}%</b></span>)}
          </div>
        </Card>
      </div>

      <div className="analytics-bottom">
        <Card className="weekly-performance">
          <div className="card-header">
            <div><h3>Weekly check-ins</h3><p>Habits completed each day this week.</p></div>
            <span className="soft-count">Last 7 days</span>
          </div>
          <div className="weekly-performance-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly.days} barSize={27} margin={{ top: 12, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 5" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} dy={9} />
                <YAxis hide domain={[0, yMax]} />
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12 }} formatter={v => [`${v} / ${data.habits.length}`, 'Completed']} />
                <Bar dataKey="done" fill="#9b86e8" radius={[8, 8, 2, 2]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="insight-analytics">
          <div className="insight-analytics-icon"><Sparkles size={18} /></div>
          <span>YOUR PATTERN</span>
          <h3>{bestWeekday ? `Strongest on ${bestWeekday.dayName}.` : 'Keep checking in.'}</h3>
          <p>
            {bestWeekday
              ? `Your highest logged completion rate is ${bestWeekday.avgPct}% on ${bestWeekday.dayName}. Notice what helps you show up then and carry it into the rest of your week.`
              : 'Log a few days of habits to discover your strongest weekday pattern.'}
          </p>
          <div className="pattern-number">
            <b>{weekly.prevConsistency > 0 ? `${weekly.deltaConsistency >= 0 ? '+' : ''}${weekly.deltaConsistency}%` : `${weekly.consistency}%`}</b>
            <span>{weekly.prevConsistency > 0 ? 'change vs previous week' : 'this week’s consistency'}</span>
            <ArrowUpRight size={17} />
          </div>
        </Card>
      </div>
    </>
  )
}
