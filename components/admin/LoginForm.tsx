'use client'

import { useActionState } from 'react'
import { login } from '@/app/admin/actions'

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, {})
  return (
    <form action={action} className="ad-form ad-login">
      <h1>Panel</h1>
      <label>
        Contraseña
        <input type="password" name="password" autoComplete="current-password" required autoFocus />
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
  )
}
