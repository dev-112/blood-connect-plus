import {useState,useEffect} from 'react'
import {useSearchParams,Link,useOutletContext} from 'react-router-dom'
import {GitMerge, Search, Bell} from 'lucide-react'
import {requestsApi,matchingApi} from '../services/api'
import {useRemote} from '../hooks/useRemote'
import {directoryUrl} from '../services/drilldown'
import {Heading, Feedback, Table, BloodGroup, Badge, fmtDate} from '../components/ui'
export default function Matching(){
  const {readOnly,role}=useOutletContext()
  const {data,loading,error,refresh}=useRemote(requestsApi.getAll)
  const [params,setParams]=useSearchParams()
  const id=params.get('request')||''
  const [result,setResult]=useState(null)
  const [resultId,setResultId]=useState('')
  const [busy,setBusy]=useState(false)
  const [matchError,setMatchError]=useState('')
  const [run,setRun]=useState(0)
  const [notes,setNotes]=useState([])
  const [simulating,setSimulating]=useState(false)
  const [simulationMessage,setSimulationMessage]=useState('')
  useEffect(()=>{
    if(!id){setResult(null);setNotes([]);setBusy(false);setMatchError('');setSimulationMessage('');return}
    const ctrl=new AbortController()
    async function load(){
      setBusy(true);setMatchError('');setResult(null);setNotes([]);setSimulationMessage('')
      try{const [r,n]=await Promise.all([matchingApi.find(id,ctrl.signal),matchingApi.notifications(id,ctrl.signal)]);if(!ctrl.signal.aborted){setResult(r);setResultId(id);setNotes(n)}}
      catch(e){if(!ctrl.signal.aborted)setMatchError(e.message)}
      finally{if(!ctrl.signal.aborted)setBusy(false)}
    }
    load();return()=>ctrl.abort()
  },[id,run])
  async function simulate(){
    setSimulating(true);setSimulationMessage('')
    try{
      const response=await matchingApi.simulate(id)
      setNotes(await matchingApi.notifications(id))
      setSimulationMessage(response.created+' new demo notification records created. No SMS or email was sent.')
    }catch(e){setSimulationMessage(e.message)}finally{setSimulating(false)}
  }
  if(loading||error)return <Feedback loading={loading} error={error} retry={refresh}/>
  const pending=(data||[]).filter(r=>r.status==='Pending')
  const selected=pending.find(r=>String(r.id)===id)
  return <div className="page"><Heading title="Donor matching" subtitle="Find location-aware candidate records for a pending demo request." refresh={()=>{refresh();setRun(v=>v+1)}}/>
    <div className="notice">Simulation only: simplified blood-group matching and stored availability are not clinical suitability or transfusion clearance.</div>
    <section className="card"><div className="section-header"><h2>Select a pending request</h2><Link to={directoryUrl(role||'admin','requests')} className="view-all">Request history</Link></div>
      <div className="directory-filters"><select className="input match-select" aria-label="Pending blood request" disabled={simulating} value={id} onChange={e=>{setResult(null);setMatchError('');setBusy(false);setNotes([]);setSimulationMessage('');setParams(e.target.value?{request:e.target.value}:{})}}><option value="">Select a request</option>{pending.map(r=><option key={r.id} value={r.id}>#{r.id} · {r.bloodGroup} · {r.city}, {r.state} · {r.urgency}</option>)}</select><button className="button button-primary" disabled={!selected||busy||simulating} onClick={()=>setRun(v=>v+1)}><Search size={16}/>Find matches</button></div>
      {selected&&<div className="match-summary"><BloodGroup value={selected.bloodGroup}/><span>{selected.city}, {selected.state}</span><span>{selected.units} units requested</span><Badge value={selected.urgency}/></div>}
      {id&&!selected&&<p className="text-muted">The selected request is not pending. Choose another request.</p>}
      {!pending.length&&<p className="text-muted">No pending requests.</p>}
    </section>
    {selected&&busy&&<Feedback loading/>}
    {selected&&matchError&&<div className="form-error" role="alert">{matchError}</div>}
    {selected&&result&&resultId===id&&!busy&&<section className="card"><div className="section-header"><h2><GitMerge size={20}/> Potential matches</h2><strong>{result.donors.length} candidates</strong></div><p className="text-muted">Compatible demonstration groups: {result.compatibleGroups.join(', ')}</p><Table headers={['ID','Donor','Group','City','State','Availability']} rows={result.donors.map(d=>({id:d.id,cells:['#'+d.id,d.name,<BloodGroup value={d.bloodGroup}/>,d.city,d.state,<Badge value="Available"/>]}))} empty="No available candidate records found at this location."/></section>}
    {selected&&result&&resultId===id&&!busy&&<section className="card">
      <div className="section-header"><h2><Bell size={19}/> Notification simulation</h2>{!readOnly&&<button className="button button-secondary" disabled={!result.donors.length||simulating} onClick={simulate}>{simulating?'Creating…':'Create demo notifications'}</button>}</div>
      <p className="text-muted">Records a simulated in-app notification for each current candidate. No contact information is used and nothing is sent externally.</p>
      {simulationMessage&&<div className="notice" role="status">{simulationMessage}</div>}
      <Table headers={['ID','Donor ID','Message','Date']} rows={notes.map(n=>({id:n.id,cells:['#'+n.id,'#'+n.donorId,n.message,fmtDate(n.createdAt)]}))}/>
    </section>}
  </div>
}
