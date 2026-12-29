import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck, KeyRound, Mail } from 'lucide-react'
import { useApp } from '../data/store'
import type { Role } from '../types'

export default function AuthPage() {
  const { login, currentUser } = useApp()
  const navigate = useNavigate()
  const [role, setRole] = useState<Role>('guard')
  const [forgotOpen, setForgotOpen] = useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    login(role)
    navigate('/dashboard')
  }

  if (currentUser) navigate('/dashboard')

  return (
    <div className="auth-page">
      <section className="auth-brand">
        <div className="auth-brand-overlay" />
        <div className="auth-brand-content">
          <div className="brand-large"><div className="brand-mark"><ShieldCheck size={28} /></div><div><strong>SmartGate</strong><span>University Security</span></div></div>
          <div className="auth-message"><p>Campus access control</p><h1>Secure movement.<br />Clear accountability.</h1><span>One gate. Complete operational visibility.</span></div>
        </div>
      </section>
      <section className="auth-form-side">
        <form className="auth-form" onSubmit={submit}>
          <div className="auth-heading"><div className="mobile-brand"><ShieldCheck size={22} /></div><p>SMARTGATE ACCESS</p><h2>Sign in to your account</h2><span>Use a demonstration role to explore the prototype.</span></div>
          <label>Email address<div className="input-with-icon"><Mail size={17} /><input type="email" defaultValue={`${role}@university.edu`} key={role} required /></div></label>
          <label>Password<div className="input-with-icon"><KeyRound size={17} /><input type="password" defaultValue="smartgate-demo" required /></div></label>
          <label>Demonstration role
            <select value={role} onChange={e => setRole(e.target.value as Role)}>
              <option value="guard">Security Guard</option>
              <option value="officer">Security Officer</option>
              <option value="admin">System Administrator</option>
              <option value="owner">Vehicle Owner</option>
              <option value="dean">Dean, Campus Affairs</option>
            </select>
          </label>
          <button type="button" className="forgot-link" onClick={() => setForgotOpen(true)}>Forgot password?</button>
          <button className="primary-button auth-submit" type="submit">Sign in securely</button>
          <p className="mock-auth-note">Mock authentication for frontend prototype. No credentials are sent to a server.</p>
        </form>
        {forgotOpen && (
          <div className="modal-backdrop">
            <div className="modal">
              <div className="modal-heading"><div><h2>Reset password</h2><p>Mock password recovery request.</p></div></div>
              <label>Email address<input type="email" placeholder="name@university.edu" required /></label>
              <div className="modal-actions"><button className="secondary-button" onClick={() => setForgotOpen(false)}>Cancel</button><button className="primary-button" onClick={() => setForgotOpen(false)}>Send reset link</button></div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
