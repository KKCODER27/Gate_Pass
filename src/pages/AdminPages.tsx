import { useMemo, useState } from 'react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { Check, Download, Search, ShieldCheck, Siren } from 'lucide-react'
import { toast } from 'sonner'
import PageHeader from '../components/PageHeader'
import { useApp } from '../data/store'
import type { Role } from '../types'

export function DeanPage() {
  const {state,setState,addAudit}=useApp()
  const [formOpen,setFormOpen]=useState(false)
  const [incidentId,setIncidentId]=useState(state.incidents[0]?.id||'')
  const [remarks,setRemarks]=useState('')
  function createLetter(e:React.FormEvent){
    e.preventDefault()
    const incident=state.incidents.find(i=>i.id===incidentId)
    if(!incident)return
    const vehicle=state.vehicles.find(v=>v.registrationNumber===incident.vehicleNumber)
    const reference=`SG-DA-${new Date().getFullYear()}-${String(state.letters.length+1).padStart(4,'0')} `
    setState(prev=>({...prev,letters:[{id:`l${Date.now()}`,reference:reference.trim(),vehicleNumber:incident.vehicleNumber,ownerName:vehicle?.ownerName||'Vehicle owner',universityId:vehicle?.universityId||'N/A',incidentId,remarks,status:'Draft',createdAt:new Date().toISOString()},...prev.letters]}))
    addAudit({actor:'Security Officer',action:'Generated dean letter',resource:reference.trim(),description:`Formal letter generated for incident ${incidentId}`})
    setFormOpen(false);toast.success('Letter generated')
  }
  function download(letterIndex:number){
    const letter=state.letters[letterIndex]
    const incident=state.incidents.find(i=>i.id===letter.incidentId)
    const pdf=new jsPDF()
    pdf.setFont('times','bold');pdf.setFontSize(16);pdf.text('UNIVERSITY SECURITY OFFICE',105,20,{align:'center'})
    pdf.setFont('times','normal');pdf.setFontSize(10);pdf.text('Campus Affairs · Main Gate',105,27,{align:'center'})
    pdf.line(20,32,190,32)
    pdf.setFontSize(12);pdf.text(`Reference: ${letter.reference}`,20,42)
    pdf.text('DISCIPLINARY CORRESPONDENCE',105,52,{align:'center'})
    pdf.setFontSize(11)
    pdf.text(`Vehicle: ${letter.vehicleNumber}`,20,66)
    pdf.text(`Owner: ${letter.ownerName} (${letter.universityId})`,20,74)
    pdf.text(`Incident date: ${incident?new Date(incident.timestamp).toLocaleString():'N/A'}`,20,82)
    pdf.text(`Location: ${incident?.location||'N/A'}`,20,90)
    pdf.text('Incident details:',20,104)
    const lines=pdf.splitTextToSize(incident?.description||'No incident description available.',170)
    pdf.text(lines,20,112)
    pdf.text(`Security remarks: ${letter.remarks||'No remarks recorded.'}`,20,132,{maxWidth:170})
    pdf.save(`${letter.reference}.pdf`)
  }
  return <div className="page"><PageHeader title="Dean Correspondence" eyebrow="Formal disciplinary cases" action="Generate letter" onAction={()=>setFormOpen(true)} />
    <div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>Reference</th><th>Vehicle</th><th>Owner</th><th>Status</th><th>Created</th><th></th></tr></thead><tbody>{state.letters.map((l,i)=><tr key={l.id}><td><strong>{l.reference}</strong></td><td>{l.vehicleNumber}</td><td>{l.ownerName}</td><td>    <span className={`badge ${l.status.toLowerCase()}`}>{l.status}</span></td><td>{new Date(l.createdAt).toLocaleDateString()}</td><td><button className="row-button" onClick={()=>download(i)}><Download size={14}/> PDF</button></td></tr>)}</tbody></table>{state.letters.length===0&&<div className="table-empty">No generated letters.</div>}</div></div>
    {formOpen&&<div className="modal-backdrop"><form className="modal" onSubmit={createLetter}><div className="modal-heading"><div><h2>Generate dean letter</h2><p>Select an incident and add security remarks.</p></div></div><label>Incident<select value={incidentId} onChange={e=>setIncidentId(e.target.value)}>{state.incidents.map(i=><option key={i.id} value={i.id}>{i.id.toUpperCase()} · {i.vehicleNumber} · {i.type}</option>)}</select></label><label>Security Officer remarks<textarea value={remarks} onChange={e=>setRemarks(e.target.value)} /></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setFormOpen(false)}>Cancel</button><button type="submit" className="primary-button">Generate letter</button></div></form></div>}
  </div>
}

export function ReportsPage() {
  const {state}=useApp()
  const [report,setReport]=useState('Daily movement report')
  const [query,setQuery]=useState('')
  const rows=useMemo(()=>{
    if(report==='Daily movement report') return state.movements.map(m=>({id:m.id,a:m.registrationNumber,b:m.movementType,c:new Date(m.timestamp).toLocaleString(),d:m.guardId}))
    if(report==='Vehicle ownership report') return state.vehicles.map(v=>({id:v.id,a:v.registrationNumber,b:v.ownerName,c:v.universityId,d:v.ownerCategory}))
    if(report==='Visitor report') return state.visitors.map(v=>({id:v.id,a:v.name,b:v.vehicleNumber,c:v.host,d:v.status}))
    if(report==='Violation report') return state.incidents.map(i=>({id:i.id,a:i.vehicleNumber,b:i.type,c:i.location,d:i.status}))
    return state.restrictions.map(r=>({id:r.id,a:r.vehicleNumber,b:r.duration,c:r.status,d:r.reason}))
  },[report,state])
  const filtered=rows.filter(r=>Object.values(r).join(' ').toLowerCase().includes(query.toLowerCase()))
  function csv(){
    const text=['Vehicle/Name,Detail,Reference,Status',...filtered.map(r=>[r.a,r.b,r.c,r.d].map(v=>`"${String(v).replaceAll('"','""')}"`).join(','))].join('\n')
    const url=URL.createObjectURL(new Blob([text],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download=`${report.toLowerCase().replaceAll(' ','-')}.csv`;a.click();URL.revokeObjectURL(url)
  }
  function pdf(){
    const doc=new jsPDF();doc.setFontSize(16);doc.text(report,20,20)
    autoTable(doc,{startY:30,head:[['Vehicle / Name','Detail','Reference','Status']],body:filtered.map(r=>[r.a,r.b,r.c,r.d])})
    doc.save(`${report.toLowerCase().replaceAll(' ','-')}.pdf`)
  }
  return <div className="page"><PageHeader title="Reports & Analytics" eyebrow="Filtered operational exports"/>
    <div className="toolbar"><select value={report} onChange={e=>setReport(e.target.value)}><option>Daily movement report</option><option>Vehicle ownership report</option><option>Visitor report</option><option>Violation report</option><option>Restriction report</option></select><div className="table-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search filtered report"/></div><button className="secondary-button" onClick={csv}>CSV export</button><button className="primary-button" onClick={pdf}><Download size={16}/>PDF export</button></div>
    <div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>Vehicle / Name</th><th>Detail</th><th>Reference</th><th>Status</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td><strong>{r.a}</strong></td><td>{r.b}</td><td>{r.c}</td><td>{r.d}</td></tr>)}</tbody></table>{filtered.length===0&&<div className="table-empty">No records match this report filter.</div>}</div></div>
  </div>
}

export function NotificationsPage() {
  const {state,setState}=useApp()
  function markAll(){setState(prev=>({...prev,notifications:prev.notifications.map(n=>({...n,read:true}))}))}
  return <div className="page"><PageHeader title="Notifications" eyebrow="Updates & security warnings"/>
    <div className="notification-toolbar"><span>{state.notifications.filter(n=>!n.read).length} unread</span><button className="secondary-button" onClick={markAll}><Check size={16}/>Mark all read</button></div>
    <div className="notification-list">{state.notifications.map(n=><button key={n.id} className={n.read?'notification-row':'notification-row unread'} onClick={()=>setState(prev=>({...prev,notifications:prev.notifications.map(x=>x.id===n.id?{...x,read:true}:x)}))}><div className={`notification-dot ${n.type}`} /><div><strong>{n.title}</strong><p>{n.message}</p></div><time>{new Date(n.timestamp).toLocaleString([], {dateStyle:'short',timeStyle:'short'})}</time></button>)}</div>
  </div>
}

export function UsersPage() {
  const {state,setState,addAudit}=useApp()
  const [role,setRole]=useState<Role>('guard')
  function addUser(e:React.FormEvent){
    e.preventDefault()
    const form=new FormData(e.target as HTMLFormElement)
    const name=String(form.get('name'))
    const email=String(form.get('email'))
    setState(prev=>({...prev,users:[...prev.users,{id:`u${Date.now()}`,name,email,role,department:'University'}]}))
    addAudit({actor:'System Administrator',action:'Created user',resource:email,description:`Created ${role} account for ${name}`})
    toast.success('User account created');(e.target as HTMLFormElement).reset()
  }
  return <div className="page"><PageHeader title="User Management" eyebrow="Accounts & role assignment"/>
    <div className="split-layout"><div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Department</th></tr></thead><tbody>{state.users.map(u=><tr key={u.id}><td><strong>{u.name}</strong></td><td>{u.email}</td><td><span className="badge active">{u.role}</span></td><td>{u.department||'—'}</td></tr>)}</tbody></table></div></div>
    <form className="panel form-card" onSubmit={addUser}><h2>Add user</h2><label>Full name<input name="name" required/></label><label>Email address<input name="email" type="email" required/></label><label>Role<select value={role} onChange={e=>setRole(e.target.value as Role)}><option value="guard">Security Guard</option><option value="officer">Security Officer</option><option value="admin">System Administrator</option><option value="owner">Vehicle Owner</option><option value="dean">Dean</option></select></label><button className="primary-button" type="submit">Create account</button></form></div>
  </div>
}

export function AuditPage() {
  const {state}=useApp()
  const [query,setQuery]=useState('')
  const filtered=state.audit.filter(a=>`${a.actor} ${a.action} ${a.resource} ${a.description}`.toLowerCase().includes(query.toLowerCase()))
  return <div className="page"><PageHeader title="Audit Logs" eyebrow="Immutable activity history"/>
    <div className="toolbar"><div className="table-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search audit history"/></div></div>
    <div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Resource</th><th>Description</th><th>Change</th></tr></thead><tbody>{filtered.map(a=><tr key={a.id}><td>{new Date(a.timestamp).toLocaleString([], {dateStyle:'short',timeStyle:'short'})}</td><td><strong>{a.actor}</strong></td><td>{a.action}</td><td>{a.resource}</td><td>{a.description}</td><td>{a.previous&&a.updated?<span>{a.previous} → {a.updated}</span>: '—'}</td></tr>)}</tbody></table>{filtered.length===0&&<div className="table-empty">No audit records match.</div>}</div></div>
  </div>
}

export function EmergencyPage() {
  const {state,setState,addAudit}=useApp()
  function toggleLockdown(){
    const next=!state.lockdown
    setState(prev=>({...prev,lockdown:next}))
    addAudit({actor:'Authorized Administrator',action:next?'Activated lockdown':'Cleared lockdown',resource:'Main Gate',description:next?'Emergency lockdown status activated':'Emergency lockdown status cleared'})
    toast.success(next?'Emergency mode activated':'Emergency mode cleared')
  }
  return <div className="page"><PageHeader title="Emergency Operations" eyebrow="Sensitive security controls"/>
    <div className={state.lockdown?'emergency-banner active':'emergency-banner'}><div className="emergency-icon"><Siren size={24}/></div><div><span>Emergency status</span><h2>{state.lockdown?'Campus security mode active':'Normal operations'}</h2><p>{state.lockdown?'Coordinate authorized access and monitor the gate workstation.':'Enable emergency mode only under authorized incident procedures.'}</p></div><button className={state.lockdown?'danger-button':'primary-button'} onClick={toggleLockdown}>{state.lockdown?'Clear emergency mode':'Activate emergency mode'}</button></div>
    <div className="dashboard-grid"><div className="panel emergency-card"><h2>Emergency vehicle records</h2><p>No dedicated emergency vehicle records in the current prototype.</p></div><div className="panel emergency-card"><h2>Emergency access log</h2><p>{state.audit.filter(a=>a.action.toLowerCase().includes('lockdown')).length} emergency authorization actions recorded.</p></div></div>
  </div>
}

export function UnauthorizedPage() {
  return <div className="unauthorized"><div className="unauthorized-icon"><ShieldCheck size={30}/></div><h1>Access unavailable</h1><p>This role does not have permission to view the requested page.</p><a className="primary-button" href="/dashboard">Return to dashboard</a></div>
}
