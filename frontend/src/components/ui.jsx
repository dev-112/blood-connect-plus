import { AlertCircle, RefreshCw, LoaderCircle, ArrowRight } from 'lucide-react'
export const BLOOD_GROUPS=['A+','A-','B+','B-','AB+','AB-','O+','O-']
export const fmtDate = value => value ? new Date(value).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}) : '—'
export function Feedback({loading,error,retry}) {
  return <div className="card feedback-state" role={error?'alert':'status'}>
    {error ? <AlertCircle className="text-danger" size={30}/> : <LoaderCircle className="loading-spinner" size={30}/>}
    <h2>{error?'Unable to load data':'Loading records'}</h2>
    <p className="text-muted">{error||'Retrieving synthetic database records…'}</p>
    {error && retry && <button className="button button-secondary" onClick={retry}><RefreshCw size={16}/>Try again</button>}
  </div>
}
export function StatCard({title,value,icon:Icon,description,variant='muted',onClick,action='View records',selected}) {
  const contents = <>
    <span className="stat-header"><span>{title}</span>{Icon&&<span className="stat-icon"><Icon size={20}/></span>}</span>
    <span className="stat-value">{value??'—'}</span>
    <span className={'stat-description text-'+variant}>{description}</span>
    {onClick&&<span className="stat-action">{action}<ArrowRight size={14} aria-hidden="true"/></span>}
  </>
  if(onClick) return <button type="button" className={'card stat-card stat-interactive'+(selected?' stat-selected':'')} aria-pressed={selected} onClick={onClick}>{contents}</button>
  return <article className="card stat-card">{contents}</article>
}

// An explicit keyboard-accessible alternative to selecting a chart mark.
export function ChartChoices({items,label,onSelect}) {
  if(!onSelect||!items.length)return null
  return <div className="chart-choices" role="group" aria-label={label}>
    {items.map(item=><button key={item.key} className="button button-secondary small" onClick={()=>onSelect(item.key)}>{item.label}</button>)}
  </div>
}
export function Heading({title,subtitle,refresh,children}) {
  return <div className="page-heading"><div><h1>{title}</h1><p className="text-muted">{subtitle}</p></div><div className="heading-actions">{refresh&&<button className="button button-secondary" onClick={refresh}><RefreshCw size={16}/>Refresh</button>}{children}</div></div>
}
export function Badge({value}) {
  return <span className={'badge badge-'+String(value||'Unknown').toLowerCase().replaceAll(' ','-')}>{value||'Unknown'}</span>
}
export function BloodGroup({value}) {return <span className="blood-group">{value}</span>}
export function Table({headers,rows,empty='No records found.'}) {
  return <div className="table-wrapper"><table className="data-table"><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>
    {rows.length ? rows.map(({id,cells})=><tr key={id}>{cells.map((cell,i)=><td key={i}>{cell}</td>)}</tr>) : <tr><td colSpan={headers.length} className="empty-table">{empty}</td></tr>}
  </tbody></table></div>
}
