import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, CarFront, Clock3, ClipboardCheck } from 'lucide-react'
import { XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../data/store'

const hourly = [
  { hour:'06', entries:4, exits:2 }, { hour:'08', entries:18, exits:7 },
  { hour:'10', entries:12, exits:11 }, { hour:'12', entries:9, exits:15 },
  { hour:'14', entries:14, exits:10 }, { hour:'16', entries:8, exits:19 },
]

export default function Dashboard() {
  const { state } = useApp()
  const navigate = useNavigate()
  const inside = state.vehicles.filter(v => v.campusStatus === 'Inside')
  const campus = inside.filter(v => v.ownerCategory !== 'Visitor' && v.ownerCategory !== 'Contractor').length
  const external = inside.length - campus
  const todayEntries = state.movements.filter(m => m.movementType === 'Entry').length
  const todayExits = state.movements.filter(m => m.movementType === 'Exit').length
  const categories = [
    { name:'Campus', value:campus, colour:'#173B70' },
    { name:'External', value:external, colour:'#2563EB' },
  ]
  const cards = [
    { label:'Campus occupancy', value:inside.length, icon:CarFront, tone:'navy', detail:`${campus} campus · ${external} external` },
    { label:'Today entries', value:todayEntries, icon:ArrowDownToLine, tone:'blue', detail:'Recorded movements' },
    { label:'Today exits', value:todayExits, icon:ArrowUpFromLine, tone:'green', detail:'Recorded movements' },
    { label:'Pending registrations', value:state.registrations.filter(r => r.status === 'Pending').length, icon:ClipboardCheck, tone:'orange', detail:'Require review' },
  ]

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">Security operations</p><h1>Security Dashboard</h1></div>
        <button className="secondary-button" onClick={() => navigate('/gate')}>Open Gate Workstation</button>
      </div>

      <div className="metric-grid">
        {cards.map(card => (
          <button className="metric-card" key={card.label} onClick={() => card.label.includes('registration') ? navigate('/registrations') : navigate('/gate')}>
            <div className={`metric-icon ${card.tone}`}><card.icon size={20} /></div>
            <div><span>{card.label}</span><strong>{card.value}</strong><small>{card.detail}</small></div>
          </button>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="panel traffic-panel">
          <div className="panel-heading"><div><h2>Entry & exit activity</h2><p>Hourly movement today</p></div></div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hourly}>
                <XAxis dataKey="hour" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="entries" stroke="#2563EB" strokeWidth={3} dot={{r:3}} />
                <Line type="monotone" dataKey="exits" stroke="#94A3B8" strokeWidth={2} dot={{r:3}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel category-panel">
          <div className="panel-heading"><div><h2>Vehicles inside</h2><p>By ownership category</p></div></div>
          <div className="chart-wrap pie-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categories} dataKey="value" innerRadius={52} outerRadius={78} paddingAngle={3}>
                  {categories.map(item => <Cell key={item.name} fill={item.colour} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend">{categories.map(c => <span key={c.name}><i style={{background:c.colour}} />{c.name} <b>{c.value}</b></span>)}</div>
        </section>
      </div>

      <div className="dashboard-grid lower">
        <section className="panel">
          <div className="panel-heading"><div><h2>Recent gate activity</h2><p>Latest movement records</p></div><button onClick={() => navigate('/gate')}>View all</button></div>
          <div className="table-wrap"><table><thead><tr><th>Vehicle</th><th>Movement</th><th>Time</th><th>Guard</th></tr></thead><tbody>
            {state.movements.slice().reverse().map(m => <tr key={m.id}><td><strong>{m.registrationNumber}</strong></td><td><span className={`status ${m.movementType.toLowerCase()}`}>{m.movementType}</span></td><td>{new Date(m.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</td><td>{m.guardId}</td></tr>)}
          </tbody></table></div>
        </section>
        <section className="panel">
          <div className="panel-heading"><div><h2>Critical alerts</h2><p>Items needing attention</p></div></div>
          <div className="alert-list">
            {state.overstays.filter(a => a.status !== 'Resolved').map(a => <button key={a.id} onClick={() => navigate('/overstay')}><div className="alert-icon amber"><Clock3 size={17} /></div><div><strong>{a.vehicleNumber} overstay</strong><span>Inside since {new Date(a.enteredAt).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span></div><span className="severity">Open</span></button>)}
            {state.incidents.filter(i => i.status !== 'Resolved').slice(0,2).map(i => <button key={i.id} onClick={() => navigate('/violations')}><div className="alert-icon red"><AlertTriangle size={17} /></div><div><strong>{i.vehicleNumber} incident</strong><span>{i.type}</span></div><span className="severity">Review</span></button>)}
          </div>
        </section>
      </div>
    </div>
  )
}
