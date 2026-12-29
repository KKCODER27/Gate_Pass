import { useState } from 'react'
import QRCode from 'qrcode'
import { Search, X } from 'lucide-react'
import { toast } from 'sonner'
import PageHeader from '../components/PageHeader'
import { useApp } from '../data/store'
import type { Vehicle } from '../types'

export function VehiclesPage() {
  const { state, setState, addAudit, notify } = useApp()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [selected, setSelected] = useState<Vehicle | null>(null)
  const filtered = state.vehicles.filter(v =>
    (status === 'All' || v.status === status) &&
    `${v.registrationNumber} ${v.ownerName} ${v.universityId}`.toLowerCase().includes(search.toLowerCase())
  )
  function changeStatus(v: Vehicle) {
    const newStatus = v.status === 'Suspended' ? 'Active' : 'Suspended'
    setState(prev => ({...prev, vehicles: prev.vehicles.map(x => x.id === v.id ? {...x,status:newStatus,restrictions:newStatus === 'Suspended' ? ['Campus access suspended'] : []} : x)}))
    addAudit({actor:'Current user',action:newStatus === 'Suspended' ? 'Suspended vehicle' : 'Reactivated vehicle',resource:v.registrationNumber,description:`Vehicle status changed to ${newStatus}`,previous:v.status,updated:newStatus})
    notify('Vehicle status changed', `${v.registrationNumber} is now ${newStatus.toLowerCase()}.`, 'restriction')
    setSelected({...v,status:newStatus})
    toast.success(`Vehicle ${newStatus.toLowerCase()}`)
  }
  return <div className="page"><PageHeader title="Vehicle Registry" eyebrow="Fleet management" />
    <div className="toolbar"><div className="table-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search vehicle or owner" /></div><select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option><option>Active</option><option>Suspended</option><option>Expired</option></select></div>
    <div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>Registration</th><th>Vehicle</th><th>Owner</th><th>Category</th><th>Status</th><th>Campus</th><th></th></tr></thead><tbody>
      {filtered.map(v => <tr key={v.id}><td><strong>{v.registrationNumber}</strong></td><td>{v.model}<small>{v.colour} · {v.type}</small></td><td>{v.ownerName}<small>{v.universityId}</small></td><td>{v.ownerCategory}</td><td><span className={`badge ${v.status.toLowerCase()}`}>{v.status}</span></td><td><span className={`badge ${v.campusStatus.toLowerCase()}`}>{v.campusStatus}</span></td><td><button className="row-button" onClick={()=>setSelected(v)}>View</button></td></tr>)}
    </tbody></table>{filtered.length===0 && <div className="table-empty">No vehicles match the current filters.</div>}</div></div>
    {selected && <div className="modal-backdrop"><div className="modal vehicle-modal"><div className="modal-heading"><div><h2>{selected.registrationNumber}</h2><p>{selected.model} · {selected.colour}</p></div><button className="icon-button" onClick={()=>setSelected(null)}><X size={18}/></button></div><div className="detail-grid"><div><span>Owner</span><strong>{selected.ownerName}</strong></div><div><span>University ID</span><strong>{selected.universityId}</strong></div><div><span>Department</span><strong>{selected.department}</strong></div><div><span>Contact</span><strong>{selected.contactNumber}</strong></div><div><span>Registration expiry</span><strong>{selected.expiryDate}</strong></div><div><span>Violations</span><strong>{selected.violations}</strong></div></div><div className="modal-actions"><button className="secondary-button" onClick={()=>setSelected(null)}>Close</button><button className={selected.status==='Suspended'?'primary-button':'danger-button'} onClick={()=>changeStatus(selected)}>{selected.status==='Suspended'?'Reactivate vehicle':'Suspend vehicle'}</button></div></div></div>}
  </div>
}

export function RegistrationsPage() {
  const { state, setState, addAudit, notify } = useApp()
  const [selected, setSelected] = useState(state.registrations[0]?.id || '')
  const request = state.registrations.find(r=>r.id===selected)
  function decide(status:'Approved'|'Rejected'|'More Information Required') {
    if (!request) return
    if (status === 'Approved' && state.vehicles.some(vehicle => vehicle.registrationNumber.replace(/\s+/g, '').toUpperCase() === request.registrationNumber.replace(/\s+/g, '').toUpperCase())) {
      toast.error(`Registration number ${request.registrationNumber} is already in the vehicle registry`)
      return
    }
    setState(prev=>({...prev, registrations:prev.registrations.map(r=>r.id===request.id?{...r,status,history:[...r.history, status==='Approved'?'Approved by security officer':status==='Rejected'?'Rejected by security officer':'More information requested']}:r), ...(status==='Approved'?{vehicles:[...prev.vehicles,{id:`v${Date.now()}`,registrationNumber:request.registrationNumber,model:request.model,type:request.type,colour:request.colour,ownerName:request.ownerName,universityId:request.universityId,department:request.department,contactNumber:'Not provided',ownerCategory:'Student',registrationDate:new Date().toISOString().slice(0,10),expiryDate:'2027-12-29',status:'Active',campusStatus:'Outside',restrictions:[],violations:0}]}:{})}))
    addAudit({actor:'Security Officer',action:`${status} registration`,resource:request.registrationNumber,description:`Vehicle registration request ${status.toLowerCase()}`,previous:'Pending',updated:status})
    notify('Registration update', `${request.registrationNumber} was ${status.toLowerCase()}.`, 'registration')
    toast.success(`Registration ${status.toLowerCase()}`)
  }
  return <div className="page"><PageHeader title="Registration Requests" eyebrow="Vehicle applications"/>
    <div className="split-layout"><div className="panel request-list">{state.registrations.map(r=><button key={r.id} className={r.id===selected?'request-row active':'request-row'} onClick={()=>setSelected(r.id)}><div><strong>{r.registrationNumber}</strong><span>{r.ownerName}</span></div><span className={`badge ${r.status.toLowerCase().replaceAll(' ','-')}`}>{r.status}</span></button>)}</div>
    {request && <div className="panel request-detail"><div className="panel-heading"><div><h2>{request.registrationNumber}</h2><p>Submitted {new Date(request.submittedAt).toLocaleDateString()}</p></div><span className={`badge ${request.status.toLowerCase().replaceAll(' ','-')}`}>{request.status}</span></div><div className="detail-grid"><div><span>Owner</span><strong>{request.ownerName}</strong></div><div><span>University ID</span><strong>{request.universityId}</strong></div><div><span>Vehicle</span><strong>{request.model}</strong></div><div><span>Details</span><strong>{request.type} · {request.colour}</strong></div><div><span>Department</span><strong>{request.department}</strong></div></div><h3>Application history</h3><div className="history-list">{request.history.map((h,i)=><div key={i}><span /><p>{h}</p></div>)}</div>{request.status==='Pending'||request.status==='Under Review'?<div className="modal-actions"><button className="secondary-button" onClick={()=>decide('More Information Required')}>Request information</button><button className="danger-button" onClick={()=>decide('Rejected')}>Reject</button><button className="primary-button" onClick={()=>decide('Approved')}>Approve registration</button></div>:null}</div>}
    </div>
  </div>
}

export function VisitorsPage() {
  const { state, setState, notify, addAudit } = useApp()
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState({name:'',contactNumber:'',vehicleNumber:'',vehicleModel:'',purpose:'',host:'',department:''})
  function createVisitor(e: React.FormEvent) {
    e.preventDefault()
    const passCode = `VST-${crypto.randomUUID().slice(0,8).toUpperCase()}`
    const now = new Date()
    const departure = new Date(now.getTime()+4*60*60*1000)
    const visitor = {id:`vs${Date.now()}`,...form,expectedArrival:now.toISOString(),expectedDeparture:departure.toISOString(),status:'Approved' as const,passCode}
    setState(prev=>({...prev,visitors:[visitor,...prev.visitors]}))
    notify('Visitor pass created',`A QR pass was created for ${form.name}.`,'visitor')
    addAudit({actor:'Current user',action:'Created visitor pass',resource:passCode,description:`Visitor invitation created for ${form.name}`})
    setFormOpen(false); setForm({name:'',contactNumber:'',vehicleNumber:'',vehicleModel:'',purpose:'',host:'',department:''})
    toast.success('Visitor pass created')
  }
  async function showQR(visitorId:string) {
    const visitor=state.visitors.find(v=>v.id===visitorId)
    if (!visitor) return
    const win=window.open('','_blank')
    if (!win) {
      toast.error('Allow pop-ups to display the visitor pass')
      return
    }
    try {
      const data=await QRCode.toDataURL(JSON.stringify({type:'SmartGate visitor pass',passId:visitor.passCode}))
      const heading=win.document.createElement('h2')
      heading.textContent=visitor.name
      const code=win.document.createElement('p')
      code.textContent=visitor.passCode
      const image=win.document.createElement('img')
      image.src=data
      image.alt='Visitor pass QR code'
      const footer=win.document.createElement('p')
      footer.textContent='SmartGate visitor pass'
      win.document.body.style.cssText='font-family:Arial;text-align:center;padding:32px'
      win.document.body.replaceChildren(heading,code,image,footer)
    } catch (error) {
      win.close()
      toast.error(error instanceof Error ? `Could not generate pass QR: ${error.message}` : 'Could not generate pass QR')
    }
  }
  function updateStatus(id:string,status:'Checked In'|'Checked Out') {
    setState(prev=>({...prev,visitors:prev.visitors.map(v=>v.id===id?{...v,status}:v)}))
    toast.success(`Visitor ${status.toLowerCase()}`)
  }
  return <div className="page"><PageHeader title="Visitor Management" eyebrow="Invitation & pass control" action="Register visitor" onAction={()=>setFormOpen(true)} />
    <div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>Visitor</th><th>Vehicle</th><th>Host</th><th>Arrival</th><th>Status</th><th>Pass</th></tr></thead><tbody>{state.visitors.map(v=><tr key={v.id}><td><strong>{v.name}</strong><small>{v.contactNumber}</small></td><td>{v.vehicleNumber}<small>{v.vehicleModel}</small></td><td>{v.host}<small>{v.department}</small></td><td>{new Date(v.expectedArrival).toLocaleString([], {dateStyle:'short',timeStyle:'short'})}</td><td><span className={`badge ${v.status.toLowerCase().replaceAll(' ','-')}`}>{v.status}</span></td><td><button className="row-button" onClick={()=>showQR(v.id)}>View QR</button>{v.status==='Approved'?<button className="row-button" onClick={()=>updateStatus(v.id,'Checked In')}>Check in</button>:v.status==='Checked In'?<button className="row-button" onClick={()=>updateStatus(v.id,'Checked Out')}>Check out</button>:null}</td></tr>)}</tbody></table></div></div>
    {formOpen&&<div className="modal-backdrop"><form className="modal form-modal" onSubmit={createVisitor}><div className="modal-heading"><div><h2>Register visitor</h2><p>Create an approved visitor pass</p></div><button type="button" className="icon-button" onClick={()=>setFormOpen(false)}><X size={18}/></button></div><div className="form-grid">{[
      ['name','Visitor name'],['contactNumber','Contact number'],['vehicleNumber','Vehicle number'],['vehicleModel','Vehicle model'],['purpose','Purpose'],['host','Host'],['department','Department']
    ].map(([key,label])=><label key={key}>{label}<input required value={form[key as keyof typeof form]} onChange={e=>setForm({...form,[key]:e.target.value})}/></label>)}</div><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setFormOpen(false)}>Cancel</button><button type="submit" className="primary-button">Create pass</button></div></form></div>}
  </div>
}
