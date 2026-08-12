import { ArrowRight, CheckCircle2, Clock3, Users, Waypoints } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'wouter'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import { api } from '../lib/api'
import { dateTime } from '../lib/format'
import type { LeadList, Stats } from '../types'

export function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [leads, setLeads] = useState<LeadList | null>(null)
  useEffect(() => { Promise.all([api<Stats>('/stats/summary'), api<LeadList>('/leads?page_size=5')]).then(([s, l]) => { setStats(s); setLeads(l) }) }, [])
  const cards = [
    ['Всего лидов', stats?.total_leads ?? '—', Waypoints, 'violet'],
    ['Распределено', stats?.assigned_leads ?? '—', CheckCircle2, 'green'],
    ['Ожидают синхронизации', stats?.pending_sync ?? '—', Clock3, 'amber'],
    ['Активных менеджеров', stats?.managers ?? '—', Users, 'blue'],
  ] as const
  return <>
    <PageHeader title="Обзор" subtitle="Оперативная картина по распределению лидов" />
    <div className="metric-grid">{cards.map(([label, value, Icon, tone]) => <article className="metric-card" key={label}><span className={`metric-icon ${tone}`}><Icon size={22} /></span><div><small>{label}</small><strong>{value}</strong></div></article>)}</div>
    <section className="panel"><div className="panel-head"><div><h2>Последние лиды</h2><p>Недавно поступившие обращения</p></div><Link href="/leads" className="text-link">Все лиды <ArrowRight size={16} /></Link></div>
      <div className="table-wrap"><table><thead><tr><th>Контакт</th><th>Менеджер</th><th>Создан</th><th>Bitrix24</th></tr></thead><tbody>
        {leads?.items.map(lead => <tr key={lead.id}><td><Link href={`/leads/${lead.id}`} className="lead-name">{lead.name || 'Без имени'}</Link><small>{lead.phone}</small></td><td>{lead.manager?.full_name || <span className="muted">Не назначен</span>}</td><td>{dateTime(lead.created_at)}</td><td><StatusBadge status={lead.sync_status} /></td></tr>)}
      </tbody></table>{leads?.items.length === 0 && <p className="table-empty">Лидов пока нет</p>}</div>
    </section>
  </>
}
