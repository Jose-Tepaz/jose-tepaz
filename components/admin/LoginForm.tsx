'use client'

import { useActionState, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { login } from '@/app/admin/actions'

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, {})
  const [visible, setVisible] = useState(false)
  return (
    <div className="ad-auth">
      <form action={action} className="ad-form ad-login">
        <span className="ad-mark" aria-hidden="true">
          JT
        </span>
        <div>
          <h1>Panel de recursos</h1>
          <p className="ad-sub">Entra para administrar tu biblioteca.</p>
        </div>
        <label>
          Contraseña
          <span className="ad-pass">
            <input type={visible ? 'text' : 'password'} name="password" autoComplete="current-password" required autoFocus />
            <button type="button" onClick={() => setVisible((v) => !v)} aria-pressed={visible} aria-label="Mostrar contraseña">
              {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            </button>
          </span>
        </label>
        {state.error && (
          <p className="ad-error" role="alert">
            {state.error}
          </p>
        )}
        <button className="ad-btn" disabled={pending}>
          {pending ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
      {/* <a> a propósito: la portada necesita una carga completa para sus animaciones */}
      <a className="ad-home" href="/">
        ← Volver al sitio
      </a>
    </div>
  )
}
