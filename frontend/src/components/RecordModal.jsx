import {useState,useEffect,useRef} from 'react'
import { X, LoaderCircle } from 'lucide-react'
import { donorsApi, requestsApi, locationsApi } from '../services/api'
import { BLOOD_GROUPS } from './ui'
const screeningFields=[['diabetes','Diabetes'],['hypertension','Hypertension'],['heartCondition','Heart condition'],['currentMedication','Current medication'],['recentIllness','Recent illness'],['recentSurgery','Recent surgery']]
const initialScreening={consentToShare:false,...Object.fromEntries(screeningFields.map(([key])=>[key,null]))}
export default function RecordModal({kind,onClose,onSuccess}){
  const donor=kind==='donor'
  const ref=useRef(null)
  const [form,setForm]=useState(donor?{name:'Demo ',age:'',bloodGroup:'',city:'',state:'',available:false}:{requesterName:'Demo ',hospital:'Demo ',bloodGroup:'',units:'',city:'',state:'',urgency:'Normal'})
  const [screening,setScreening]=useState(initialScreening)
  const [states,setStates]=useState([])
  const [cities,setCities]=useState([])
  const [locationError,setLocationError]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [loadingCities,setLoadingCities]=useState(false)
  useEffect(()=>{const dialog=ref.current;dialog.showModal();return()=>dialog.close()},[])
  useEffect(()=>{
    const ctrl=new AbortController()
    locationsApi.getStates(ctrl.signal).then(setStates).catch(e=>{if(!ctrl.signal.aborted)setLocationError(e.message)})
    return()=>ctrl.abort()
  },[])
  useEffect(()=>{
    if(!form.state)return
    const ctrl=new AbortController()
    locationsApi.getCities(form.state,ctrl.signal).then(values=>{if(!ctrl.signal.aborted)setCities(values)}).catch(e=>{if(!ctrl.signal.aborted)setLocationError(e.message)}).finally(()=>{if(!ctrl.signal.aborted)setLoadingCities(false)})
    return()=>ctrl.abort()
  },[form.state])
  function update(key,value){setForm(v=>({...v,[key]:value}))}
  function selectState(value){setLocationError('');setCities([]);setLoadingCities(Boolean(value));setForm(v=>({...v,state:value,city:''}))}
  async function submit(e){
    e.preventDefault()
    setError('');setBusy(true)
    try{
      const payload=donor?{...form,name:form.name.trim(),age:Number(form.age),screening:screening.consentToShare?screening:null}:{...form,requesterName:form.requesterName.trim(),hospital:form.hospital.trim(),units:Number(form.units)}
      await (donor?donorsApi:requestsApi).create(payload)
      onSuccess()
    }catch(err){setError(err.message)}finally{setBusy(false)}
  }
  const textField=(key,label,options={})=><label className="form-field">{label}<input className="input" required value={form[key]} onChange={e=>update(key,e.target.value)} {...options}/></label>
  const selectField=(key,label,values,options={})=><label className="form-field">{label}<select className="input" required value={form[key]} onChange={e=>update(key,e.target.value)} {...options}><option value="">Select {label.toLowerCase()}</option>{values.map(v=><option key={v} value={v}>{v}</option>)}</select></label>
  return <dialog ref={ref} className="modal" aria-labelledby="modal-title" onCancel={e=>{e.preventDefault();if(!busy)onClose()}}>
    <header className="modal-header"><div><h2 id="modal-title">{donor?'Register demo donor':'Create demo blood request'}</h2><p className="text-muted">Use fictional information only.</p></div><button type="button" className="icon-button" onClick={onClose} disabled={busy} aria-label="Close"><X size={20}/></button></header>
    <form onSubmit={submit}><div className="modal-body"><fieldset disabled={busy} className="registration-fields">
      {donor?textField('name','Full name',{minLength:6,maxLength:100}):<>{textField('requesterName','Requester name',{minLength:6,maxLength:100})}{textField('hospital','Hospital name',{minLength:6,maxLength:100})}</>}
      <div className="form-grid">
        {donor?textField('age','Age',{type:'number',min:18,max:100}):textField('units','Units requested',{type:'number',min:1,max:100})}
        {selectField('bloodGroup','Blood group',BLOOD_GROUPS)}
        {selectField('state','State',states,{onChange:e=>selectState(e.target.value),disabled:!states.length})}
        {selectField('city','City',cities,{disabled:!form.state||loadingCities||!cities.length})}
      </div>
      {donor?<><label className="checkbox-field"><input type="checkbox" checked={form.available} onChange={e=>update('available',e.target.checked)}/>Mark demo record as available</label>
      <details className="screening-section"><summary>Optional health screening</summary><div className="screening-content">
        <p className="text-muted">Fictional responses only. These fields do not determine medical eligibility.</p>
        <label className="checkbox-field"><input type="checkbox" checked={screening.consentToShare} onChange={e=>setScreening({...initialScreening,consentToShare:e.target.checked})}/>Include fictional screening information</label>
        {screening.consentToShare&&screeningFields.map(([key,label])=><label key={key} className="screening-question">{label}<select className="input" value={String(screening[key])} onChange={e=>setScreening(s=>({...s,[key]:e.target.value==='null'?null:e.target.value==='true'}))}><option value="null">Prefer not to disclose</option><option value="true">Yes</option><option value="false">No</option></select></label>)}
      </div></details></>:selectField('urgency','Urgency',['Normal','Urgent','Critical'])}
    </fieldset>{(error||locationError)&&<div role="alert" className="form-error">{error||locationError}</div>}</div>
    <footer className="modal-footer"><button className="button button-secondary" type="button" onClick={onClose} disabled={busy}>Cancel</button><button className="button button-primary" type="submit" disabled={busy||!form.city||loadingCities||Boolean(locationError)}>{busy&&<LoaderCircle size={16} className="loading-spinner"/>}{busy?'Saving…':donor?'Register donor':'Create request'}</button></footer></form>
  </dialog>
}
