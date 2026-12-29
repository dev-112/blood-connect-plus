import { Users, UserCheck, AlertCircle, ClipboardList, FileText, Droplets, ArrowRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { dashboardApi } from '../services/api'
import { useRemote } from '../hooks/useRemote'
import { Heading, StatCard, Table, Badge, BloodGroup, Feedback } from '../components/ui'
import { Trend, Bars } from '../components/charts/Charts'
import { directoryUrl, monthKey } from '../services/drilldown'
async function load(signal){
  const [stats,monthlyDemand,bloodGroupDemand,recentRequests]=await Promise.all([
    dashboardApi.getStats(signal),dashboardApi.getMonthlyDemand(signal),
    dashboardApi.getBloodGroupDemand(signal),dashboardApi.getRecentRequests(signal)
  ])
  return {stats,monthlyDemand,bloodGroupDemand,recentRequests}
}
export default function Dashboard(){
  const navigate=useNavigate()
  const requestPage=(filters={})=>directoryUrl('admin','requests',filters,'request-history')
  const donorsPage=(filters={})=>directoryUrl('admin','donors',filters,'donor-directory')
  const {data,loading,error,refresh}=useRemote(load)
  if(loading||error) return <Feedback loading={loading} error={error} retry={refresh}/>
  const {stats:s,monthlyDemand,bloodGroupDemand,recentRequests}=data
  return <div className="page">
    <Heading title="Overview" subtitle="Monitor donor registrations and blood request activity." refresh={refresh}/>
    <div className="stats-grid three">
      <StatCard title="Registered donors" value={s.totalDonors} icon={Users} description="All donor records" onClick={()=>navigate(donorsPage())}/>
      <StatCard title="Available donors" value={s.availableDonors} icon={UserCheck} description="Marked as available" variant="success" onClick={()=>navigate(donorsPage({availability:'available'}))}/>
      <StatCard title="Active requests" value={s.activeRequests} icon={ClipboardList} description="Pending requests" onClick={()=>navigate(requestPage({status:'Pending'}))}/>
      <StatCard title="Critical pending" value={s.criticalRequests} icon={AlertCircle} description="Pending and marked critical" variant="danger" onClick={()=>navigate(requestPage({status:'Pending',urgency:'Critical'}))}/>
      <StatCard title="Total requests" value={s.totalRequests} icon={FileText} description="Across all statuses" onClick={()=>navigate(requestPage())}/>
      <StatCard title="Units requested" value={s.unitsRequested} icon={Droplets} description="Across all requests" action="View contributing requests" onClick={()=>navigate(requestPage())}/>
    </div>
    <div className="charts-grid"><Trend data={monthlyDemand} onSelect={month=>navigate(requestPage({month:monthKey(month)}))}/><Bars title="Demand by blood group" description="Distribution of submitted requests" data={bloodGroupDemand} onSelect={group=>navigate(requestPage({group}))}/></div>
    <section className="card"><div className="section-header"><h2>Recent blood requests</h2><Link className="view-all" to={requestPage()}>View all <ArrowRight size={16}/></Link></div>
      <Table headers={['Request','Blood group','Hospital','Location','Units','Urgency','Status']} rows={recentRequests.map(r=>({id:r.id,cells:[<Link className="table-link" to={requestPage({id:r.id})}>#{r.id}</Link>,<BloodGroup value={r.bloodGroup}/>,r.hospital||'—',[r.city,r.state].filter(Boolean).join(', ')||'—',r.units,<Badge value={r.urgency}/>,<Badge value={r.status}/>]}))}/>
    </section>
  </div>
}
