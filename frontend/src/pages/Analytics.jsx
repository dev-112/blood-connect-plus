import { BrainCircuit, Calendar, ChartLine } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { directoryUrl,monthKey,scrollToSection } from '../services/drilldown'
import { analyticsApi } from '../services/api'
import { useRemote } from '../hooks/useRemote'
import { Heading, Feedback, StatCard, Table } from '../components/ui'
import { Trend, Bars, UrgencyChart, ForecastChart, monthLabel } from '../components/charts/Charts'
export default function Analytics(){
  const navigate=useNavigate()
  const requests=filters=>navigate(directoryUrl('admin','requests',filters,'request-history'))
  const overview=useRemote(analyticsApi.getAll)
  const ml=useRemote(analyticsApi.forecast)
  function refresh(){overview.refresh();ml.refresh()}
  if(overview.loading||overview.error)return <Feedback loading={overview.loading} error={overview.error} retry={refresh}/>
  const d=overview.data
  const f=ml.data
  return <div className="page"><Heading title="Analytics" subtitle="Explore synthetic demand patterns and short-term forecasts." refresh={refresh}/>
    <div className="charts-grid"><Trend data={d.monthlyDemand} onSelect={month=>requests({month:monthKey(month)})}/><Bars title="Blood group distribution" description="Number of requests by blood group" data={d.bloodGroupDemand} onSelect={group=>requests({group})}/><Bars horizontal title="Top request locations" description="Up to 12 city-state combinations by request count" data={d.byLocation} nameKey="location" onSelect={location=>requests({location})}/><UrgencyChart data={d.byUrgency} onSelect={urgency=>requests({urgency})}/></div>
    <div className="section-header forecast-heading"><div><h2><BrainCircuit size={23}/> Machine learning forecast</h2><p className="text-muted">An experimental forecast of monthly requested units, using completed months only.</p></div></div>
    {ml.loading||ml.error?<Feedback loading={ml.loading} error={ml.error} retry={ml.refresh}/>:!f?.available?<div className="card"><h2>Insufficient history</h2><p className="text-muted">{f?.reason||'No data'}</p></div>:<>
      <div className="stats-grid three"><StatCard title="Model" value="Ridge" icon={BrainCircuit} description={f.trainingMonths+' completed months'} onClick={()=>scrollToSection('forecast-results')} action="View forecast"/><StatCard title="Test MAE" value={f.mae} icon={ChartLine} description={f.holdoutMonths+' held-out months · units'} onClick={()=>scrollToSection('forecast-validation')} action="View validation"/><StatCard title="Baseline MAE" value={f.baselineMae} icon={Calendar} description="Training mean baseline · units" onClick={()=>scrollToSection('forecast-validation')} action="View validation"/></div>
      <div className="notice">{f.mae<=f.baselineMae?'On this small held-out sample, the model matched or beat the baseline.':'On this small held-out sample, the baseline performed better.'} Lower MAE is better. This is synthetic experimental evaluation, not evidence of clinical accuracy.</div>
      <ForecastChart forecast={f}/>
      <div id="forecast-results" tabIndex={-1} className="card drill-target"><h2>Next three modeled months</h2><Table headers={['Month','Predicted requested units']} rows={f.predictions.map(r=>({id:r.month,cells:[monthLabel(r.month),r.units]}))}/><p className="text-muted">Forecast values are model estimates, not actual demand or inventory requirements. The model excludes the ongoing partial month from training; the first estimate can therefore refer to the current calendar month.</p></div>
      <div id="forecast-validation" tabIndex={-1} className="card drill-target"><h2>Chronological validation</h2><Table headers={['Held-out month','Actual units','Predicted units']} rows={f.validation.map(r=>({id:r.month,cells:[monthLabel(r.month),r.actual,r.predicted]}))}/><p className="text-muted">The last months are reserved for testing, rather than randomly splitting future and past records.</p></div>
    </>}
  </div>
}
