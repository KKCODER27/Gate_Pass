import { useState } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import { toast } from 'sonner'
import PageHeader from '../components/PageHeader'
import { useApp } from '../data/store'

export function OverstayPage() {
  const { state, setState, addAudit, notify } = useApp()
  const [explanation,setExplanation]=useState('')
  const [selected,setSelected]=useState<string|null>(null)
  const [now]=useState(()=>Date.now())
  function resolve(id:string,status:'Resolved'|'Escalated') {
    setState(prev=>({...prev,overstays:prev.overstays.map(o=>o.id===id?{...o,status,explanation:explanation||o.explanation}:o)}))
    addAudit({actor:'Current user',action:`${status} overstay`,resource:id,description:`Overstay alert marked ${status.toLowerCase()}.${explanation?` Explanation: ${explanation}`:''}`})
    notify('Overstay updated',`An overstay alert was marked ${status.toLowerCase()}.`,'overstay')
    setSelected(null);setExplanation('');toast.success(`Alert ${status.toLowerCase()}`)
  }
  return <div className="page"><PageHeader title="Overstay Monitoring" eyebrow="Threshold: 8 hours"/>
    <div className="alert-cards">{state.overstays.map(a=>{const hours=Math.max(0,(now-new Date(a.enteredAt).getTime())/3600000);return <div className="panel overstay-card" key={a.id}><div className="overstay-card-head"><div className="alert-icon amber"><AlertTriangle size={18}/></div><div><h2>{a.vehicleNumber}</h2><p>{a.ownerName}</p></div>    <span className={`badge ${a.status.toLowerCase()}`}>{a.status}</span></div><div className="overstay-times"><div><span>Entered</span><strong>{new Date(a.enteredAt).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</strong></div><div><span>Elapsed</span><strong>{hours.toFixed(1)} hours</strong></div><div><span>Threshold</span><strong>{a.thresholdHours} hours</strong></div></div>{a.status==='Open'&&<div className="card-actions"><button className="secondary-button" onClick={()=>setSelected(a.id)}>Record questioning</button><button className="danger-button" onClick={()=>resolve(a.id,'Escalated')}>Escalate</button></div>}</div>})}{state.overstays.length===0&&<div className="table-empty">No active overstay alerts.</div>}</div>
    {selected&&<div className="modal-backdrop"><div className="modal"><div className="modal-heading"><div><h2>Record questioning</h2><p>Document the explanation for this overstay.</p></div></div><label>Driver explanation<textarea value={explanation} onChange={e=>setExplanation(e.target.value)} required /></label><div className="modal-actions"><button className="secondary-button" onClick={()=>setSelected(null)}>Cancel</button><button className="primary-button" onClick={()=>resolve(selected,'Resolved')}>Resolve alert</button></div></div></div>}
  </div>
}

export function ViolationsPage() {
  const { state,setState,currentUser,addAudit }=useApp()
  const [open,setOpen]=useState(false)
  const [form,setForm]=useState({vehicleNumber:'',type:'Overspeeding' as const,location:'',description:''})
  function submit(e:React.FormEvent){
    e.preventDefault()
    const incident={id:`i${Date.now()}`,...form,timestamp:new Date().toISOString(),guardId:currentUser?.name||'Guard',status:'Reported' as const,history:['Reported by guard']}
    setState(prev=>({...prev,incidents:[incident,...prev.incidents]}))
    addAudit({actor:currentUser?.name||'Guard',action:'Reported incident',resource:form.vehicleNumber,description:`${form.type} reported at ${form.location}`})
    setOpen(false);setForm({vehicleNumber:'',type:'Overspeeding',location:'',description:''});toast.success('Incident reported')
  }
  return <div className="page"><PageHeader title="Incidents & Violations" eyebrow="Case management" action="Report incident" onAction={()=>setOpen(true)} />
    <div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>Case</th><th>Vehicle</th><th>Violation</th><th>Location</th><th>Status</th><th>Reported</th></tr></thead><tbody>{state.incidents.map(i=><tr key={i.id}><td><strong>{i.id.toUpperCase()}</strong></td><td>{i.vehicleNumber}</td><td>{i.type}</td><td>{i.location}</td><td>    <span className={`badge ${i.status.toLowerCase().replaceAll(' ','-')}`}>{i.status}</span></td><td>{new Date(i.timestamp).toLocaleString([], {dateStyle:'short',timeStyle:'short'})}</td></tr>)}</tbody></table></div></div>
    {open&&<div className="modal-backdrop"><form className="modal form-modal" onSubmit={submit}><div className="modal-heading"><div><h2>Report incident</h2><p>Create a chronological security case.</p></div><button type="button" className="icon-button" onClick={()=>setOpen(false)}><X size={18}/></button></div><div className="form-grid"><label>Vehicle number    <input required value={form.vehicleNumber} onChange={e=>setForm({...form,vehicleNumber:e.target.value.toUpperCase()})}/></label><label>Violation type<select value={form.type} onChange={e=>setForm({...form,type:e.target.value as typeof form.type})}><option>Overspeeding</option><option>Rash driving</option><option>Wrong-side driving</option><option>Unauthorized parking</option><option>Restricted-area driving</option><option>Disobeying security instructions</option><option>Other</option></select></label><label>Traffic location<input required value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></label><label>Description<input required value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setOpen(false)}>Cancel</button><button type="submit" className="primary-button">Submit report</button></div></form></div>}
  </div>
}

export function RestrictionsPage() {
  const { state,setState,addAudit,notify}=useApp()
  function approve(id:string){
    setState(prev=>({...prev,restrictions:prev.restrictions.map(r=>r.id===id?{...r,status:'Approved',approvingOfficer:'Security Officer Jane'}:r),vehicles:prev.vehicles.map(v=>prev.restrictions.find(r=>r.id===id)?.vehicleNumber===v.registrationNumber?{...v,status:'Suspended',restrictions:[prev.restrictions.find(r=>r.id===id)?.reason||'Restriction']}:v)}))
    addAudit({actor:'Security Officer Jane',action:'Approved restriction',resource:id,description:'Vehicle restriction approved'})
    notify('Restriction approved','A vehicle restriction was approved.','restriction');toast.success('Restriction approved')
  }
  return <div className="page"><PageHeader title="Restrictions & Reinstatement" eyebrow="Approval-based access control"/>
    <div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>Vehicle</th><th>Reason</th><th>Type</th><th>Status</th><th>Created</th><th></th></tr></thead><tbody>{state.restrictions.map(r=><tr key={r.id}><td><strong>{r.vehicleNumber}</strong></td><td>{r.reason}</td><td>{r.duration}</td><td>    <span className={`badge ${r.status.toLowerCase()}`}>{r.status}</span></td><td>{new Date(r.createdAt).toLocaleDateString()}</td><td>{r.status==='Pending'?<button className="row-button" onClick={()=>approve(r.id)}>Approve</button>:null}{r.status==='Approved'?<button className="row-button" onClick={()=>{setState(prev=>({...prev,restrictions:prev.restrictions.map(x=>x.id===r.id?{...x,status:'Reinstated'}:x)}));toast.success('Vehicle reinstated')}}>Reinstate</button>:null}</td></tr>)}</tbody></table></div></div>
  </div>
}
