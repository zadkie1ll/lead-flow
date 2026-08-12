import { Redirect, Route, Switch } from 'wouter'
import { useAuth } from './auth/AuthContext'
import { Layout } from './components/Layout'
import { DashboardPage } from './pages/DashboardPage'
import { LeadDetailPage } from './pages/LeadDetailPage'
import { LeadsPage } from './pages/LeadsPage'
import { LoginPage } from './pages/LoginPage'
import { ManagersPage } from './pages/ManagersPage'
import { StatisticsPage } from './pages/StatisticsPage'

function Guard() {
  const { user, loading } = useAuth()
  if (loading) return <div className="splash">LeadFlow</div>
  if (!user) return <Redirect to="/login" replace />
  return <Layout><Switch><Route path="/" component={DashboardPage} /><Route path="/leads" component={LeadsPage} /><Route path="/leads/:id" component={LeadDetailPage} /><Route path="/managers" component={ManagersPage} /><Route path="/statistics" component={StatisticsPage} /><Route><Redirect to="/" replace /></Route></Switch></Layout>
}

export default function App() {
  return <Switch><Route path="/login" component={LoginPage} /><Route><Guard /></Route></Switch>
}
