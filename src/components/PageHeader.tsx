import { Plus } from 'lucide-react'

export default function PageHeader({ title, eyebrow, action, onAction }: {
  title: string
  eyebrow: string
  action?: string
  onAction?: () => void
}) {
  return (
    <div className="page-heading">
      <div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1></div>
      {action && <button className="primary-button" onClick={onAction}><Plus size={17} />{action}</button>}
    </div>
  )
}
