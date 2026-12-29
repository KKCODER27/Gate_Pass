import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, Search, ShieldCheck, X } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '../data/store'
import type { Vehicle } from '../types'

export default function GateOperations() {
  const { state, setState, currentUser, addAudit, notify } = useApp()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Vehicle | null>(null)
  const [overrideOpen, setOverrideOpen] = useState(false)
  const [overrideReason, setOverrideReason] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  function search(e?: React.FormEvent) {
    e?.preventDefault()
    const normalized = query.trim().toUpperCase()
    if (!normalized) { toast.error('Enter a registration number'); return }
    const vehicle = state.vehicles.find(v => v.registrationNumber.toUpperCase() === normalized)
    if (!vehicle) {
      setSelected(null)
      toast.error(`No vehicle found for ${normalized}`)
      return
    }
    setSelected(vehicle)
  }

  function recordMovement(type: 'Entry' | 'Exit', override = false) {
    if (!selected) return
    if (override && !overrideReason.trim()) { toast.error('An authorized override requires a reason'); return }
    if (type === 'Entry' && selected.campusStatus === 'Inside') { toast.error('Duplicate entry prevented'); return }
    if (type === 'Exit' && selected.campusStatus === 'Outside') { toast.error('Invalid exit prevented'); return }
    if (type === 'Entry' && selected.status === 'Suspended') { toast.error('Entry blocked: vehicle is suspended'); return }
    if (type === 'Entry' && selected.restrictions.length > 0 && !override) {
      setOverrideOpen(true)
      return
    }

    const timestamp = new Date().toISOString()
    setState(prev => ({
      ...prev,
      vehicles: prev.vehicles.map(v => v.id === selected.id ? {...v, campusStatus: type === 'Entry' ? 'Inside' : 'Outside'} : v),
      movements: [{ id:`m${Date.now()}`, vehicleId:selected.id, registrationNumber:selected.registrationNumber, movementType:type, timestamp, guardId:currentUser?.name || 'Unknown Guard', gateId:'Main Gate', status:override ? 'Authorized override' : 'Recorded', note:overrideReason || undefined }, ...prev.movements],
    }))
    addAudit({ actor:currentUser?.name || 'Unknown Guard', action:`Recorded ${type}`, resource:selected.registrationNumber, description:`${type} movement recorded at Main Gate${override ? ' with authorized override' : ''}`, previous:selected.campusStatus, updated:type === 'Entry' ? 'Inside' : 'Outside' })
    if (override) notify('Authorized gate override', `${selected.registrationNumber} was admitted by authorized override.`, 'warning')
    setSelected({...selected, campusStatus:type === 'Entry' ? 'Inside' : 'Outside'})
    setOverrideOpen(false)
    setOverrideReason('')
    toast.success(`${selected.registrationNumber} ${type.toLowerCase()} recorded`)
  }

  return (
    <div className="page gate-page">
      <div className="page-heading">
        <div><p className="eyebrow">Main Gate</p><h1>Gate Operations</h1></div>
        <div className="live-status"><span /> Workstation active</div>
      </div>
      <div className="gate-layout">
        <section className="gate-search-panel">
          <div className="gate-search-heading"><div className="gate-icon"><Search size={21} /></div><div><h2>Vehicle Search</h2><p>Enter registration number and press Enter</p></div></div>
          <form className="plate-search" onSubmit={search}>
            <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value.toUpperCase())} onKeyDown={e => e.key === 'Escape' && (setQuery(''), setSelected(null))} placeholder="e.g. KCA 284L" aria-label="Vehicle registration number" />
            {query && <button type="button" className="clear-button" onClick={() => {setQuery(''); setSelected(null); inputRef.current?.focus()}}><X size={16} /></button>}
            <button type="submit" className="search-button"><Search size={17} /> Search</button>
          </form>

          {selected ? (
            <div className="vehicle-result">
              <div className="vehicle-result-head">
                <div className="plate">{selected.registrationNumber}</div>
                <span className={`status ${selected.status.toLowerCase()} ${selected.campusStatus.toLowerCase()}`}>{selected.status}</span>
              </div>
              <div className="vehicle-summary">
                <div><span>Vehicle</span><strong>{selected.model}</strong><small>{selected.type} · {selected.colour}</small></div>
                <div><span>Owner</span><strong>{selected.ownerName}</strong><small>{selected.universityId} · {selected.ownerCategory}</small></div>
                <div><span>Department</span><strong>{selected.department}</strong></div>
                <div><span>Campus status</span><strong className={selected.campusStatus === 'Inside' ? 'text-green' : ''}>{selected.campusStatus}</strong></div>
              </div>
              {selected.restrictions.length > 0 && <div className="restriction-warning"><AlertTriangle size={18} /><div><strong>Active restriction</strong><span>{selected.restrictions.join(', ')}</span></div></div>}
              <div className="movement-actions">
                <button className="entry-button" onClick={() => recordMovement('Entry')} disabled={selected.status === 'Suspended'}><ArrowDownToLine size={19} /><span><strong>Record Entry</strong><small>Vehicle entering campus</small></span></button>
                <button className="exit-button" onClick={() => recordMovement('Exit')}><ArrowUpFromLine size={19} /><span><strong>Record Exit</strong><small>Vehicle leaving campus</small></span></button>
              </div>
            </div>
          ) : (
            <div className="search-empty"><ShieldCheck size={34} /><strong>Ready for verification</strong><span>Search a registration number to view vehicle details.</span></div>
          )}
        </section>

        <section className="panel activity-panel">
          <div className="panel-heading"><div><h2>Recent Activity</h2><p>Live movements at Main Gate</p></div></div>
          <div className="activity-list">
            {state.movements.slice(0,8).map(m => (
              <div className="activity-row" key={m.id}>
                <div className={`activity-direction ${m.movementType.toLowerCase()}`}>{m.movementType === 'Entry' ? <ArrowDownToLine size={16}/> : <ArrowUpFromLine size={16}/>}</div>
                <div><strong>{m.registrationNumber}</strong><span>{m.movementType} · {m.guardId}</span></div>
                <time>{new Date(m.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</time>
              </div>
            ))}
          </div>
        </section>
      </div>

      {overrideOpen && selected && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal" role="dialog" aria-modal="true">
            <div className="modal-heading"><div className="alert-icon red"><AlertTriangle size={18} /></div><div><h2>Authorized Entry Override</h2><p>{selected.registrationNumber} has an active restriction.</p></div></div>
            <label>Override reason<textarea value={overrideReason} onChange={e => setOverrideReason(e.target.value)} placeholder="Document the reason for authorized handling..." /></label>
            <div className="modal-actions"><button className="secondary-button" onClick={() => {setOverrideOpen(false); setOverrideReason('')}}>Cancel</button><button className="danger-button" onClick={() => recordMovement('Entry', true)}>Authorize Entry</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
