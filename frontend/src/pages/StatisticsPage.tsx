import { BarChart3, CheckCircle2, Clock3, Users, Waypoints } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { api } from '../lib/api'
import type { Stats } from '../types'

export function StatisticsPage() {
  const [stats, setStats] = useState<Stats | null>(null); useEffect(() => { api<Stats>('/stats/summary').then(setStats) }, [])
  const assigned = stats?.total_leads ? Math.round(stats.assigned_leads / stats.total_leads * 100) : 0
  return <><PageHeader title="Статистика" subtitle="Ключевые показатели работы с лидами" /><div className="metric-grid"><article className="metric-card"><span className="metric-icon violet"><Waypoints /></span><div><small>Всего лидов</small><strong>{stats?.total_leads ?? '—'}</strong></div></article><article className="metric-card"><span className="metric-icon green"><CheckCircle2 /></span><div><small>Распределено</small><strong>{stats?.assigned_leads ?? '—'}</strong></div></article><article className="metric-card"><span className="metric-icon amber"><Clock3 /></span><div><small>Ожидают CRM</small><strong>{stats?.pending_sync ?? '—'}</strong></div></article><article className="metric-card"><span className="metric-icon blue"><Users /></span><div><small>Менеджеры</small><strong>{stats?.managers ?? '—'}</strong></div></article></div><section className="panel chart-placeholder"><BarChart3 size={34} /><div><h2>Распределение лидов</h2><p>Детальные отчёты по периодам и менеджерам будут добавлены на следующем этапе.</p></div><div className="progress-ring" style={{ '--progress': `${assigned}%` } as React.CSSProperties}><span>{assigned}%</span><small>назначено</small></div></section></>
}

