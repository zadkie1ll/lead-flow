import { syncLabels } from '../lib/format'
import type { Lead } from '../types'

export function StatusBadge({ status }: { status: Lead['sync_status'] }) {
  return <span className={`badge badge-${status}`}><i />{syncLabels[status]}</span>
}

